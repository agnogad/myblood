/*
 * MyBlood Native WebView Host Shim (Linux / WebKitGTK 4.1)
 *
 * Bridges Blood's `myblood.WebViewRuntime` to an OS-embedded WebView window
 * alongside the existing `wgpu` native GPU backend (`ui.app.run`).
 *
 * Build with WebKitGTK installed:
 *   pkg-config --cflags --libs webkit2gtk-4.1 gtk+-3.0
 */

#include "myblood_webview.h"

#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#if defined(__linux__) && __has_include(<gtk/gtk.h>) && __has_include(<webkit2/webkit2.h>)
#include <gtk/gtk.h>
#include <webkit2/webkit2.h>

static int myblood_url_is_safe(const char* url) {
    if (!url || url[0] == '\0') return 0;
    return strncmp(url, "https://", 8) == 0
        || strncmp(url, "http://", 7) == 0
        || strncmp(url, "file://", 7) == 0
        || strncmp(url, "about:blank", 11) == 0;
}

typedef struct host_ctx {
    WebKitWebView* webview;
    myblood_rpc_callback_t on_rpc;
    void* user_data;
} host_ctx_t;

static void on_ipc_message(WebKitUserContentManager* mgr, WebKitJavascriptResult* res, gpointer data) {
    (void)mgr;
    host_ctx_t* ctx = (host_ctx_t*)data;
    if (!ctx || !ctx->on_rpc || !res) return;

    JSCValue* val = webkit_javascript_result_get_js_value(res);
    if (!val || !jsc_value_is_string(val)) return;

    gchar* msg = jsc_value_to_string(val);
    if (!msg) return;

    const char* resp = ctx->on_rpc(msg, ctx->user_data);
    g_free(msg);
    if (!resp) return;

    /* Deliver JSON-RPC response back into window.__myblood.__resolveRpc(...) */
    size_t len = strlen(resp);
    char* script = (char*)malloc(len + 128);
    if (!script) return;
    snprintf(script, len + 128,
        "(function(r){if(window.__myblood)window.__myblood.__resolveRpc(r.id,r.ok,r.result,r.error);})(%s);",
        resp);
    webkit_web_view_evaluate_javascript(ctx->webview, script, -1, NULL, NULL, NULL, NULL, NULL);
    free(script);
}

static void on_destroy(GtkWidget* widget, gpointer data) {
    (void)widget;
    (void)data;
    gtk_main_quit();
}

int32_t myblood_webview_is_available(void) {
    return 1;
}

int32_t myblood_webview_run(const myblood_webview_opts_t* opts) {
    if (!opts) return 2;
    /* Work around WebKitGTK 2.42+ Wayland viewport overflow on tiling compositors (e.g. niri) when XWayland is available. */
    if (!getenv("GDK_BACKEND") && getenv("WAYLAND_DISPLAY") && getenv("DISPLAY")) {
        setenv("GDK_BACKEND", "x11", 0);
    }
    if (!gtk_init_check(NULL, NULL)) {
        fprintf(stderr, "myblood: failed to initialize GTK display\n");
        return 1;
    }

    GtkWidget* window = gtk_window_new(GTK_WINDOW_TOPLEVEL);
    gtk_window_set_title(GTK_WINDOW(window), opts->title ? opts->title : "MyBlood WebView");
    gtk_window_set_default_size(GTK_WINDOW(window),
        opts->width > 0 ? (gint)opts->width : 1040,
        opts->height > 0 ? (gint)opts->height : 680);
    gtk_window_set_resizable(GTK_WINDOW(window), opts->resizable ? TRUE : FALSE);
    if (opts->frameless) {
        gtk_window_set_decorated(GTK_WINDOW(window), FALSE);
    }

    if (opts->min_w > 0 || opts->min_h > 0) {
        GdkGeometry geom = {0};
        geom.min_width = (gint)opts->min_w;
        geom.min_height = (gint)opts->min_h;
        gtk_window_set_geometry_hints(GTK_WINDOW(window), NULL, &geom, GDK_HINT_MIN_SIZE);
    }

    WebKitUserContentManager* ucm = webkit_user_content_manager_new();
    if (opts->ipc_bootstrap_js && opts->ipc_bootstrap_js[0] != '\0') {
        WebKitUserScript* script = webkit_user_script_new(
            opts->ipc_bootstrap_js,
            WEBKIT_USER_CONTENT_INJECT_TOP_FRAME,
            WEBKIT_USER_SCRIPT_INJECT_AT_DOCUMENT_START,
            NULL,
            NULL);
        webkit_user_content_manager_add_script(ucm, script);
        webkit_user_script_unref(script);
    }

    WebKitWebView* webview = WEBKIT_WEB_VIEW(webkit_web_view_new_with_user_content_manager(ucm));
    WebKitSettings* settings = webkit_web_view_get_settings(webview);
    webkit_settings_set_enable_developer_extras(settings, opts->devtools ? TRUE : FALSE);

    host_ctx_t ctx = {
        .webview = webview,
        .on_rpc = opts->on_rpc,
        .user_data = opts->user_data,
    };

    g_signal_connect(ucm, "script-message-received::myblood", G_CALLBACK(on_ipc_message), &ctx);
    webkit_user_content_manager_register_script_message_handler(ucm, "myblood");
    g_signal_connect(window, "destroy", G_CALLBACK(on_destroy), NULL);

    gtk_container_add(GTK_CONTAINER(window), GTK_WIDGET(webview));

    if (opts->initial_html) {
        webkit_web_view_load_html(webview, opts->initial_html, NULL);
    } else if (opts->initial_url) {
        if (!myblood_url_is_safe(opts->initial_url)) {
            fprintf(stderr, "myblood: blocked unsafe webview URL scheme\n");
            return 3;
        }
        webkit_web_view_load_uri(webview, opts->initial_url);
    }

    gtk_widget_show_all(window);
    gtk_main();
    return 0;
}
#else
int32_t myblood_webview_is_available(void) {
    return 0;
}

int32_t myblood_webview_run(const myblood_webview_opts_t* opts) {
    (void)opts;
    fprintf(stderr, "myblood: WebKitGTK headers not available in this build (install webkit2gtk-4.1 and gtk+-3.0)\n");
    return 127;
}
#endif
