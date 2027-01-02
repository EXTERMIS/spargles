(function () {
  var SITE_KEY = "";
  var widgets = new Map();

  if (SITE_KEY) {
    var s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = function () {
      var f = document.activeElement && document.activeElement.form;
      if (f) show(f);
    };
    document.head.appendChild(s);
  }

  var IDS = ["acc-signin", "acc-signup", "acc-reset", "acc-password", "authForm"];
  function show(form) {
    if (!SITE_KEY || !window.turnstile || IDS.indexOf(form.id) < 0 || widgets.has(form)) return;
    var box = document.createElement("div");
    form.querySelector("button[type=submit]").insertAdjacentElement("beforebegin", box);
    widgets.set(form, window.turnstile.render(box, { sitekey: SITE_KEY, theme: "dark", size: "flexible" }));
  }
  document.addEventListener("focusin", function (e) { if (e.target.form) show(e.target.form); });

  window.sparglesCaptcha = {
    token: function (form) {
      if (!SITE_KEY) return undefined;
      show(form);
      var t = window.turnstile && window.turnstile.getResponse(widgets.get(form));
      if (!t) throw new Error("Please complete the CAPTCHA check, then try again.");
      return t;
    },
    reset: function (form) {
      if (SITE_KEY && window.turnstile && widgets.has(form)) window.turnstile.reset(widgets.get(form));
    }
  };
})();
