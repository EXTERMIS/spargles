(() => {
  "use strict";

  const SUPABASE_URL = "https://wzglbwbxbbwwqtulwmah.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_K81NtF6IW4zXX34tE9-5Hg_mAjZroqW";
  const SIGNUPS_OPEN = false;

  const $ = (id) => document.getElementById(id);
  const btn = $("account-btn"), initialEl = $("account-initial"), dlg = $("account");
  if (!btn || !dlg) return;
  const titleEl = $("account-title"), msg = $("account-msg");

  const views = {
    signin: { el: $("acc-signin"), title: "Sign in" },
    signup: { el: $("acc-signup"), title: "Create account" },
    reset: { el: $("acc-reset"), title: "Reset password" },
    password: { el: $("acc-password"), title: "New password" },
    account: { el: $("acc-profile"), title: "Your account" },
    setup: { el: $("acc-setup"), title: "Accounts" },
  };
  let current = "signin";

  const say = (text, kind) => {
    msg.hidden = !text;
    msg.textContent = text || "";
    msg.dataset.kind = kind || "info";
  };

  const setView = (name, text, kind) => {
    if (name === "signup" && !SIGNUPS_OPEN) name = "signin";
    current = name;
    Object.entries(views).forEach(([key, v]) => { v.el.hidden = key !== name; });
    titleEl.textContent = views[name].title;
    say(text, kind);
  };

  const focusFirst = () => {
    const field = views[current].el.querySelector("input:not([hidden]), button.account-primary");
    if (field) field.focus();
  };

  const openDialog = () => {
    if (!dlg.open) dlg.showModal();
    focusFirst();
  };

  const configured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
  const libraryReady = Boolean(window.supabase && typeof window.supabase.createClient === "function");
  let sb = null;
  let session = null;

  const nameOf = (user) => {
    const meta = (user && user.user_metadata) || {};
    return meta.display_name || meta.username || ((user && user.email) || "").split("@")[0] || "Account";
  };

  /* A chosen picture gets a slightly thicker border in its average color. */
  const tintBorder = () => {
    btn.style.borderWidth = btn.style.borderColor = "";
    const img = initialEl.querySelector("img");
    if (!img) return;
    const apply = () => {
      if (!initialEl.contains(img)) return; /* signed out or changed while loading */
      const size = 32, canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext("2d");
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2); /* only the part that shows in the circle */
      ctx.clip();
      ctx.drawImage(img, 0, 0, size, size);
      const data = ctx.getImageData(0, 0, size, size).data;
      let r = 0, g = 0, b = 0, total = 0;
      for (let i = 0; i < data.length; i += 4) {
        const a = data[i + 3];
        r += data[i] * a; g += data[i + 1] * a; b += data[i + 2] * a; total += a;
      }
      if (!total) return;
      let rgb = [r, g, b].map((v) => v / total);
      /* very dark averages would vanish into the page, so lighten those toward white */
      const light = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];
      if (light < 80) {
        const mix = (80 - light) / (255 - light);
        rgb = rgb.map((v) => v + (255 - v) * mix);
      }
      btn.style.borderWidth = "3px";
      btn.style.borderColor = "rgb(" + rgb.map(Math.round).join(",") + ")";
    };
    if (img.complete && img.naturalWidth) apply();
    else img.addEventListener("load", apply);
  };

  const render = (next) => {
    session = next || null;
    const user = session && session.user;
    btn.classList.toggle("is-signed-in", Boolean(user));
    initialEl.hidden = !user;
    if (user) {
      const name = nameOf(user);
      window.sparglesAvatar(initialEl, user, name);
      btn.setAttribute("aria-label", "Account: signed in as " + name);
      $("acc-name").textContent = name;
      $("acc-email").textContent = user.email || "";
      window.sparglesAvatar($("acc-avatar"), user, name);
      $("acc-profile-link").href = "/profile/" + user.id;
    } else {
      btn.setAttribute("aria-label", "Account: sign in");
    }
    tintBorder();
    document.dispatchEvent(new CustomEvent("spargles:auth", { detail: { user: user || null } }));
  };

  const busy = async (form, task) => {
    const submit = form.querySelector("button[type=submit]");
    const label = submit.textContent;
    submit.disabled = true;
    submit.textContent = "Please wait…";
    try { await task(); }
    catch (err) { say((err && err.message) || "Something went wrong. Please try again.", "error"); }
    finally { submit.disabled = false; submit.textContent = label; }
  };

  const redirectTo = () => location.origin + location.pathname;

  btn.addEventListener("click", () => {
    if (!configured || !libraryReady) {
      setView("setup");
      $("acc-setup-text").textContent = configured
        ? "Accounts couldn't load right now. Check your connection and try again."
        : "Accounts aren't available yet. Check back soon.";
    } else if (session) setView("account");
    else setView("signin");
    openDialog();
  });
  $("account-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });  
  dlg.addEventListener("close", () => dlg.querySelectorAll("input[type=password]").forEach((i) => { i.value = ""; }));


  dlg.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => {
    const email = (dlg.querySelector("#" + views[current].el.id + " input[type=email]") || {}).value;
    setView(b.dataset.go);
    const next = views[current].el.querySelector("input[type=email]");
    if (next && email) next.value = email;
    focusFirst();
  }));

  if (!SIGNUPS_OPEN) {
    dlg.querySelectorAll('[data-go="signup"]').forEach((b) => b.remove());
    const note = document.createElement("p");
    note.className = "account-hint";
    note.textContent = "New accounts aren't open right now. If you already have an account, you can sign in as usual.";
    views.signin.el.append(note);
  }

  if (!configured || !libraryReady) return;  

  sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" },
  });
  window.spargles = Object.assign(window.spargles || {}, { supabase: sb }); 

  $("acc-signin").addEventListener("submit", (e) => {
    e.preventDefault();
    busy(e.target, async () => {
      const { error } = await sb.auth.signInWithPassword({ email: $("in-email").value.trim(), password: $("in-password").value });
      if (error) throw error;
      dlg.close();
    });
  });

  $("acc-signup").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!SIGNUPS_OPEN) return;
    busy(e.target, async () => {
      const username = $("up-name").value.trim();
      const { data, error } = await sb.auth.signUp({
        email: $("up-email").value.trim(),
        password: $("up-password").value,
        options: { emailRedirectTo: redirectTo(), data: username ? { display_name: username } : {} },
      });
      if (error) throw error;
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setView("signin", "An account with that email already exists. Try signing in.", "error");
        return;
      }
      if (data.session) dlg.close();   
      else setView("signin", "Almost done! Check your email for a link to confirm your account, then sign in.", "ok");
    });
  });

  $("acc-reset").addEventListener("submit", (e) => {
    e.preventDefault();
    busy(e.target, async () => {
      const { error } = await sb.auth.resetPasswordForEmail($("rs-email").value.trim(), { redirectTo: redirectTo() });
      if (error) throw error;
      setView("signin", "If an account exists for that email, a reset link is on its way.", "ok");
    });
  });

  $("acc-password").addEventListener("submit", (e) => {
    e.preventDefault();
    busy(e.target, async () => {
      const { error } = await sb.auth.updateUser({ password: $("pw-new").value });
      if (error) throw error;
      $("pw-new").value = "";
      setView("account", "Your password has been updated.", "ok");
    });
  });

  $("acc-change").addEventListener("click", () => { setView("password"); focusFirst(); });
  $("acc-password-cancel").addEventListener("click", () => { setView(session ? "account" : "signin"); focusFirst(); });
  $("acc-signout").addEventListener("click", async () => {
    const { error } = await sb.auth.signOut();
    if (error) say(error.message, "error");
    else dlg.close();
  });

  sb.auth.onAuthStateChange((event, next) => {
    render(next);
    if (event === "PASSWORD_RECOVERY") {
      setView("password", "Choose a new password for your account.");
      openDialog();
    }
  });

  const fromLink = new URLSearchParams(location.hash.replace(/^#/, ""));
  const linkType = fromLink.get("type"), linkError = fromLink.get("error_description");

  sb.auth.getSession().then(({ data }) => {
    render(data.session);
    if (linkError) {
      history.replaceState(null, "", location.pathname + location.search);
      setView("signin", linkError, "error");
      openDialog();
    } else if (data.session && (linkType === "signup" || linkType === "email_change" || linkType === "invite")) {
      setView("account", "Your email is confirmed. Welcome to Spargles!", "ok");
      openDialog();
    }
  });
})();
