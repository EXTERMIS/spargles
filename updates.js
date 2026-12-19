/* Spargles updates log: the "Updates" button in the top right of index.html pulls its entries from this file.

   TO POST AN UPDATE: copy one block in the list below and paste it at the TOP of the list (newest first).
     date:  any text you like, e.g. "Dec 20, 2026"
     title: a short headline
     notes: one line per change
   Visitors see a red dot on the button until they open the log (their browser remembers what they've seen). */

(() => {
  /* ---------- EDIT YOUR UPDATES HERE ---------- */
  const updates = [
    { date: "Dec 19, 2026", title: "Snow piles & this log", notes: ["Added snow piles to the bottom corners of the main screen.", "Added this Updates button so you can see what's changed on the site."] },
    { date: "Dec 18, 2026", title: "Snowfall", notes: ["It's snowing! Snow now falls behind everything on the page."] },
    { date: "Dec 18, 2026", title: "Music section", notes: ["Added the Music section. Scroll down from the logo to watch and listen to our original tracks.", "More songs will be added over time."] },
  ];

  /* ---------- the code that shows them (no need to edit below) ---------- */


  const upBtn = document.getElementById("updates-btn"), upDot = document.getElementById("updates-dot");
  const upDialog = document.getElementById("updates"), upList = document.getElementById("updates-list");
  const upKey = "spargles-updates-seen";
  const upId = (u) => u.date + "|" + u.title;
  const upGet = () => { try { return localStorage.getItem(upKey); } catch (e) { return null; } };
  const upSeen = upGet();
  const seenAt = updates.findIndex((u) => upId(u) === upSeen);
  const newCount = !updates.length ? 0 : seenAt === -1 ? 1 : seenAt;   /* how many entries get a "New" tag */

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
    h3.textContent = u.title;
    const ul = document.createElement("ul");
    (u.notes || []).forEach((n) => { const item = document.createElement("li"); item.textContent = n; ul.append(item); });
    li.append(meta, h3, ul);
    upList.append(li);
  });

  upDot.hidden = newCount === 0;
  upBtn.addEventListener("click", () => {
    upDialog.showModal();
    upDot.hidden = true;
    try { if (updates.length) localStorage.setItem(upKey, upId(updates[0])); } catch (e) {}
  });
  document.getElementById("updates-close").addEventListener("click", () => upDialog.close());
  upDialog.addEventListener("click", (e) => { if (e.target === upDialog) upDialog.close(); });   /* click outside the panel */
})();
