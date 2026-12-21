(function () {
  var list = document.getElementById("threadList");
  var search = document.getElementById("search");
  var empty = document.getElementById("empty");
  var emptyAll = document.getElementById("emptyAll");
  var form = document.getElementById("newThread");
  var newBtn = document.getElementById("newThreadBtn");
  var filter = "all";
  var RETENTION_DAYS = 14;           /* threads disappear this many days after they are posted (the database enforces it too) */
  var COLUMNS = "id,board,title,body,author_name,created_at";
  var names = {};
  document.querySelectorAll("#ntBoardDrop li").forEach(function (li) { names[li.dataset.value] = li.textContent; });

  function esc(s) { var d = document.createElement("div"); d.textContent = s; return d.innerHTML; }

  /* ---------- Supabase (accounts + shared threads) ---------- */
  var cfg = window.SPARGLES_SUPABASE || {};
  var ready = !!(window.supabase && /^https?:\/\//.test(cfg.url || "") && String(cfg.url).indexOf("PASTE") === -1 &&
                 cfg.anonKey && String(cfg.anonKey).indexOf("PASTE") === -1);
  var sb = ready ? window.supabase.createClient(cfg.url, cfg.anonKey) : null;
  var me = null, myName = "", wantForm = false;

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
    if (!ready) accountText.textContent = "The forum is not connected to the Spargles database yet.";
    else if (me) accountText.textContent = "Signed in as " + (myName || "…");
    else accountText.textContent = "Sign in with your Spargles account to post.";
    ntAs.textContent = myName || "…";
  }

  function apply() {
    var q = search.value.trim().toLowerCase(), shown = 0, total = 0, counts = {};
    list.querySelectorAll(".thread").forEach(function (t) {
      total++; counts[t.dataset.board] = (counts[t.dataset.board] || 0) + 1;
      var ok = (filter === "all" || t.dataset.board === filter) && (!q || t.dataset.title.indexOf(q) > -1);
      t.hidden = !ok; if (ok) shown++;
    });
    emptyAll.hidden = total > 0;
    empty.hidden = total === 0 || shown > 0;
    document.getElementById("statThreads").textContent = total;
    document.getElementById("statPosts").textContent = total;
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

  var seq = 0;
  function addThread(t, prepend) {
    var id = "u-" + (++seq), d = new Date(t.ts);
    var date = (d.getMonth() + 1) + "/" + d.getDate() + "/" + String(d.getFullYear()).slice(2);
    var el = document.createElement("article");
    el.className = "thread"; el.dataset.board = t.board; el.dataset.title = t.title.toLowerCase(); el.dataset.tid = t.id || "";
    el.innerHTML =
      '<button class="thread-row" type="button" aria-expanded="false" aria-controls="' + id + '">' +
      '<span class="avatar" aria-hidden="true">' + esc(t.name.charAt(0).toUpperCase()) + '</span>' +
      '<span class="thread-main"><span class="thread-title">' + esc(t.title) + '</span>' +
      '<span class="thread-meta"><span class="tag">' + esc(names[t.board] || t.board) + '</span> by ' + esc(t.name) + ' · ' + date + ' · ' + expiry(t.ts) + '</span></span>' +
      '<span class="thread-stat"><b>0</b><i>REPLIES</i></span><span class="thread-stat"><b>1</b><i>VIEWS</i></span>' +
      '<span class="thread-last"><i>LAST POST</i>' + date + '</span></button>' +
      '<div class="thread-body" id="' + id + '" hidden><div class="post"><div class="avatar" aria-hidden="true">' + esc(t.name.charAt(0).toUpperCase()) +
      '</div><div><p class="post-by">' + esc(t.name) + ' <span>· ' + date + '</span></p><p>' + esc(t.body).replace(/\n/g, "<br>") + '</p></div></div></div>';
    if (prepend && list.firstChild) list.insertBefore(el, list.firstChild); else list.appendChild(el);
  }

  function rowToThread(r) {
    return { id: r.id, name: r.author_name, board: r.board, title: r.title, body: r.body, ts: Date.parse(r.created_at) };
  }

  var lastSig = null, loadedOnce = false;
  async function loadThreads(silent) {
    if (!ready) { emptyAll.textContent = "The forum is not connected to the Spargles database yet."; return; }
    var res;
    try {
      res = await sb.from("forum_threads").select(COLUMNS).order("created_at", { ascending: false }).limit(200);
    } catch (err) { res = { error: err }; }
    if (res.error) {
      if (!loadedOnce) emptyAll.textContent = "Couldn't load threads right now. Please try again in a moment.";
      return;
    }
    var rows = res.data || [], sig = rows.map(function (r) { return r.id; }).join(",");
    loadedOnce = true;
    if (silent && sig === lastSig) return;
    lastSig = sig;
    var open = {};
    list.querySelectorAll(".thread-row[aria-expanded='true']").forEach(function (r) { open[r.closest(".thread").dataset.tid] = true; });
    list.innerHTML = "";
    rows.forEach(function (r) { addThread(rowToThread(r), false); });
    list.querySelectorAll(".thread").forEach(function (t) {
      if (open[t.dataset.tid]) { t.querySelector(".thread-row").setAttribute("aria-expanded", "true"); t.querySelector(".thread-body").hidden = false; }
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
      res = await sb.from("forum_threads").insert({ board: dInput.value, title: title, body: body }).select(COLUMNS).single();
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
      res = await sb.auth.signInWithPassword({ email: authEmail.value.trim(), password: authPassword.value });
    } catch (err) { res = { error: err }; }
    authSubmit.disabled = false;
    if (res.error) {
      var m = res.error.message || "", st = res.error.status;
      authError.textContent = /not confirmed/i.test(m) ? "Please confirm your email address first (check your inbox)."
        : (st === 429 || /rate limit|too many/i.test(m)) ? "Too many attempts. Please wait a minute and try again."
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
    if (!who) { myName = ""; updateAccount(); return; }
    myName = ""; updateAccount();
    var r;
    try { r = await sb.rpc("forum_my_name"); } catch (err) { r = { error: err }; }
    if (!me || me.id !== who) return;
    myName = (!r.error && r.data) ? String(r.data) : String((me.email || "Member").split("@")[0]).slice(0, 24);
    updateAccount();
  }

  if (ready) {
    /* also fires once at page load with the saved session, if there is one */
    sb.auth.onAuthStateChange(function (event, session) {
      var u = session ? session.user : null;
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
