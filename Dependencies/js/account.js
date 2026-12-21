/* Spargles accounts, powered by Supabase (https://supabase.com).

   SETUP (one time):
   1. Create a project at supabase.com, then open  Project Settings > API.
   2. Copy the "Project URL" and the "anon" / publishable key into the two lines below.
      The anon key is meant to be public (it is safe in a web page). What visitors can actually do is controlled by
      Row Level Security on your tables, so turn RLS on for any table you add later.
   3. In  Authentication > URL Configuration  set the Site URL to https://spargles.com and add https://spargles.com/
      to the Redirect URLs. Email confirmation and password reset links send people back to that address.
   4. Authentication > Providers > Email must be on (it is by default).

   Until the two values are filled in, the account button simply tells visitors that accounts aren't available yet. */
(() => {
  "use strict";

  const SUPABASE_URL = "https://wzglbwbxbbwwqtulwmah.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_K81NtF6IW4zXX34tE9-5Hg_mAjZroqW";

  /* Set to false to close sign-ups on the site: the "Create an account" option disappears and a short note shows instead.
     People who already have accounts can still sign in, reset their password and so on.
     To make this really airtight, also switch off "Allow new users to sign up" in Supabase
     (Authentication > Sign In / Providers), because this setting only changes what the page shows. */
  const SIGNUPS_OPEN = false;

  const $ = (id) => document.getElementById(id);
  const btn = $("account-btn"), initialEl = $("account-initial"), dlg = $("account");
  if (!btn || !dlg) return;
  const titleEl = $("account-title"), msg = $("account-msg");

  /* ---------- views inside the dialog: only one is visible at a time ---------- */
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

  /* ---------- Supabase client (or a friendly message if it can't be used) ---------- */
  const configured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
  const libraryReady = Boolean(window.supabase && typeof window.supabase.createClient === "function");
  let sb = null;
  let session = null;

  const nameOf = (user) => {
    const meta = (user && user.user_metadata) || {};
    return meta.display_name || meta.username || ((user && user.email) || "").split("@")[0] || "Account";
  };

  /* shows who is signed in on the button and in the account view */
  const render = (next) => {
    session = next || null;
    const user = session && session.user;
    btn.classList.toggle("is-signed-in", Boolean(user));
    initialEl.hidden = !user;
    if (user) {
      const name = nameOf(user);
      initialEl.textContent = name.charAt(0).toUpperCase();
      btn.setAttribute("aria-label", "Account: signed in as " + name);
      $("acc-name").textContent = name;
      $("acc-email").textContent = user.email || "";
      $("acc-avatar").textContent = name.charAt(0).toUpperCase();
    } else {
      btn.setAttribute("aria-label", "Account: sign in");
    }
    document.dispatchEvent(new CustomEvent("spargles:auth", { detail: { user: user || null } }));
  };

  /* disables a form's button while a request is running */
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

  /* ---------- button + dialog plumbing ---------- */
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
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });   /* click outside the panel */
  dlg.addEventListener("close", () => dlg.querySelectorAll("input[type=password]").forEach((i) => { i.value = ""; }));

  /* "Create an account", "Forgot password?" and so on: switch view, keeping any email already typed */
  dlg.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => {
    const email = (dlg.querySelector("#" + views[current].el.id + " input[type=email]") || {}).value;
    setView(b.dataset.go);
    const next = views[current].el.querySelector("input[type=email]");
    if (next && email) next.value = email;
    focusFirst();
  }));

  if (!SIGNUPS_OPEN) {   /* sign-ups closed: no way to reach the sign-up form, and a note on the sign-in form */
    dlg.querySelectorAll('[data-go="signup"]').forEach((b) => b.remove());
    const note = document.createElement("p");
    note.className = "account-hint";
    note.textContent = "New accounts aren't open right now. If you already have an account, you can sign in as usual.";
    views.signin.el.append(note);
  }

  if (!configured || !libraryReady) return;   /* nothing else to wire up */

  sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" },
  });
  window.spargles = Object.assign(window.spargles || {}, { supabase: sb });   /* so other scripts can use the same client */

  /* ---------- forms ---------- */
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
      if (data.session) dlg.close();   /* email confirmation is off in Supabase: they are signed in right away */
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

  /* ---------- keep the page in step with the account ---------- */
  sb.auth.onAuthStateChange((event, next) => {
    render(next);
    if (event === "PASSWORD_RECOVERY") {   /* they came back from the reset link in their email */
      setView("password", "Choose a new password for your account.");
      openDialog();
    }
  });

  /* coming back from an email link: confirmed address, or a link that expired */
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
