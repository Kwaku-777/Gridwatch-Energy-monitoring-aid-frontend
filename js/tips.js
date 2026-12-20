/* tips.js — Safety & Energy-Saving Tips: search, filter, bookmark (tips.html). */
(function () {
  const listEl = document.getElementById("tips-list");
  const form = document.getElementById("tips-filter-form");
  const qInput = document.getElementById("tip-search");
  const catSel = document.getElementById("tip-category-filter");
  const bmRow = document.getElementById("bookmarked-only-row");
  const bmOnly = document.getElementById("tip-bookmarked-only");
  const message = document.getElementById("tips-message");
  const focusId = new URLSearchParams(location.search).get("id");

  if (isLoggedIn()) bmRow.classList.remove("hidden");

  function cardHtml(t) {
    let btn;
    if (!isLoggedIn()) {
      btn = '<a class="btn-link" href="auth-login.html?next=tips.html">Log in to bookmark</a>';
    } else {
      btn = '<button type="button" class="bookmark-button' + (t.bookmarked ? " bookmarked" : "") + '" data-bookmarked="' + t.bookmarked + '">' +
        (t.bookmarked ? "&#9733; Bookmarked" : "&#9734; Bookmark") + "</button>";
    }
    return '<article class="tip-card" id="tip-' + t.id + '" data-id="' + t.id + '">' +
      '<header><h3>' + escapeHtml(t.title) + '</h3><span class="badge badge-cat">' + escapeHtml(t.category) + "</span></header>" +
      '<div class="tip-body">' + escapeHtml(t.content) + "</div>" +
      '<div class="card-actions">' + btn + "</div></article>";
  }

  async function load() {
    const qs = new URLSearchParams();
    if (qInput.value.trim()) qs.set("q", qInput.value.trim());
    qs.set("category", catSel.value);
    if (bmOnly.checked && isLoggedIn()) qs.set("bookmarked", "true");
    listEl.innerHTML = '<p class="muted">Loading guides…</p>';
    clearMessage(message);
    try {
      const data = await api("/api/tips?" + qs.toString());
      if (!data.tips.length) {
        listEl.innerHTML = '<p class="muted">No guides match your search.</p>';
        return;
      }
      listEl.innerHTML = data.tips.map(cardHtml).join("");
      if (focusId) {
        const el = document.getElementById("tip-" + focusId);
        if (el) { el.classList.add("highlight"); el.scrollIntoView({ behavior: "smooth", block: "center" }); }
      }
    } catch (err) {
      listEl.innerHTML = "";
      showMessage(message, err.message, "error");
    }
  }

  listEl.addEventListener("click", async function (e) {
    const btn = e.target.closest(".bookmark-button");
    if (!btn) return;
    const id = btn.closest(".tip-card").dataset.id;
    const wasOn = btn.dataset.bookmarked === "true";
    btn.disabled = true;
    try {
      await api("/api/tips/" + id + "/bookmark", { method: wasOn ? "DELETE" : "POST" });
      if (wasOn && bmOnly.checked) { load(); return; }
      btn.dataset.bookmarked = String(!wasOn);
      btn.classList.toggle("bookmarked", !wasOn);
      btn.innerHTML = wasOn ? "&#9734; Bookmark" : "&#9733; Bookmarked";
    } catch (err) {
      showMessage(message, err.message, "error");
    } finally {
      btn.disabled = false;
    }
  });

  form.addEventListener("submit", function (e) { e.preventDefault(); load(); });
  form.addEventListener("reset", function () { setTimeout(load, 0); });
  catSel.addEventListener("change", load);
  bmOnly.addEventListener("change", load);

  load();
})();
