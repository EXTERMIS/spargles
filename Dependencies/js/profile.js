(() => {
  "use strict";

  /* Same Supabase project as Dependencies/js/account.js (these two values are public by design). */
  const SUPABASE_URL = "https://wzglbwbxbbwwqtulwmah.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_K81NtF6IW4zXX34tE9-5Hg_mAjZroqW";

  /* Usernames: 3 to 20 characters (letters, numbers, spaces, dots, dashes, underscores). */
  const NAME_RE = /^[A-Za-z0-9_. -]{3,20}$/;
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  const $ = (id) => document.getElementById(id);
  const states = ["loading", "message", "profile"];
  const show = (name) => states.forEach((s) => { $("state-" + s).hidden = s !== name; });
  const message = (title, text, linkText, href) => {
    $("msg-title").textContent = title;
    $("msg-text").textContent = text;
    $("msg-link").textContent = linkText || "Back to home";
    $("msg-link").href = href || "/";
    document.title = title + " | Spargles";
    show("message");
  };

  /* Which profile was asked for: /profile/<id> (the 404 page forwards it as ?id=<id>), or none. */
  const fromPath = location.pathname.match(/^\/profile\/([^/?#]+)/);
  const wantedId = ((fromPath && decodeURIComponent(fromPath[1])) || new URLSearchParams(location.search).get("id") || "").trim();

  if (!window.supabase || typeof window.supabase.createClient !== "function") {
    message("Profile unavailable", "Accounts couldn't load right now. Check your connection and try again.");
    return;
  }

  const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
  });

  const nameOf = (user) => {
    const meta = (user && user.user_metadata) || {};
    return meta.display_name || meta.username || ((user && user.email) || "").split("@")[0] || "Account";
  };

  const say = (text, kind) => {
    const el = $("p-msg");
    el.hidden = !text;
    el.textContent = text || "";
    el.dataset.kind = kind || "info";
  };

  /* The picture choices: the first letter, then everything listed in avatars.js. */
  const renderPics = (user, name) => {
    const list = window.SPARGLES_AVATARS || [];
    const saved = (user.user_metadata || {}).avatar;
    const current = list.includes(saved) ? saved : "";
    $("p-pics").replaceChildren(...["", ...list].map((file) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "pic";
      b.setAttribute("aria-label", file ? file.replace(/\.\w+$/, "") : "First letter of your name");
      b.setAttribute("aria-pressed", String(file === current));
      window.sparglesAvatar(b, { user_metadata: { avatar: file } }, name);
      b.addEventListener("click", () => pick(file, current));
      return b;
    }));
  };

  let saving = false;
  const pick = async (file, current) => {
    if (!me || saving || file === current) return;
    saving = true;
    const note = (text, kind) => {
      const el = $("p-pic-msg");
      el.hidden = false;
      el.textContent = text;
      el.dataset.kind = kind;
    };
    note("Saving…", "info");
    try {
      const { data, error } = await sb.auth.updateUser({ data: { avatar: file } });
      if (error) throw error;
      me = data.user;
      render(me);
      note("Profile picture updated.", "ok");
    } catch (err) {
      note((err && err.message) || "Couldn't save your picture. Please try again.", "error");
    } finally {
      saving = false;
    }
  };

  const render = (user) => {
    const name = nameOf(user);
    const link = location.origin + "/profile/" + user.id;
    $("p-name").textContent = name;
    window.sparglesAvatar($("p-avatar"), user, name);
    renderPics(user, name);
    $("p-id").textContent = user.id;
    $("p-email").textContent = user.email || "";
    $("p-link").textContent = link;
    $("p-since").textContent = user.created_at
      ? "Member since " + new Date(user.created_at).toLocaleDateString(undefined, { year: "numeric", month: "long" })
      : "";
    $("p-username").value = name;
    document.title = name + " | Spargles";
    show("profile");
  };

  let me = null;

  const start = async () => {
    const { data, error } = await sb.auth.getSession();
    const user = !error && data.session && data.session.user;
    if (!user) {
      message("Sign in to see your profile", "Profiles are private for now. Sign in from the home page, then open View profile in your account menu.", "Go to home page", "/");
      return;
    }
    me = user;
    const mine = "/profile/" + user.id;
    if (!wantedId) history.replaceState(null, "", mine);
    else if (wantedId.toLowerCase() !== user.id.toLowerCase()) {
      message(UUID_RE.test(wantedId) ? "This profile is private" : "Profile not found",
        UUID_RE.test(wantedId) ? "Only the owner of this account can view its profile right now." : "That isn't a valid account number.",
        "Go to my profile", mine);
      return;
    } else history.replaceState(null, "", mine);
    render(user);
  };

  $("p-copy").addEventListener("click", async () => {
    if (!me) return;
    const btn = $("p-copy"), label = btn.textContent;
    try {
      await navigator.clipboard.writeText(location.origin + "/profile/" + me.id);
      btn.textContent = "Copied!";
    } catch (e) { btn.textContent = "Couldn't copy"; }
    setTimeout(() => { btn.textContent = label; }, 1800);
  });

  $("p-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!me) return;
    const next = $("p-username").value.trim().replace(/\s+/g, " ");
    if (!NAME_RE.test(next)) {
      say("Usernames are 3 to 20 characters: letters, numbers, spaces, dots, dashes and underscores.", "error");
      return;
    }
    if (next === nameOf(me)) {
      say("That's already your username.", "info");
      return;
    }
    const save = $("p-save"), label = save.textContent;
    save.disabled = true;
    save.textContent = "Saving…";
    try {
      const { data, error } = await sb.auth.updateUser({ data: { display_name: next } });
      if (error) throw error;
      me = data.user;
      render(me);
      say("Username updated.", "ok");
    } catch (err) {
      say((err && err.message) || "Couldn't update your username. Please try again.", "error");
    } finally {
      save.disabled = false;
      save.textContent = label;
    }
  });

  start().catch(() => message("Profile unavailable", "Something went wrong loading your profile. Please try again."));
})();