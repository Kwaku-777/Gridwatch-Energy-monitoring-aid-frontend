/* report.js — post a live power status report (login required). */
(function () {
  if (!requireLogin()) return;

  const form = document.getElementById("power-report-form");
  const message = document.getElementById("form-message");
  const areaInput = document.getElementById("report-area");
  const tsInput = document.getElementById("report-timestamp");

  function toLocalInputValue(date) {
    const pad = (n) => String(n).padStart(2, "0");
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate()) +
      "T" + pad(date.getHours()) + ":" + pad(date.getMinutes());
  }

  // Sensible defaults: the user's own neighbourhood and "right now"
  const user = getUser();
  if (user && user.neighborhood) areaInput.value = user.neighborhood;
  tsInput.value = toLocalInputValue(new Date());
  tsInput.max = toLocalInputValue(new Date());

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    clearMessage(message);
    const status = form.querySelector('input[name="status"]:checked');
    if (!status) { showMessage(message, "Please choose a power status.", "error"); return; }

    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    try {
      await api("/api/reports", {
        method: "POST",
        body: {
          area: areaInput.value.trim(),
          status: status.value,
          estimated_duration: document.getElementById("report-duration").value.trim(),
          notes: document.getElementById("report-notes").value.trim(),
          timestamp: new Date(tsInput.value).toISOString(),
        },
      });
      showMessage(message, "Report published! Redirecting to the live feed…", "success");
      setTimeout(function () { location.href = "index.html"; }, 1200);
    } catch (err) {
      showMessage(message, err.message, "error");
      btn.disabled = false;
    }
  });
})();
