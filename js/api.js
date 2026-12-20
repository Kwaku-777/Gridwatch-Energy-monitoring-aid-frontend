const API_BASE_URL = "https://gridwatch-energy-monitoring-aid.onrender.com";
const STATUS_LOW = "Low Voltage / Fluctuating";
const STORAGE_TOKEN = "gw_token";
const STORAGE_USER = "gw_user";

/* ---------- session (token + cached user) ---------- */
function getToken() {
  try { return localStorage.getItem(STORAGE_TOKEN); } catch (e) { return null; }
}
function getUser() {
  try { return JSON.parse(localStorage.getItem(STORAGE_USER) || "null"); } catch (e) { return null; }
}
function setSession(token, user) {
  try {
    localStorage.setItem(STORAGE_TOKEN, token);
    localStorage.setItem(STORAGE_USER, JSON.stringify(user));
  } catch (e) { /* storage blocked: user will simply have to log in again */ }
}
function updateStoredUser(user) {
  try { localStorage.setItem(STORAGE_USER, JSON.stringify(user)); } catch (e) { /* ignore */ }
}
function clearSession() {
  try {
    localStorage.removeItem(STORAGE_TOKEN);
    localStorage.removeItem(STORAGE_USER);
  } catch (e) { /* ignore */ }
}
function isLoggedIn() { return !!getToken() && !!getUser(); }
function isAdmin() { const u = getUser(); return !!u && u.role === "admin"; }

/** Redirect to the login page if there is no session. Returns true when logged in. */
function requireLogin() {
  if (isLoggedIn()) return true;
  const here = location.pathname.split("/").pop() || "index.html";
  location.replace("auth-login.html?next=" + encodeURIComponent(here));
  return false;
}

/* ---------- fetch wrapper ---------- */
async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = "Bearer " + token;

  let response;
  try {
    response = await fetch(API_BASE_URL + path, {
      method: options.method || "GET",
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch (networkError) {
    throw new Error("Cannot reach the server. Check your connection (the free Render server may take ~30s to wake up).");
  }

  let data = {};
  try { data = await response.json(); } catch (e) { /* non-JSON body */ }

  if (!response.ok) {
    // Expired / invalid token on a protected call: drop the stale session
    if (response.status === 401 && token) {
      clearSession();
    }
    const err = new Error(data.error || "Request failed (" + response.status + ").");
    err.status = response.status;
    throw err;
  }
  return data;
}

/* ---------- small UI helpers ---------- */
function escapeHtml(value) {
  return String(value === null || value === undefined ? "" : value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function showMessage(el, text, type) {
  if (!el) return;
  el.textContent = text;
  el.className = "alert " + (type || "success");
  el.setAttribute("role", "alert");
}
function clearMessage(el) {
  if (!el) return;
  el.textContent = "";
  el.className = "alert hidden";
}

function formatDateTime(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return d.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true });
}
function formatDate(iso) {
  const d = new Date(iso);
  return isNaN(d) ? "" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
function timeAgo(iso) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return mins + " min" + (mins === 1 ? "" : "s") + " ago";
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return hrs + " hour" + (hrs === 1 ? "" : "s") + " ago";
  const days = Math.round(hrs / 24);
  return days + " day" + (days === 1 ? "" : "s") + " ago";
}

function statusClass(status) {
  if (status === "Outage") return "status-outage";
  if (status === STATUS_LOW) return "status-fluctuating";
  return "status-on";
}
