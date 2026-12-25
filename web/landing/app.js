(function () {
  var STYLES = [
    { id: "material3", label: "Material 3", desc: "Tonal surfaces" },
    { id: "glass", label: "Liquid Glass", desc: "Frosted accent card" },
    { id: "fluent", label: "Fluent", desc: "Neutral desktop chrome" },
    { id: "monochrome", label: "Monochrome", desc: "High-contrast hairline" },
    { id: "brutalist", label: "Brutalist", desc: "Hard border & offset shadow" }
  ];

  var styleIndex = 0;
  var isDark = true;

  var preview = document.getElementById("ds-preview");
  var previewTitle = document.getElementById("preview-title");
  var previewMeta = document.getElementById("preview-meta");
  var modeToggle = document.getElementById("mode-toggle");
  var styleTabs = Array.prototype.slice.call(document.querySelectorAll(".style-tabs [data-ds]"));
  var previewCycle = document.getElementById("preview-cycle");
  var previewSwitch = document.getElementById("preview-switch");
  var previewSwitchLabel = document.getElementById("preview-switch-label");
  var previewCta = document.getElementById("preview-cta");

  function renderPreview() {
    var entry = STYLES[styleIndex];
    var mode = isDark ? "dark" : "light";
    preview.setAttribute("data-ds", entry.id);
    preview.setAttribute("data-mode", mode);
    previewTitle.textContent = entry.label;
    previewMeta.textContent = (isDark ? "Dark" : "Light") + " · " + entry.desc;
    modeToggle.textContent = isDark ? "Dark mode" : "Light mode";
    modeToggle.setAttribute("aria-pressed", String(!isDark));

    styleTabs.forEach(function (tab, idx) {
      tab.setAttribute("aria-selected", String(idx === styleIndex));
    });
  }

  styleTabs.forEach(function (tab, idx) {
    tab.addEventListener("click", function () {
      styleIndex = idx;
      renderPreview();
    });
  });

  modeToggle.addEventListener("click", function () {
    isDark = !isDark;
    renderPreview();
  });

  previewCycle.addEventListener("click", function () {
    styleIndex = (styleIndex + 1) % STYLES.length;
    renderPreview();
  });

  previewSwitch.addEventListener("click", function () {
    var next = previewSwitch.getAttribute("aria-pressed") !== "true";
    previewSwitch.setAttribute("aria-pressed", String(next));
    previewSwitchLabel.textContent = next ? "Notifications on" : "Notifications off";
  });

  previewCta.addEventListener("click", function () {
    var next = previewSwitch.getAttribute("aria-pressed") !== "true";
    previewSwitch.setAttribute("aria-pressed", String(next));
    previewSwitchLabel.textContent = next ? "Notifications on" : "Notifications off";
  });

  // Code tabs
  var codeTabs = Array.prototype.slice.call(document.querySelectorAll(".code-tabs [data-code]"));
  var codeBlocks = {
    ds: document.getElementById("code-ds"),
    m3: document.getElementById("code-m3")
  };
  var activeCodeKey = "ds";

  codeTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      activeCodeKey = tab.getAttribute("data-code");
      codeTabs.forEach(function (t) {
        t.setAttribute("aria-selected", String(t === tab));
      });
      Object.keys(codeBlocks).forEach(function (key) {
        codeBlocks[key].hidden = key !== activeCodeKey;
      });
    });
  });

  // Copy buttons
  function copyText(text, btn) {
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      btn.textContent = "Unavailable";
      return;
    }
    navigator.clipboard.writeText(text).then(function () {
      var prev = btn.textContent;
      btn.textContent = "Copied";
      window.setTimeout(function () {
        btn.textContent = prev;
      }, 1400);
    }).catch(function () {
      btn.textContent = "Failed";
    });
  }

  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var el = document.getElementById(btn.getAttribute("data-copy"));
      if (el) copyText(el.textContent.trim(), btn);
    });
  });

  var copyCodeBtn = document.getElementById("copy-code-btn");
  if (copyCodeBtn) {
    copyCodeBtn.addEventListener("click", function () {
      var block = codeBlocks[activeCodeKey];
      if (block) copyText(block.textContent, copyCodeBtn);
    });
  }

  // Mobile nav toggle
  var menuToggle = document.querySelector(".menu-toggle");
  var primaryNav = document.getElementById("primary-nav");
  if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", function () {
      var open = primaryNav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    primaryNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        primaryNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && primaryNav.classList.contains("is-open")) {
        primaryNav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.focus();
      }
    });
  }

  renderPreview();
})();
