/* feed.js — live feed, filters, area summary and report confirmations (index.html). */
(function () {
  const feedEl = document.getElementById("outage-feed");
  const listEl = document.getElementById("feed-list");
  const form = document.getElementById("filter-form");
  const areaInput = document.getElementById("search-area");
  const statusSel = document.getElementById("filter-status");
  const recencySel = document.getElementById("filter-recency");
  const message = document.getElementById("feed-message");
  const user = getUser();

  /* ---------- Area summary ---------- */
  async function loadSummary(area) {
    const nameEl = document.getElementById("user-area-name");
    const trendEl = document.getElementById("area-status-trend");
    const updatedEl = document.getElementById("area-last-updated");
    const changeEl = document.getElementById("change-area-link");
    nameEl.textContent = area;
    if (changeEl) {
      changeEl.textContent = isLoggedIn() ? "Change Area" : "Log in to set your area";
      changeEl.href = isLoggedIn() ? "profile.html" : "auth-login.html";
    }
    try {
      const s = await api("/api/reports/summary?area=" + encodeURIComponent(area));
      if (!s.total_reports_24h) {
        trendEl.textContent = "No reports in the last 24 hours";
        updatedEl.textContent = "—";
        updatedEl.removeAttribute("datetime");
        return;
      }
      const n = s.total_reports_24h;
      trendEl.textContent = s.latest_status + " — " + n + " report" + (n === 1 ? "" : "s") +
        " in 24h (" + s.counts["Outage"] + " outage, " + s.counts[STATUS_LOW] + " low voltage, " +
        s.counts["Power On"] + " power on; " + s.total_confirmations + " confirmations)";
      updatedEl.textContent = timeAgo(s.last_updated);
      updatedEl.setAttribute("datetime", s.last_updated);
    } catch (err) {
      trendEl.textContent = "Could not load summary";
      updatedEl.textContent = "—";
    }
  }

  /* ---------- Feed ---------- */
  function cardHtml(r) {
    const verifiedBadge = r.verified ? ' | <span class="badge badge-verified">&#10003; Verified Report</span>' : "";
    let btn;
    if (r.is_mine) {
      btn = '<button type="button" class="upvote-button" disabled title="You cannot confirm your own report">Your report (<span class="upvote-count">' + r.upvote_count + "</span>)</button>";
    } else if (r.upvoted_by_me) {
      btn = '<button type="button" class="upvote-button confirmed" data-action="remove">Confirmed (<span class="upvote-count">' + r.upvote_count + "</span>)</button>";
    } else {
      btn = '<button type="button" class="upvote-button" data-action="add">Confirm Report (<span class="upvote-count">' + r.upvote_count + "</span>)</button>";
    }
    return (
      '<article class="report-card ' + statusClass(r.status) + '" data-id="' + r.id + '">' +
      "<header><h3>" + escapeHtml(r.area) + "</h3>" +
      "<p>Status: <strong>" + escapeHtml(r.status) + "</strong>" + verifiedBadge + "</p></header>" +
      (r.notes ? "<p>" + escapeHtml(r.notes) + "</p>" : "<p><em>No additional notes.</em></p>") +
      "<ul>" +
      "<li>Estimated Duration: " + escapeHtml(r.estimated_duration || "Not given") + "</li>" +
      "<li>Reported By: " + escapeHtml(r.reported_by) + "</li>" +
      '<li>Timestamp: <time datetime="' + escapeHtml(r.reported_at) + '">' + formatDateTime(r.reported_at) + " (" + timeAgo(r.reported_at) + ")</time></li>" +
      "</ul>" +
      '<div class="card-actions">' + btn + "</div></article>"
    );
  }

  async function loadFeed() {
    const qs = new URLSearchParams();
    if (areaInput.value.trim()) qs.set("area", areaInput.value.trim());
    qs.set("status", statusSel.value);
    qs.set("recency", recencySel.value);
    listEl.innerHTML = '<p class="muted">Loading reports…</p>';
    clearMessage(message);
    try {
      const data = await api("/api/reports?" + qs.toString());
      if (!data.reports.length) {
        listEl.innerHTML = '<p class="muted">No reports match these filters. Try widening them, or <a href="report.html">submit a report</a>.</p>';
        return;
      }
      listEl.innerHTML = data.reports.map(cardHtml).join("");
    } catch (err) {
      listEl.innerHTML = "";
      showMessage(message, err.message, "error");
    }
  }

  /* ---------- Confirm / un-confirm (event delegation) ---------- */
  listEl.addEventListener("click", async function (e) {
    const btn = e.target.closest(".upvote-button");
    if (!btn || btn.disabled) return;
    if (!isLoggedIn()) {
      location.href = "auth-login.html?next=index.html";
      return;
    }
    const card = btn.closest(".report-card");
    const id = card.dataset.id;
    const removing = btn.dataset.action === "remove";
    btn.disabled = true;
    try {
      const data = await api("/api/reports/" + id + "/upvote", { method: removing ? "DELETE" : "POST" });
      btn.querySelector(".upvote-count").textContent = data.upvote_count;
      btn.dataset.action = data.upvoted_by_me ? "remove" : "add";
      btn.classList.toggle("confirmed", data.upvoted_by_me);
      btn.firstChild.textContent = data.upvoted_by_me ? "Confirmed (" : "Confirm Report (";
      clearMessage(message);
    } catch (err) {
      showMessage(message, err.message, "error");
    } finally {
      btn.disabled = false;
    }
  });

  /* ---------- Filters ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    loadFeed();
    if (areaInput.value.trim() && !isLoggedIn()) loadSummary(areaInput.value.trim());
  });
  form.addEventListener("reset", function () {
    setTimeout(loadFeed, 0); // wait for the form to actually clear first
  });

  /* ---------- Init ---------- */
  const summaryArea = (user && user.neighborhood) || "East Legon";
  loadSummary(summaryArea);
  loadFeed();
})();
