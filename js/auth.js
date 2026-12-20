/* auth.js — login (auth-login.html) and registration (auth-register.html). */
(function () {
  const message = document.getElementById("form-message");
  const params = new URLSearchParams(location.search);

  // Only allow redirects to our own pages (no open redirect)
  function nextPage() {
    const next = params.get("next") || "index.html";
    return /^[a-z0-9-]+\.html$/i.test(next) ? next : "index.html";
  }

  // Already signed in? No need to see these pages.
  if (isLoggedIn()) { location.replace(nextPage()); return; }

  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      clearMessage(message);
      const btn = loginForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        const data = await api("/api/auth/login", {
          method: "POST",
          body: {
            email: document.getElementById("login-email").value.trim(),
            password: document.getElementById("login-password").value,
          },
        });
        setSession(data.token, data.user);
        location.href = data.user.role === "admin" && !params.get("next") ? "admin.html" : nextPage();
      } catch (err) {
        showMessage(message, err.message, "error");
        btn.disabled = false;
      }
    });

    // Demo account helpers
    document.querySelectorAll("[data-demo-email]").forEach(function (b) {
      b.addEventListener("click", function () {
        document.getElementById("login-email").value = b.dataset.demoEmail;
        document.getElementById("login-password").value = b.dataset.demoPassword;
      });
    });
  }

  const registerForm = document.getElementById("register-form");
  if (registerForm) {
    registerForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      clearMessage(message);
      const btn = registerForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        const data = await api("/api/auth/register", {
          method: "POST",
          body: {
            name: document.getElementById("reg-name").value.trim(),
            email: document.getElementById("reg-email").value.trim(),
            password: document.getElementById("reg-password").value,
            city: document.getElementById("reg-city").value.trim(),
            neighborhood: document.getElementById("reg-neighborhood").value.trim(),
            backup_setup: document.getElementById("reg-backup").value,
          },
        });
        setSession(data.token, data.user);
        location.href = "index.html";
      } catch (err) {
        showMessage(message, err.message, "error");
        btn.disabled = false;
      }
    });
  }
})();
