/* profile.js — edit profile, bookmarks, my reports (profile.html). */
(function () {
  if (!requireLogin()) return;

  const form = document.getElementById("edit-profile-form");
  const message = document.getElementById("form-message");
  const bookmarksEl = document.getElementById("user-bookmarks-list");
  const reportsBody = document.getElementById("my-reports-body");

  function fillForm(u) {
    document.getElementById("profile-name").value = u.name;
    document.getElementById("profile-email").value = u.email;
    document.getElementById("profile-city").value = u.city;
    document.getElementById("profile-neighborhood").value = u.neighborhood;
    document.getElementById("profile-backup").value = u.backup_setup;
  }

  async function loadProfile() {
    try {
      const data = await api("/api/users/me");
      fillForm(data.user);
      updateStoredUser(data.user);
    } catch (err) {
      showMessage(message, err.message, "error");
      if (err.status === 401) setTimeout(requireLogin, 1200);
    }
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    clearMessage(message);
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      const data = await api("/api/users/me", {
        method: "PUT",
        body: {
          name: document.getElementById("profile-name").value.trim(),
          city: document.getElementById("profile-city").value.trim(),
          neighborhood: document.getElementById("profile-neighborhood").value.trim(),
          backup_setup: document.getElementById("profile-backup").value,
        },
      });
      updateStoredUser(data.user);
      fillForm(data.user);
      showMessage(message, "Profile saved. Your area summary on the feed now uses " + data.user.neighborhood + ".", "success");
    } catch (err) {
      showMessage(message, err.message, "error");
    } finally {
      btn.disabled = false;
    }
  });

  /* ---------- Bookmarks ---------- */
  async function loadBookmarks() {
    try {
      const data = await api("/api/users/me/bookmarks");
      if (!data.tips.length) {
        bookmarksEl.innerHTML = '<li class="muted">You have no bookmarks yet. Browse the <a href="tips.html">Safety &amp; Energy Tips</a> and bookmark the ones you need.</li>';
        return;
      }
      bookmarksEl.innerHTML = data.tips.map(function (t) {
        return '<li data-id="' + t.id + '"><strong>' + escapeHtml(t.title) + "</strong> (" + escapeHtml(t.category) + ") — " +
          '<a href="tips.html?id=' + t.id + '">View Guide</a> | ' +
          '<button type="button" class="remove-bookmark-button">Remove</button></li>';
      }).join("");
    } catch (err) {
      bookmarksEl.innerHTML = '<li class="muted">Could not load bookmarks.</li>';
    }
  }
  bookmarksEl.addEventListener("click", async function (e) {
    const btn = e.target.closest(".remove-bookmark-button");
    if (!btn) return;
    btn.disabled = true;
    try {
      await api("/api/tips/" + btn.closest("li").dataset.id + "/bookmark", { method: "DELETE" });
      loadBookmarks();
    } catch (err) {
      showMessage(message, err.message, "error");
      btn.disabled = false;
    }
  });

  /* ---------- My reports ---------- */
  async function loadReports() {
    try {
      const data = await api("/api/users/me/reports");
      if (!data.reports.length) {
        reportsBody.innerHTML = '<tr><td colspan="5" class="muted">You have not submitted any reports yet. <a href="report.html">Submit your first one</a>.</td></tr>';
        return;
      }
      reportsBody.innerHTML = data.reports.map(function (r) {
        return "<tr><td>" + escapeHtml(r.area) + "</td><td>" + escapeHtml(r.status) +
          (r.verified ? ' <span class="badge badge-verified">&#10003;</span>' : "") + "</td><td>" +
          escapeHtml(r.notes || "—") + "</td><td>" + r.upvote_count + "</td><td>" + formatDate(r.reported_at) + "</td></tr>";
      }).join("");
    } catch (err) {
      reportsBody.innerHTML = '<tr><td colspan="5" class="muted">Could not load your reports.</td></tr>';
    }
  }

  loadProfile();
  loadBookmarks();
  loadReports();
})();
