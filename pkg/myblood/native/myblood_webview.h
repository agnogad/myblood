#ifndef MYBLOOD_WEBVIEW_H
#define MYBLOOD_WEBVIEW_H

#include <stdint.h>

#ifdef __cplusplus
extern "C" {
#endif

typedef const char* (*myblood_rpc_callback_t)(const char* raw_json, void* user_data);

typedef struct myblood_webview_opts {
    const char* title;
    uint32_t width;
    uint32_t height;
    uint32_t min_w;
    uint32_t min_h;
    int resizable;
    int frameless;
    int devtools;
    const char* initial_html; /* non-NULL loads inline HTML */
    const char* initial_url;  /* non-NULL loads URL when initial_html is NULL */
    const char* ipc_bootstrap_js;
    myblood_rpc_callback_t on_rpc;
    void* user_data;
} myblood_webview_opts_t;

int32_t myblood_webview_is_available(void);
int32_t myblood_webview_run(const myblood_webview_opts_t* opts);

#ifdef __cplusplus
}
#endif

#endif /* MYBLOOD_WEBVIEW_H */
