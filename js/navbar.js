/* navbar.js — builds the nav bar from the current session (guest / user / admin). */
(function () {
  const ul = document.querySelector(".navbar-class ul");
  if (!ul) return;

  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  const user = getUser();
  const loggedIn = isLoggedIn();

  function link(href, label) {
    const current = page === href ? ' aria-current="page" class="active"' : "";
    return '<li><a href="' + href + '"' + current + ">" + label + "</a></li>";
  }

  let html =
    '<li><a href="index.html" class="Homepage-link">' +
    '<img src="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 36 36%27%3E%3Crect width=%2736%27 height=%2736%27 rx=%278%27 fill=%27%231d4ed8%27/%3E%3Cpath d=%27M20 6 10 20h7l-2 10 11-15h-7z%27 fill=%27%23fff%27/%3E%3Ccircle cx=%2728%27 cy=%278%27 r=%273%27 fill=%27%2393c5fd%27/%3E%3C/svg%3E" alt="GridWatch GH Logo">' +
    "<span>GridWatch GH</span></a></li>" +
    link("index.html", "Live Feed") +
    link("tips.html", "Safety &amp; Energy Tips") +
    link("report.html", "Report Outage");

  if (loggedIn) {
    html += link("profile.html", "Profile");
    if (user.role === "admin") html += link("admin.html", "Admin");
    html += '<li><a href="#" id="logout-link">Logout</a></li>';
  } else {
    html += link("auth-login.html", "Login");
  }
  ul.innerHTML = html;

  const logout = document.getElementById("logout-link");
  if (logout) {
    logout.addEventListener("click", function (e) {
      e.preventDefault();
      clearSession();
      location.href = "index.html";
    });
  }
})();
