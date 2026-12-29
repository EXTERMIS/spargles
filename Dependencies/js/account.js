(() => {
  "use strict";

  const SUPABASE_URL = "https://api.spargles.com";
  const SUPABASE_ANON_KEY = "sb_publishable_pa1E2-DfYCikDx7YJNXWwl__vzWt-VZ";
  const SIGNUPS_OPEN = true;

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
    if (name === "signup") syncSignupLock();
  };

  const focusFirst = () => {
    const visible = Array.from(views[current].el.querySelectorAll("input")).find((i) => i.offsetParent !== null);
    const field = visible || views[current].el.querySelector("button.account-primary");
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
    btn.style.removeProperty("border-width");   /* back to the default border */
    btn.style.removeProperty("border-color");
    if (!btn.getAttribute("style")) btn.removeAttribute("style");
    if (!session) return;
    const img = initialEl.querySelector("img");
    if (!img) return;
    const apply = () => {
      if (!session || !initialEl.contains(img)) return; /* signed out or changed while loading */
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
    /* guest sessions (used by games) don't count as signed in */
    session = next && !(next.user && next.user.is_anonymous) ? next : null;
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
      initialEl.replaceChildren();   /* remove the old picture so nothing can tint the border again */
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
    finally { submit.disabled = false; submit.textContent = label; window.sparglesCaptcha.reset(form); }
  };

  const redirectTo = () => location.origin + location.pathname;

  /* ---------- age check for new accounts (13 or older) ---------- */
  const MIN_AGE = 13, MAX_AGE = 120;
  const LOCK_KEY = "spargles-age-lock";   /* after an under-13 attempt this browser can't try again for 24 hours */
  const dobInput = $("up-dob");
  const pad = (n) => String(n).padStart(2, "0");
  const today = () => { const t = new Date(); return t.getFullYear() + "-" + pad(t.getMonth() + 1) + "-" + pad(t.getDate()); };
  if (dobInput) dobInput.max = today();   /* nobody is born in the future */

  /* age in whole years from "YYYY-MM-DD", or null if it isn't a real date in the past */
  const ageFrom = (iso) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    if (!m) return null;
    const y = +m[1], mo = +m[2], d = +m[3], t = new Date();
    const born = new Date(y, mo - 1, d);
    if (born.getFullYear() !== y || born.getMonth() !== mo - 1 || born.getDate() !== d || born > t) return null;
    let age = t.getFullYear() - y;
    if (t.getMonth() + 1 < mo || (t.getMonth() + 1 === mo && t.getDate() < d)) age--;
    return age;
  };
  const ageLocked = () => { try { return Number(localStorage.getItem(LOCK_KEY)) > Date.now(); } catch (e) { return false; } };
  const lockAge = () => { try { localStorage.setItem(LOCK_KEY, String(Date.now() + 24 * 60 * 60 * 1000)); } catch (e) { /* storage blocked: the check still works, it just can't remember */ } };
  const UNDERAGE_TEXT = "Sorry, you must be at least 13 years old to create an account.";
  /* when this browser is locked, the sign-up form is switched off and says why */
  const syncSignupLock = () => {
    const locked = ageLocked();
    views.signup.el.querySelectorAll("input, button[type=submit]").forEach((el) => { el.disabled = locked; });
    if (locked && current === "signup") say(UNDERAGE_TEXT, "error");
  };

  /* ---------- changing a password ---------- */
  let pwMode = "change";   /* "change": signed in, must give the current password. "recovery": came from the emailed reset link */
  const showPasswordForm = (mode, text, kind) => {
    pwMode = mode;
    const change = mode === "change";
    $("pw-current-field").hidden = !change;
    $("pw-current").required = change;
    $("pw-current").value = "";
    $("pw-new").value = "";
    views.password.title = change ? "Change password" : "New password";
    setView("password", text, kind);
    focusFirst();
  };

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
      const { error } = await sb.auth.signInWithPassword({ email: $("in-email").value.trim(), password: $("in-password").value, options: { captchaToken: window.sparglesCaptcha.token(e.target) } });
      if (error) throw error;
      dlg.close();
    });
  });

  $("acc-signup").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!SIGNUPS_OPEN) return;
    if (ageLocked()) { syncSignupLock(); return; }
    const age = ageFrom(dobInput.value);
    if (age === null || age > MAX_AGE) { say("Please enter your real date of birth.", "error"); return; }
    if (age < MIN_AGE) {   /* too young: nothing is sent anywhere, and this browser is locked out for a day */
      lockAge();
      dobInput.value = "";
      syncSignupLock();
      say(UNDERAGE_TEXT, "error");
      return;
    }
    busy(e.target, async () => {
      const username = $("up-name").value.trim().replace(/\s+/g, " ");
      if (!/^[A-Za-z0-9_. -]{3,15}$/.test(username)) throw new Error("Usernames are 3 to 15 characters: letters, numbers, spaces, dots, dashes and underscores.");
      /* the birth date itself is never sent or saved, only a note of when they passed the age check */
      const meta = { age_13_confirmed_at: new Date().toISOString() };
      meta.display_name = username;
      const { data, error } = await sb.auth.signUp({
        email: $("up-email").value.trim(),
        password: $("up-password").value,
        options: { emailRedirectTo: redirectTo(), data: meta, captchaToken: window.sparglesCaptcha.token(e.target) },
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
      const { error } = await sb.auth.resetPasswordForEmail($("rs-email").value.trim(), { redirectTo: redirectTo(), captchaToken: window.sparglesCaptcha.token(e.target) });
      if (error) throw error;
      setView("signin", "If an account exists for that email, a reset link is on its way.", "ok");
    });
  });

  $("acc-password").addEventListener("submit", (e) => {
    e.preventDefault();
    busy(e.target, async () => {
      const next = $("pw-new").value;
      if (pwMode === "change") {
        const current = $("pw-current").value;
        const email = session && session.user && session.user.email;
        if (!email) throw new Error("Please sign in again to change your password.");
        if (next === current) throw new Error("Your new password must be different from your current one.");
        /* prove they know the current password. This also counts as a fresh sign-in, which Supabase's secure password change needs. */
        const check = await sb.auth.signInWithPassword({ email: email, password: current, options: { captchaToken: window.sparglesCaptcha.token(e.target) } });
        if (check.error) {
          throw new Error(/invalid|credentials/i.test(check.error.message) ? "Your current password isn't right." : check.error.message);
        }
      }
      const { error } = await sb.auth.updateUser({ password: next });
      if (error) {
        if (/reauth/i.test((error.message || "") + " " + (error.code || ""))) throw new Error("For your security, please sign out, sign back in, and try again.");
        throw error;
      }
      $("pw-current").value = $("pw-new").value = "";
      setView("account", "Your password has been updated.", "ok");
    });
  });

  $("acc-change").addEventListener("click", () => showPasswordForm("change"));
  $("acc-password-cancel").addEventListener("click", () => { setView(session ? "account" : "signin"); focusFirst(); });
  $("acc-signout").addEventListener("click", async () => {
    const { error } = await sb.auth.signOut();
    if (error) say(error.message, "error");
    else dlg.close();
  });

  sb.auth.onAuthStateChange((event, next) => {
    render(next);
    if (event === "PASSWORD_RECOVERY") {   /* they used the emailed reset link, so they don't know the old password */
      showPasswordForm("recovery", "Choose a new password for your account.");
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
