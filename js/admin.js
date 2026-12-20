/* admin.js — moderation, advisories and metrics (admin.html). Admin role only. */
(function () {
  const main = document.querySelector("main");
  const message = document.getElementById("admin-message");

  // ---- Frontend route guard (the real enforcement is the backend RBAC) ----
  if (!isLoggedIn()) { requireLogin(); return; }
  if (!isAdmin()) {
    document.body.innerHTML = '<main><h1>Access denied</h1><p>This page is for administrators only.</p><p><a href="index.html">&larr; Back to the live feed</a></p></main>';
    return;
  }
  main.classList.remove("hidden");

  /* ---------- Metrics ---------- */
  async function loadMetrics() {
    try {
      const m = await api("/api/admin/metrics");
      document.getElementById("metric-total-reports").textContent = m.total_reports;
      document.getElementById("metric-active-areas").textContent = m.active_outage_areas;
      document.getElementById("metric-total-users").textContent = m.total_users;
      document.getElementById("metric-reports-24h").textContent = m.reports_24h;
      document.getElementById("metric-total-tips").textContent = m.total_tips;
    } catch (err) {
      showMessage(message, err.message, "error");
    }
  }

  /* ---------- Report moderation ---------- */
  const tbody = document.getElementById("reports-tbody");
  const searchInput = document.getElementById("admin-report-search");

  async function loadReports() {
    const q = searchInput.value.trim();
    try {
      const data = await api("/api/admin/reports" + (q ? "?q=" + encodeURIComponent(q) : ""));
      if (!data.reports.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="muted">No reports found.</td></tr>';
        return;
      }
      tbody.innerHTML = data.reports.map(function (r) {
        return '<tr data-id="' + r.id + '" data-verified="' + r.verified + '">' +
          "<td>#" + r.id + "</td><td>" + escapeHtml(r.area) + "</td><td>" + escapeHtml(r.status) + "</td>" +
          "<td>" + escapeHtml(r.notes || "—") + "</td><td>" + escapeHtml(r.reported_by) + "</td>" +
          "<td>" + r.upvote_count + "</td>" +
          "<td>" + (r.verified ? "Yes" : "No") + "</td>" +
          '<td class="row-actions"><button type="button" class="verify-button" data-act="verify">' + (r.verified ? "Unverify" : "Verify") + "</button> " +
          '<button type="button" class="delete-button" data-act="delete">Delete Spam</button></td></tr>';
      }).join("");
    } catch (err) {
      showMessage(message, err.message, "error");
    }
  }

  tbody.addEventListener("click", async function (e) {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const row = btn.closest("tr");
    const id = row.dataset.id;
    clearMessage(message);
    try {
      if (btn.dataset.act === "verify") {
        const makeVerified = row.dataset.verified !== "true";
        await api("/api/admin/reports/" + id + "/verify", { method: "PATCH", body: { verified: makeVerified } });
        showMessage(message, "Report #" + id + (makeVerified ? " verified." : " unverified."), "success");
      } else {
        if (!confirm("Permanently delete report #" + id + "? This cannot be undone.")) return;
        await api("/api/admin/reports/" + id, { method: "DELETE" });
        showMessage(message, "Report #" + id + " removed.", "success");
      }
      loadReports();
      loadMetrics();
    } catch (err) {
      showMessage(message, err.message, "error");
    }
  });
  document.getElementById("admin-report-search-form").addEventListener("submit", function (e) {
    e.preventDefault();
    loadReports();
  });

  /* ---------- Advisories: publish / edit / delete ---------- */
  const form = document.getElementById("publish-tip-form");
  const titleIn = document.getElementById("tip-title");
  const catIn = document.getElementById("tip-cat");
  const contentIn = document.getElementById("tip-content");
  const submitBtn = document.getElementById("tip-submit");
  const cancelBtn = document.getElementById("tip-cancel");
  const formHeading = document.getElementById("advisory-form-heading");
  const advList = document.getElementById("advisory-list");
  let editingId = null;
  let cachedTips = [];

  function resetForm() {
    editingId = null;
    form.reset();
    submitBtn.textContent = "Publish Advisory";
    cancelBtn.classList.add("hidden");
    formHeading.textContent = "Publish Official Safety Advisory";
  }

  async function loadTips() {
    try {
      const data = await api("/api/tips");
      cachedTips = data.tips;
      if (!cachedTips.length) { advList.innerHTML = '<li class="muted">No advisories yet.</li>'; return; }
      advList.innerHTML = cachedTips.map(function (t) {
        return '<li data-id="' + t.id + '"><span><strong>' + escapeHtml(t.title) + '</strong> <span class="badge badge-cat">' + escapeHtml(t.category) + "</span></span>" +
          '<span class="row-actions"><button type="button" class="verify-button" data-act="edit">Edit</button> ' +
          '<button type="button" class="delete-button" data-act="delete">Delete</button></span></li>';
      }).join("");
    } catch (err) {
      showMessage(message, err.message, "error");
    }
  }

  advList.addEventListener("click", async function (e) {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const id = Number(btn.closest("li").dataset.id);
    const tip = cachedTips.find(function (t) { return t.id === id; });
    if (btn.dataset.act === "edit" && tip) {
      editingId = id;
      titleIn.value = tip.title;
      catIn.value = tip.category;
      contentIn.value = tip.content;
      submitBtn.textContent = "Save Changes";
      cancelBtn.classList.remove("hidden");
      formHeading.textContent = "Edit Advisory #" + id;
      form.scrollIntoView({ behavior: "smooth", block: "center" });
    } else if (btn.dataset.act === "delete") {
      if (!confirm('Delete the advisory "' + (tip ? tip.title : id) + '"? Bookmarks of it will be removed too.')) return;
      try {
        await api("/api/tips/" + id, { method: "DELETE" });
        showMessage(message, "Advisory deleted.", "success");
        if (editingId === id) resetForm();
        loadTips(); loadMetrics();
      } catch (err) {
        showMessage(message, err.message, "error");
      }
    }
  });

  cancelBtn.addEventListener("click", resetForm);

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    clearMessage(message);
    const body = { title: titleIn.value.trim(), category: catIn.value, content: contentIn.value.trim() };
    submitBtn.disabled = true;
    try {
      if (editingId) {
        await api("/api/tips/" + editingId, { method: "PUT", body: body });
        showMessage(message, "Advisory updated.", "success");
      } else {
        await api("/api/tips", { method: "POST", body: body });
        showMessage(message, "Advisory published. It is now live on the Tips page.", "success");
      }
      resetForm();
      loadTips(); loadMetrics();
    } catch (err) {
      showMessage(message, err.message, "error");
    } finally {
      submitBtn.disabled = false;
    }
  });

  loadMetrics();
  loadReports();
  loadTips();
})();
