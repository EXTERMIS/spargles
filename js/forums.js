(function () {
  var list = document.getElementById("threadList");
  var search = document.getElementById("search");
  var empty = document.getElementById("empty");
  var emptyAll = document.getElementById("emptyAll");
  var form = document.getElementById("newThread");
  var newBtn = document.getElementById("newThreadBtn");
  var filter = "all";
  var RETENTION_DAYS = 14;           /* threads disappear this many days after they are posted (the database enforces it too) */
  /* what we ask the database for. If the database hasn't been updated with the latest forum.sql yet, we fall back to the basic
     list (no replies, no pictures) instead of breaking the page. */
  var FULL_COLUMNS = "id,board,title,body,author_name,author_avatar,created_at,forum_replies(id,body,author_name,author_avatar,created_at)";
  var BASIC_COLUMNS = "id,board,title,body,author_name,created_at";
  var COLUMNS = FULL_COLUMNS, repliesOn = true;
  var REPLY_MAX = 1500;              /* replies can be up to this long (the database enforces it too) */
  var names = {};
  document.querySelectorAll("#ntBoardDrop li").forEach(function (li) { names[li.dataset.value] = li.textContent; });

  function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }

  /* ---------- Supabase (accounts + shared threads) ---------- */
  var cfg = window.SPARGLES_SUPABASE || {};
  var ready = !!(window.supabase && /^https?:\/\//.test(cfg.url || "") && String(cfg.url).indexOf("PASTE") === -1 &&
                 cfg.anonKey && String(cfg.anonKey).indexOf("PASTE") === -1);
  var sb = ready ? window.supabase.createClient(cfg.url, cfg.anonKey) : null;
  var me = null, myName = "", myAvatar = "", wantForm = false, accountSig = "";

  /* ---------- profile pictures (they come from the main site) ---------- */
  var AVATAR_RE = /^[A-Za-z0-9_-]{1,40}\.(svg|png|jpg|jpeg|webp|gif)$/;   /* a plain image file name, nothing else */
  var AVATAR_BASE = String(cfg.avatarBase || "https://spargles.com/Assets/profile-images/");
  function initial(name) { return esc(String(name || "?").charAt(0).toUpperCase()); }
  /* the first letter of the name; showAvatars() swaps in the picture once it has loaded, so a missing picture just stays a letter */
  function avatarHTML(name, file, tag) {
    var attr = AVATAR_RE.test(file || "") ? ' data-avatar="' + file + '"' : "";
    return "<" + tag + ' class="avatar" aria-hidden="true"' + attr + ">" + initial(name) + "</" + tag + ">";
  }
  function showAvatars(root) {
    root.querySelectorAll(".avatar[data-avatar]").forEach(function (el) {
      var file = el.getAttribute("data-avatar"); el.removeAttribute("data-avatar");
      var img = new Image(); img.alt = ""; img.draggable = false;
      img.onload = function () { el.textContent = ""; el.appendChild(img); el.classList.add("has-img"); };
      img.src = AVATAR_BASE + encodeURIComponent(file);
    });
  }

  var accountText = document.getElementById("accountText");
  var signInBtn = document.getElementById("signInBtn"), signOutBtn = document.getElementById("signOutBtn");
  var ntAs = document.getElementById("ntAs"), ntError = document.getElementById("ntError"), ntSubmit = document.getElementById("ntSubmit");
  var authDialog = document.getElementById("authDialog"), authForm = document.getElementById("authForm");
  var authEmail = document.getElementById("authEmail"), authPassword = document.getElementById("authPassword");
  var authError = document.getElementById("authError"), authSubmit = document.getElementById("authSubmit");
  var authSignup = document.getElementById("authSignup");

  function updateAccount() {
    signInBtn.hidden = !ready || !!me;
    signOutBtn.hidden = !me;
    var sig = (ready ? 1 : 0) + "|" + (me ? me.id : "") + "|" + myName + "|" + myAvatar;
    if (sig !== accountSig) {   /* only redraw when something changed, so the picture doesn't flicker */
      accountSig = sig;
      if (!ready) accountText.textContent = "The forum is not connected to the Spargles database yet.";
      else if (me) {
        accountText.innerHTML = avatarHTML(myName || "?", myAvatar, "span") + "<span></span>";
        accountText.lastChild.textContent = "Signed in as " + (myName || "…");
        showAvatars(accountText);
      } else accountText.textContent = "Sign in with your Spargles account to post and reply.";
    }
    ntAs.textContent = myName || "…";
    refreshReplyBoxes();
  }

  function apply() {
    var q = search.value.trim().toLowerCase(), shown = 0, total = 0, replies = 0, counts = {};
    list.querySelectorAll(".thread").forEach(function (t) {
      total++; replies += Number(t.dataset.replies) || 0; counts[t.dataset.board] = (counts[t.dataset.board] || 0) + 1;
      var ok = (filter === "all" || t.dataset.board === filter) && (!q || t.dataset.title.indexOf(q) > -1);
      t.hidden = !ok; if (ok) shown++;
    });
    emptyAll.hidden = total > 0;
    empty.hidden = total === 0 || shown > 0;
    document.getElementById("statThreads").textContent = total;
    document.getElementById("statPosts").textContent = total + replies;   /* a post is a thread or a reply */
    document.querySelectorAll("[data-count]").forEach(function (c) {
      var n = counts[c.dataset.count] || 0; c.textContent = n + (n === 1 ? " THREAD" : " THREADS");
    });
    document.querySelectorAll(".pill").forEach(function (p) { p.classList.toggle("is-active", p.dataset.filter === filter); });
    document.querySelectorAll(".board-card").forEach(function (c) { c.classList.toggle("is-active", c.dataset.filter === filter); });
  }

  function setFilter(f, scroll) {
    filter = f; apply();
    if (scroll) document.getElementById("threads-title").scrollIntoView({ behavior: "smooth", block: "start" });
  }
  document.querySelectorAll(".pill").forEach(function (p) { p.addEventListener("click", function () { setFilter(p.dataset.filter, false); }); });
  document.querySelectorAll(".board-card").forEach(function (c) {
    c.addEventListener("click", function () { setFilter(filter === c.dataset.filter ? "all" : c.dataset.filter, true); });
  });
  search.addEventListener("input", apply);

  list.addEventListener("click", function (e) {
    if (e.target.closest("[data-signin]")) { openAuth(false); return; }
    var row = e.target.closest(".thread-row"); if (!row) return;
    var body = document.getElementById(row.getAttribute("aria-controls"));
    var open = row.getAttribute("aria-expanded") === "true";
    row.setAttribute("aria-expanded", String(!open)); body.hidden = open;
  });

  /* Custom dropdown */
  var drop = document.getElementById("ntBoardDrop");
  var dBtn = drop.querySelector(".dropdown-btn");
  var dList = drop.querySelector(".dropdown-list");
  var dLabel = drop.querySelector(".dropdown-label");
  var dInput = document.getElementById("ntBoard");
  var dItems = Array.prototype.slice.call(dList.querySelectorAll("li"));

  function markSelected() {
    dItems.forEach(function (li) { li.setAttribute("aria-selected", String(li.dataset.value === dInput.value)); });
  }
  function dropOpen(open, focusSel) {
    dList.hidden = !open; drop.classList.toggle("is-open", open); dBtn.setAttribute("aria-expanded", String(open));
    if (open && focusSel) { var s = dList.querySelector('[aria-selected="true"]') || dItems[0]; s.focus(); }
  }
  function choose(li) {
    dInput.value = li.dataset.value; dLabel.textContent = li.textContent; markSelected(); dropOpen(false); dBtn.focus();
  }
  markSelected();
  dBtn.addEventListener("click", function () { dropOpen(dList.hidden, true); });
  dBtn.addEventListener("keydown", function (e) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); dropOpen(true, true); }
  });
  dItems.forEach(function (li, i) {
    li.addEventListener("click", function () { choose(li); });
    li.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); (dItems[i + 1] || dItems[0]).focus(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); (dItems[i - 1] || dItems[dItems.length - 1]).focus(); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(li); }
      else if (e.key === "Escape") { e.preventDefault(); dropOpen(false); dBtn.focus(); }
      else if (e.key === "Tab") { dropOpen(false); }
    });
  });
  document.addEventListener("click", function (e) { if (!drop.contains(e.target)) dropOpen(false); });

  function toggleForm(show) {
    form.hidden = !show; newBtn.setAttribute("aria-expanded", String(show));
    if (!show) dropOpen(false);
    if (show) { ntError.hidden = true; document.getElementById("ntTitle").focus(); }
  }
  newBtn.addEventListener("click", function () {
    if (!ready) return;
    if (!me) { openAuth(true); return; }
    toggleForm(form.hidden);
  });
  document.getElementById("ntCancel").addEventListener("click", function () { toggleForm(false); });

  function expiry(ts) {
    var ms = ts + RETENTION_DAYS * 86400000 - Date.now();
    if (ms <= 0) return "deleting soon";
    var days = Math.ceil(ms / 86400000);
    return days <= 1 ? "deletes within a day" : "deletes in " + days + " days";
  }

  function fmt(ts) {
    var d = new Date(ts);
    return (d.getMonth() + 1) + "/" + d.getDate() + "/" + String(d.getFullYear()).slice(2);
  }

  function postHTML(name, avatar, ts, body, isReply) {
    return '<div class="post' + (isReply ? ' reply' : '') + '">' + avatarHTML(name, avatar, "div") +
      '<div><p class="post-by">' + esc(name) + ' <span>· ' + fmt(ts) + '</span></p><p>' + esc(body).replace(/\n/g, "<br>") + '</p></div></div>';
  }

  var seq = 0;
  function addThread(t, prepend) {
    var id = "u-" + (++seq), date = fmt(t.ts), n = t.replies.length;
    var last = n ? t.replies[n - 1].ts : t.ts;
    var el = document.createElement("article");
    el.className = "thread"; el.dataset.board = t.board; el.dataset.title = t.title.toLowerCase(); el.dataset.tid = t.id || ""; el.dataset.replies = n;
    el.innerHTML =
      '<button class="thread-row" type="button" aria-expanded="false" aria-controls="' + id + '">' +
      avatarHTML(t.name, t.avatar, "span") +
      '<span class="thread-main"><span class="thread-title">' + esc(t.title) + '</span>' +
      '<span class="thread-meta"><span class="tag">' + esc(names[t.board] || t.board) + '</span> by ' + esc(t.name) + ' · ' + date + ' · ' + expiry(t.ts) + '</span></span>' +
      '<span class="thread-stat"><b>' + n + '</b><i>' + (n === 1 ? 'REPLY' : 'REPLIES') + '</i></span><span class="thread-stat"><b>1</b><i>VIEWS</i></span>' +
      '<span class="thread-last"><i>LAST POST</i>' + fmt(last) + '</span></button>' +
      '<div class="thread-body" id="' + id + '" hidden>' + postHTML(t.name, t.avatar, t.ts, t.body, false) +
      (n ? '<p class="section-label reply-label">' + n + (n === 1 ? ' REPLY' : ' REPLIES') + '</p><div class="replies">' +
           t.replies.map(function (r) { return postHTML(r.name, r.avatar, r.ts, r.body, true); }).join("") + '</div>' : '') +
      (repliesOn ? '<div class="reply-box" data-tid="' + esc(t.id || "") + '"></div>' : '') + '</div>';
    if (prepend && list.firstChild) list.insertBefore(el, list.firstChild); else list.appendChild(el);
    showAvatars(el);
    renderReplyBox(el.querySelector(".reply-box"));
  }

  function rowToThread(r) {
    var replies = (r.forum_replies || []).map(function (x) {
      return { name: x.author_name, avatar: x.author_avatar, body: x.body, ts: Date.parse(x.created_at) };
    }).sort(function (a, b) { return a.ts - b.ts; });
    return { id: r.id, name: r.author_name, avatar: r.author_avatar, board: r.board, title: r.title, body: r.body, ts: Date.parse(r.created_at), replies: replies };
  }

  /* ---------- replies ---------- */
  function updateCount(ta) {
    var n = ta.value.length, span = ta.closest(".reply-form").querySelector(".reply-count");
    span.textContent = n + " / " + REPLY_MAX;
    span.classList.toggle("is-near", n >= REPLY_MAX * 0.9 && n < REPLY_MAX);
    span.classList.toggle("is-full", n >= REPLY_MAX);
  }

  /* the area under a thread: the reply form when signed in, a "sign in" prompt when not */
  function renderReplyBox(box) {
    if (!box) return;
    var sig = (me ? me.id : "-") + "|" + myName;
    if (box.dataset.sig === sig) return;   /* nothing changed: leave it alone so typing isn't interrupted */
    box.dataset.sig = sig;
    var tid = box.getAttribute("data-tid"), old = box.querySelector(".reply-input"), keep = old ? old.value : "";
    if (!me) {
      box.innerHTML = '<p class="reply-prompt">Want to join in? <button class="btn ghost" type="button" data-signin>Sign in to reply</button></p>';
      return;
    }
    box.innerHTML =
      '<form class="reply-form" novalidate>' +
      '<p class="reply-as">Replying as <b></b></p>' +
      '<label class="sr-only" for="r-' + tid + '">Write a reply</label>' +
      '<textarea class="reply-input" id="r-' + tid + '" rows="3" maxlength="' + REPLY_MAX + '" placeholder="Write a reply" required></textarea>' +
      '<div class="reply-foot"><span class="reply-count"></span><span class="form-error reply-error" role="alert" hidden></span>' +
      '<button class="btn" type="submit">Reply</button></div></form>';
    box.querySelector(".reply-as b").textContent = myName || "…";
    var ta = box.querySelector(".reply-input"); ta.value = keep; updateCount(ta);
  }
  function refreshReplyBoxes() { list.querySelectorAll(".reply-box").forEach(renderReplyBox); }

  function replyError(err) {
    var m = (err && err.message) || "", code = err && err.code;
    if (code === "23514") m = "Replies need 1 to " + REPLY_MAX + " characters.";
    else if (/JWT/i.test(m)) m = "Your sign-in has expired. Please sign in again.";
    else if (code === "42501" || /row-level security|permission denied/i.test(m)) m = "Couldn't post your reply. The thread may have expired, or you may need to sign in again.";
    else if (!/^You /.test(m)) m = "Couldn't post your reply right now. Please try again.";
    return m;
  }

  async function sendReply(form) {
    if (!ready) return;
    if (!me) { openAuth(false); return; }
    var box = form.closest(".reply-box"), ta = form.querySelector(".reply-input");
    var err = form.querySelector(".reply-error"), btn = form.querySelector("button[type=submit]");
    var body = ta.value.trim();
    if (!body) { err.textContent = "Write something first."; err.hidden = false; return; }
    err.hidden = true; btn.disabled = true;
    var res;
    try {
      res = await sb.from("forum_replies").insert({ thread_id: box.getAttribute("data-tid"), body: body }).select("id").single();
    } catch (e2) { res = { error: e2 }; }
    btn.disabled = false;
    if (res.error) { err.textContent = replyError(res.error); err.hidden = false; if (res.error.code === "42501") loadThreads(false); return; }
    ta.value = ""; updateCount(ta);
    await loadThreads(false);   /* shows the new reply, keeps the thread open */
  }

  list.addEventListener("input", function (e) {
    if (e.target.matches(".reply-input")) { updateCount(e.target); e.target.closest(".reply-form").querySelector(".reply-error").hidden = true; }
  });
  list.addEventListener("submit", function (e) {
    if (!e.target.matches(".reply-form")) return;
    e.preventDefault(); sendReply(e.target);
  });
  list.addEventListener("keydown", function (e) {   /* Ctrl/Cmd + Enter sends */
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && e.target.matches(".reply-input")) { e.preventDefault(); e.target.closest(".reply-form").requestSubmit(); }
  });

  var lastSig = null, loadedOnce = false;
  async function fetchRows() {
    var res = await sb.from("forum_threads").select(COLUMNS).order("created_at", { ascending: false }).limit(200);
    if (res.error && COLUMNS === FULL_COLUMNS &&
        /author_avatar|forum_replies|relationship|schema cache|column|42703|PGRST20[04]/i.test((res.error.message || "") + " " + (res.error.code || ""))) {
      /* the database hasn't been updated with the latest forum.sql yet: carry on without replies and pictures */
      COLUMNS = BASIC_COLUMNS; repliesOn = false;
      res = await sb.from("forum_threads").select(COLUMNS).order("created_at", { ascending: false }).limit(200);
    }
    return res;
  }

  async function loadThreads(silent) {
    if (!ready) { emptyAll.textContent = "The forum is not connected to the Spargles database yet."; return; }
    var res;
    try { res = await fetchRows(); } catch (err) { res = { error: err }; }
    if (res.error) {
      if (!loadedOnce) emptyAll.textContent = "Couldn't load threads right now. Please try again in a moment.";
      return;
    }
    var rows = res.data || [];
    var sig = rows.map(function (r) { return r.id + "(" + (r.forum_replies || []).map(function (x) { return x.id; }).join(",") + ")"; }).join(",");
    loadedOnce = true;
    if (silent && sig === lastSig) return;
    lastSig = sig;
    var open = {}, drafts = {}, active = document.activeElement;
    list.querySelectorAll(".thread-row[aria-expanded='true']").forEach(function (r) { open[r.closest(".thread").dataset.tid] = true; });
    list.querySelectorAll(".reply-input").forEach(function (ta) {   /* remember half-written replies, they survive the refresh */
      if (!ta.value && ta !== active) return;
      drafts[ta.closest(".reply-box").getAttribute("data-tid")] = { v: ta.value, focus: ta === active, s: ta.selectionStart, e: ta.selectionEnd };
    });
    list.innerHTML = "";
    rows.forEach(function (r) { addThread(rowToThread(r), false); });
    list.querySelectorAll(".thread").forEach(function (t) {
      if (open[t.dataset.tid]) { t.querySelector(".thread-row").setAttribute("aria-expanded", "true"); t.querySelector(".thread-body").hidden = false; }
    });
    Object.keys(drafts).forEach(function (tid) {
      var ta = list.querySelector('.reply-box[data-tid="' + tid + '"] .reply-input'); if (!ta) return;
      ta.value = drafts[tid].v; updateCount(ta);
      if (drafts[tid].focus) { ta.focus(); try { ta.setSelectionRange(drafts[tid].s, drafts[tid].e); } catch (e3) {} }
    });
    emptyAll.textContent = "No threads yet. Be the first to start one.";
    apply();
  }

  function postError(err) {
    var m = (err && err.message) || "", code = err && err.code;
    var expired = code === "42501" || /JWT|not authorized|permission denied/i.test(m);
    if (code === "23514") m = "Please check the board, the title (up to 90 characters) and your post (up to 1500 characters).";
    else if (expired) m = "Your sign-in has expired. Please sign in again.";
    else if (!/^You /.test(m)) m = "Couldn't post right now. Please try again.";
    ntError.textContent = m; ntError.hidden = false;
    return expired;
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!ready) return;
    if (!me) { openAuth(true); return; }
    var title = document.getElementById("ntTitle").value.trim(), body = document.getElementById("ntBody").value.trim();
    if (!title || !body) return;
    ntError.hidden = true; ntSubmit.disabled = true;
    var res;
    try {
      res = await sb.from("forum_threads").insert({ board: dInput.value, title: title, body: body }).select("id").single();
    } catch (err) { res = { error: err }; }
    ntSubmit.disabled = false;
    if (res.error) { if (postError(res.error)) openAuth(true); return; }
    form.reset(); dInput.value = dItems[0].dataset.value; dLabel.textContent = dItems[0].textContent; markSelected();
    toggleForm(false); search.value = "";
    await loadThreads(false);
    setFilter("all", false);
  });

  /* ---------- Sign in / out ---------- */
  function openAuth(thenForm) {
    wantForm = !!thenForm;
    authError.hidden = true;
    if (!authDialog.open) authDialog.showModal();
    authEmail.focus();
  }
  signInBtn.addEventListener("click", function () { openAuth(false); });
  signOutBtn.addEventListener("click", function () { if (sb) sb.auth.signOut(); });
  document.getElementById("authCancel").addEventListener("click", function () { authDialog.close(); });
  authDialog.addEventListener("click", function (e) { if (e.target === authDialog) authDialog.close(); });
  if (cfg.signupUrl) { authSignup.href = cfg.signupUrl; authSignup.hidden = false; }

  authForm.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (!ready) return;
    authError.hidden = true; authSubmit.disabled = true;
    var res;
    try {
      res = await sb.auth.signInWithPassword({ email: authEmail.value.trim(), password: authPassword.value, options: { captchaToken: window.sparglesCaptcha.token(authForm) } });
    } catch (err) { res = { error: err }; }
    authSubmit.disabled = false;
    window.sparglesCaptcha.reset(authForm);
    if (res.error) {
      var m = res.error.message || "", st = res.error.status;
      authError.textContent = /not confirmed/i.test(m) ? "Please confirm your email address first (check your inbox)."
        : (st === 429 || /rate limit|too many/i.test(m)) ? "Too many attempts. Please wait a minute and try again."
        : /captcha/i.test(m) ? "Please complete the CAPTCHA check, then try again."
        : /invalid/i.test(m) ? "That email or password isn't right."
        : "Couldn't sign in right now. Please try again.";
      authError.hidden = false;
      return;
    }
    authPassword.value = "";
    authDialog.close();
    if (!me && res.data && res.data.user) { me = res.data.user; fetchName(); updateAccount(); }
    if (wantForm) { wantForm = false; toggleForm(true); }
  });

  async function fetchName() {
    var who = me && me.id;
    if (!who) { myName = ""; myAvatar = ""; updateAccount(); return; }
    myName = ""; myAvatar = ""; updateAccount();
    var r, a;
    try { r = await sb.rpc("forum_my_name"); } catch (err) { r = { error: err }; }
    try { a = await sb.rpc("forum_my_avatar"); } catch (err2) { a = { error: err2 }; }   /* fails harmlessly until forum.sql has been updated */
    if (!me || me.id !== who) return;
    myName = (!r.error && r.data) ? String(r.data) : "Member";
    myAvatar = (!a.error && a.data) ? String(a.data) : "";
    updateAccount();
  }

  if (ready) {
    /* also fires once at page load with the saved session, if there is one */
    sb.auth.onAuthStateChange(function (event, session) {
      var u = session && !session.user.is_anonymous ? session.user : null;   /* guests count as signed out */
      var changed = (u && u.id) !== (me && me.id);
      me = u;
      if (changed) setTimeout(fetchName, 0);   /* not called directly: supabase advises against calling it inside this callback */
      if (!me) toggleForm(false);
      updateAccount();
    });
    setInterval(function () { if (!document.hidden) loadThreads(true); }, 60000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) loadThreads(true); });
  }
  updateAccount();
  loadThreads(false);

  apply();
})();