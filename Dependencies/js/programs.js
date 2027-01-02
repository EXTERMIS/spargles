(() => {
  const updates = Array.isArray(window.SPARGLES_UPDATES) ? window.SPARGLES_UPDATES : [];
  const upBtn = document.getElementById("updates-btn"), upDot = document.getElementById("updates-dot");
  const upDialog = document.getElementById("updates"), upList = document.getElementById("updates-list");
  const upKey = "spargles-updates-seen";
  const upId = (u) => u.date + "|" + u.title;
  const upGet = () => { try { return localStorage.getItem(upKey); } catch (e) { return null; } };
  const seenAt = updates.findIndex((u) => upId(u) === upGet());
  const newCount = !updates.length ? 0 : seenAt === -1 ? 1 : seenAt;

  const upStyles = ["gold", "red", "green", "blue", "cyan", "purple", "pink", "orange", "bold", "italic", "underline", "strike", "big", "mark", "glow", "rainbow", "pixel"];
  const upText = (el, text) => {
    const parts = String(text).split(/(\{[a-z ]+:[^{}]*\})/g);
    parts.forEach((part) => {
      const m = part.match(/^\{([a-z ]+):([^{}]*)\}$/);
      const names = m ? m[1].trim().split(/ +/) : [];
      if (!m || !names.every((n) => upStyles.includes(n))) { el.append(part); return; }
      const span = document.createElement("span");
      span.className = names.map((n) => "hl-" + n).join(" ");
      span.textContent = m[2];
      el.append(span);
    });
  };

  updates.forEach((u, idx) => {
    const li = document.createElement("li");
    const meta = document.createElement("div");
    meta.className = "updates-date";
    meta.textContent = u.date;
    if (idx < newCount) {
      const tag = document.createElement("span");
      tag.className = "updates-new";
      tag.textContent = "New";
      meta.append(tag);
    }
    const h3 = document.createElement("h3");
    upText(h3, u.title);
    const ul = document.createElement("ul");
    (u.notes || []).forEach((n) => { const item = document.createElement("li"); upText(item, n); ul.append(item); });
    li.append(meta, h3, ul);
    upList.append(li);
  });
  if (!updates.length) {
    const li = document.createElement("li");
    li.textContent = "No updates to show right now.";
    upList.append(li);
  }

  upDot.hidden = newCount === 0;
  upBtn.addEventListener("click", () => {
    upDialog.showModal();
    upDot.hidden = true;
    try { if (updates.length) localStorage.setItem(upKey, upId(updates[0])); } catch (e) {}
  });
  document.getElementById("updates-close").addEventListener("click", () => upDialog.close());
  upDialog.addEventListener("click", (e) => { if (e.target === upDialog) upDialog.close(); });
})();