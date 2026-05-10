const app = document.querySelector("#app");

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: "home" },
  { id: "trips", label: "My Trips", icon: "briefcase" },
  { id: "discover", label: "Discover", icon: "compass" },
  { id: "itinerary", label: "Itinerary", icon: "map" },
  { id: "budget", label: "Budget", icon: "pie-chart" },
  { id: "toolkit", label: "Travel Toolkit", icon: "clipboard-check" },
  { id: "community", label: "Community", icon: "users" },
  { id: "settings", label: "Settings", icon: "settings" },
  { id: "auth", label: "Sign In", icon: "log-in" },
];

const state = {
  data: null,
  page: localStorage.getItem("voyage-page") || "dashboard",
  toast: "",
  toastId: 0,
  toastType: "success",
  darkMode: localStorage.getItem("voyage-dark") === "true",
  modal: null,
  dropdown: null,
  searchOpen: false,
  toolkitTab: "packing",
  packingChecked: JSON.parse(localStorage.getItem("voyage-packing") || "{}"),
  expenses: JSON.parse(localStorage.getItem("voyage-expenses") || "[]"),
  userNotes: JSON.parse(localStorage.getItem("voyage-notes") || "[]"),
  communityPosts: JSON.parse(localStorage.getItem("voyage-posts") || "[]"),
  savedDests: JSON.parse(localStorage.getItem("voyage-saved") || "[]"),
  settings: JSON.parse(localStorage.getItem("voyage-settings") || "{}"),
};

const pageTitles = {
  dashboard: ["Create New Trip", "Let's start planning your next unforgettable adventure."],
  trips: ["My Trips", "Plan, manage and organize all your adventures in one place."],
  discover: ["Discover amazing places & things to do", "Search cities, activities and experiences around the world."],
  itinerary: ["Itinerary Builder", "Craft your perfect multi-city adventure."],
  budget: ["Budget Planner", "Track spending, compare categories and keep every trip within range."],
  toolkit: ["Travel Toolkit", "Stay organized with packing checklists and trip notes."],
  community: ["Community", "Share stories, get inspired, and connect with fellow travelers."],
  settings: ["Settings", "Personalize how Voyage plans and presents your journeys."],
};

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function icon(name, className = "") {
  return `<i data-lucide="${name}" class="${className}"></i>`;
}

function logo() {
  return `
    <button class="brand-lockup border-0 bg-transparent" type="button" data-page="dashboard" aria-label="Voyage home">
      <span class="logo-mark" aria-hidden="true"></span>
      <span>Voyage</span>
    </button>
  `;
}

function avatar(name, className = "avatar") {
  const initials = String(name)
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return `<span class="${className}" aria-hidden="true">${escapeHtml(initials)}</span>`;
}

function avatarStack(extra = 2) {
  return `
    <div class="flex items-center">
      ${avatar("Arjun Sharma", "mini-avatar")}
      ${avatar("Neha Verma", "mini-avatar")}
      ${avatar("Rohan Mehta", "mini-avatar")}
      <span class="mini-avatar bg-slate-100 text-slate-500">+${extra}</span>
    </div>
  `;
}

function renderIconButton(name, label, action = "") {
  const actionAttr = action ? `data-action="${action}"` : "";
  return `<button class="icon-button" type="button" ${actionAttr} aria-label="${escapeHtml(label)}">${icon(name)}</button>`;
}

function renderPageHeading(title, subtitle, actions = "") {
  return `
    <div class="page-heading">
      <div>
        <h1 class="page-title">${escapeHtml(title)}</h1>
        <p class="page-subtitle">${escapeHtml(subtitle)}</p>
      </div>
      ${actions ? `<div class="flex flex-wrap gap-3 justify-end">${actions}</div>` : ""}
    </div>
  `;
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function showToast(message) {
  state.toast = message;
  state.toastId += 1;
  const current = state.toastId;
  render();
  window.setTimeout(() => {
    if (state.toastId === current) {
      state.toast = "";
      render();
    }
  }, 3200);
}

// ===== DARK MODE =====
function applyDarkMode() {
  document.body.classList.toggle("dark", state.darkMode);
}

// ===== TOAST (standalone) =====
function showToastEl(message, type = "success") {
  state.toast = message; state.toastType = type; state.toastId++;
  const id = state.toastId;
  let el = document.getElementById("voyage-toast");
  if (!el) { el = document.createElement("div"); el.id = "voyage-toast"; document.body.appendChild(el); }
  const icons = { success: "check-circle", error: "alert-circle", warning: "alert-triangle" };
  el.className = `toast toast-${type}`;
  el.innerHTML = `<i data-lucide="${icons[type] || "check-circle"}"></i><span>${escapeHtml(message)}</span>`;
  refreshIcons();
  clearTimeout(el._timer);
  el._timer = setTimeout(() => { el.remove(); }, 3400);
}

// ===== MODAL =====
function openModal(type, data = {}) {
  state.modal = { type, data };
  let ov = document.getElementById("voyage-modal");
  if (!ov) { ov = document.createElement("div"); ov.id = "voyage-modal"; ov.className = "modal-overlay"; document.body.appendChild(ov); }
  ov.innerHTML = buildModal(type, data);
  refreshIcons();
  ov.addEventListener("click", e => { if (e.target === ov) closeModal(); }, { once: true });
}
function closeModal() {
  state.modal = null;
  const el = document.getElementById("voyage-modal");
  if (el) el.remove();
}
function buildModal(type, data) {
  const close = `<button class="icon-button" type="button" data-action="close-modal" aria-label="Close"><i data-lucide="x"></i></button>`;
  if (type === "add-expense") return `<div class="modal-panel"><div class="modal-head"><h2 class="card-title">Add Expense</h2>${close}</div><form id="modal-form" class="field-grid mt-4"><div class="field full"><label>Description</label><div class="input-shell"><i data-lucide="file-text"></i><input name="name" placeholder="e.g. Dinner at Le Consulat" required /></div></div><div class="field"><label>Amount (Rs)</label><div class="input-shell"><i data-lucide="indian-rupee"></i><input name="amount" type="number" min="0" placeholder="0" required /></div></div><div class="field"><label>Category</label><div class="select-shell"><i data-lucide="tag"></i><select name="category"><option>Food</option><option>Transport</option><option>Accommodation</option><option>Activities</option><option>Shopping</option><option>Other</option></select></div></div><div class="field"><label>Date</label><div class="input-shell"><i data-lucide="calendar"></i><input name="date" type="date" value="${new Date().toISOString().split("T")[0]}" /></div></div><div class="field"><label>Trip</label><div class="select-shell"><i data-lucide="briefcase"></i><select name="trip"><option>Europe Adventure</option><option>Himalayan Escape</option><option>Goa Getaway</option></select></div></div><div class="field full flex gap-3 justify-end"><button class="button" type="button" data-action="close-modal">Cancel</button><button class="button button-primary" type="submit">Add Expense</button></div></form></div>`;
  if (type === "add-note") return `<div class="modal-panel"><div class="modal-head"><h2 class="card-title">Add Trip Note</h2>${close}</div><form id="modal-form" class="field-grid mt-4"><div class="field full"><label>Title</label><div class="input-shell"><i data-lucide="file-text"></i><input name="title" placeholder="Note title..." required /></div></div><div class="field full"><label>Day Label</label><div class="input-shell"><i data-lucide="calendar"></i><input name="day" placeholder="e.g. Day 1, Stop, Tip" /></div></div><div class="field full"><label>Note</label><div class="textarea-shell"><i data-lucide="edit-3"></i><textarea name="body" placeholder="Write your note here..." required></textarea></div></div><div class="field full flex gap-3 justify-end"><button class="button" type="button" data-action="close-modal">Cancel</button><button class="button button-primary" type="submit">Save Note</button></div></form></div>`;
  if (type === "add-stop") return `<div class="modal-panel"><div class="modal-head"><h2 class="card-title">Add Itinerary Stop</h2>${close}</div><form id="modal-form" class="field-grid mt-4"><div class="field full"><label>City / Destination</label><div class="input-shell"><i data-lucide="map-pin"></i><input name="city" placeholder="e.g. Santorini, Greece" required /></div></div><div class="field"><label>Arrival Date</label><div class="input-shell"><i data-lucide="calendar"></i><input name="date" type="date" /></div></div><div class="field"><label>Nights</label><div class="input-shell"><i data-lucide="moon"></i><input name="nights" type="number" min="1" value="2" /></div></div><div class="field full"><label>Notes</label><div class="textarea-shell"><textarea name="notes" placeholder="What do you plan to do here?"></textarea></div></div><div class="field full flex gap-3 justify-end"><button class="button" type="button" data-action="close-modal">Cancel</button><button class="button button-primary" type="submit">Add Stop</button></div></form></div>`;
  if (type === "expenses-list") {
    const total = state.expenses.reduce((s, e) => s + (+e.amount || 0), 0);
    const rows = state.expenses.length ? state.expenses.map((e, i) => `<div class="expense-row"><span class="action-icon !w-9 !h-9"><i data-lucide="receipt"></i></span><div><strong class="block">${escapeHtml(e.name)}</strong><span class="muted small">${escapeHtml(e.category)} · ${escapeHtml(e.date||"")}</span></div><strong class="ml-auto">Rs ${(+e.amount).toLocaleString()}</strong><button class="icon-button !w-8 !h-8" type="button" data-action="delete-expense" data-index="${i}" aria-label="Delete"><i data-lucide="trash-2"></i></button></div>`).join("") : `<p class="muted text-center py-8">No expenses yet. Click "Add Expense" to start.</p>`;
    return `<div class="modal-panel modal-wide"><div class="modal-head"><h2 class="card-title">All Expenses</h2>${close}</div><div class="expense-list mt-4">${rows}</div>${state.expenses.length ? `<div class="flex justify-between font-black pt-4 border-t border-slate-100 mt-4"><span>Total</span><span>Rs ${total.toLocaleString()}</span></div>` : ""}</div>`;
  }
  return "";
}

// ===== DROPDOWN =====
function toggleDropdown(name) {
  state.dropdown = state.dropdown === name ? null : name;
  renderDropdown();
}
function closeDropdown() { state.dropdown = null; const el = document.getElementById("voyage-dropdown"); if (el) el.remove(); }
function renderDropdown() {
  let el = document.getElementById("voyage-dropdown");
  if (!state.dropdown) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "voyage-dropdown"; document.body.appendChild(el); }
  el.className = "dropdown-panel";
  if (state.dropdown === "notifications") {
    const bell = document.querySelector(".notification");
    const r = bell?.getBoundingClientRect();
    el.style.cssText = `right:20px;top:${r ? r.bottom + 8 : 70}px`;
    el.innerHTML = `<div class="dropdown-head"><strong>Notifications</strong><button class="border-0 bg-transparent text-[var(--teal)] small font-black" type="button" data-action="close-dropdown">Mark read</button></div><div class="notif-list">${[["plane","Europe Adventure departs in 15 days!","2h ago",true],["check-circle","Himalayan Escape is 40% planned","5h ago",true],["users","Neha liked your Tokyo post","1d ago",false],["wallet","Budget alert: Activities at 78%","2d ago",false]].map(([ic,t,tm,u])=>`<div class="notif-item ${u?"unread":""}"><span class="notif-icon"><i data-lucide="${ic}"></i></span><div><p class="notif-title">${t}</p><span class="muted small">${tm}</span></div></div>`).join("")}</div><button class="button w-full mt-3" type="button" data-action="close-dropdown">View all</button>`;
  } else if (state.dropdown === "profile") {
    const chip = document.querySelector(".profile-chip");
    const r = chip?.getBoundingClientRect();
    el.style.cssText = `right:20px;top:${r ? r.bottom + 8 : 70}px`;
    const name = state.settings.name || state.data?.user?.name || "Arjun";
    el.innerHTML = `<div class="flex items-center gap-3 pb-3 mb-2 border-b border-[var(--line)]"><span class="avatar" style="font-size:14px">${name.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2)}</span><div><strong class="block">${escapeHtml(name)}</strong><span class="muted small">${escapeHtml(state.data?.user?.role||"Explorer")}</span></div></div><button class="profile-menu-item" type="button" data-page="settings" data-action="close-dropdown-nav"><i data-lucide="user"></i> My Profile</button><button class="profile-menu-item" type="button" data-page="trips" data-action="close-dropdown-nav"><i data-lucide="briefcase"></i> My Trips</button><button class="profile-menu-item" type="button" data-action="toggle-dark"><i data-lucide="${state.darkMode?"sun":"moon"}"></i> ${state.darkMode?"Light Mode":"Dark Mode"}</button><hr style="border-color:var(--line);margin:8px 0"><button class="profile-menu-item danger" type="button" data-page="auth"><i data-lucide="log-out"></i> Sign Out</button>`;
  }
  refreshIcons();
}

// ===== SEARCH =====
function openSearch() {
  state.searchOpen = true;
  let ov = document.getElementById("voyage-search");
  if (!ov) { ov = document.createElement("div"); ov.id = "voyage-search"; ov.className = "search-overlay"; document.body.appendChild(ov); }
  renderSearch(ov, "");
  const inp = ov.querySelector(".search-input-bar input");
  if (inp) { inp.focus(); inp.addEventListener("input", e => renderSearch(ov, e.target.value)); }
  ov.addEventListener("click", e => { if (e.target === ov) closeSearch(); });
}
function closeSearch() {
  state.searchOpen = false;
  const el = document.getElementById("voyage-search");
  if (el) el.remove();
}
function renderSearch(ov, q) {
  if (!state.data) return;
  const query = q.toLowerCase().trim();
  const dests = state.data.destinations.filter(d => !query || d.name.toLowerCase().includes(query) || d.country.toLowerCase().includes(query));
  const acts = state.data.activities.filter(a => !query || a.name.toLowerCase().includes(query));
  const results = [...dests.map(d => ({ img: d.image, title: d.name, sub: d.country, type: "Destination" })), ...acts.map(a => ({ img: a.image, title: a.name, sub: `${a.time} · Rs ${a.price}`, type: "Activity" }))];
  const items = results.slice(0, 8).map(r => `<div class="search-result-item"><img class="search-result-thumb" src="${r.img}" alt="${escapeHtml(r.title)}" /><div><strong class="block">${escapeHtml(r.title)}</strong><span class="muted small">${escapeHtml(r.sub)}</span></div><span class="tag ml-auto">${r.type}</span></div>`).join("");
  ov.innerHTML = `<div class="search-results-box"><div class="search-input-bar"><i data-lucide="search" style="color:var(--teal);width:18px;height:18px"></i><input value="${escapeHtml(q)}" placeholder="Search destinations, activities, trips..." /><button class="border-0 bg-transparent muted" type="button" data-action="close-search"><i data-lucide="x"></i></button></div>${items || `<div class="search-empty"><i data-lucide="compass"></i><p>${query ? "No results for \""+escapeHtml(q)+"\"" : "Start typing to search..."}</p></div>`}</div>`;
  refreshIcons();
  const inp = ov.querySelector(".search-input-bar input");
  if (inp) { inp.focus(); inp.selectionStart = inp.selectionEnd = inp.value.length; inp.addEventListener("input", e => renderSearch(ov, e.target.value)); }
  ov.addEventListener("click", e => { if (e.target === ov) closeSearch(); });
}

async function boot() {
  try {
    const response = await fetch("/api/data");
    if (!response.ok) throw new Error("Could not load Voyage data");
    state.data = await response.json();
    applyDarkMode();
    render();
  } catch (error) {
    app.innerHTML = `
      <main class="loading-screen">
        ${logo()}
        <p>Voyage could not load its travel data. Start the Python server and refresh this page.</p>
      </main>
    `;
    console.error(error);
  }
}

function render() {
  if (!state.data) return;
  applyDarkMode();
  if (state.page === "auth") {
    app.innerHTML = renderAuthPage();
  } else {
    app.innerHTML = renderShell();
  }
  refreshIcons();
  // Wire search bar
  const gs = document.getElementById("global-search");
  if (gs) gs.addEventListener("focus", () => openSearch());
  // Close dropdown on outside click
  document.addEventListener("click", e => {
    if (state.dropdown && !e.target.closest("[data-action='toggle-notifications']") && !e.target.closest("[data-action='toggle-profile']") && !e.target.closest("#voyage-dropdown")) closeDropdown();
  }, { once: true });
}

function renderShell() {
  return `
    <div class="app-shell">
      <aside class="sidebar">
        ${logo()}
        <nav class="nav-list" aria-label="Primary navigation">
          ${navItems
            .map(
              (item) => `
                <button class="nav-button ${state.page === item.id ? "active" : ""}" type="button" data-page="${item.id}">
                  ${icon(item.icon)}
                  <span>${escapeHtml(item.label)}</span>
                </button>
              `
            )
            .join("")}
        </nav>
        <section class="sidebar-card">
          <div class="sidebar-illustration"><span></span></div>
          <h3>Share your trips</h3>
          <p>Inspire others and get travel tips from the community.</p>
          <button class="button button-soft w-full" type="button" data-page="community">Explore Community</button>
        </section>
      </aside>

      <main class="main-panel">
        <header class="topbar">
          <label class="search-shell">
            ${icon("search", "text-[var(--teal)]")}
            <input id="global-search" type="search" placeholder="Search destinations, activities, or trips..." />
          </label>
          <div class="top-actions">
            <button class="icon-button notification" type="button" data-action="toggle-notifications" aria-label="Notifications">${icon("bell")}</button>
            <button class="button button-soft" type="button" data-page="dashboard">${icon("plus")} New Trip</button>
            <button class="profile-chip border-0 bg-transparent text-left" type="button" data-action="toggle-profile">
              ${avatar(state.settings.name || state.data.user.name)}
              <span class="profile-copy">
                <strong>${escapeHtml(state.settings.name || state.data.user.name)}</strong>
                <span>${escapeHtml(state.data.user.role)}</span>
              </span>
              ${icon("chevron-down")}
            </button>
          </div>
        </header>
        <section class="content-area">
          ${renderActivePage()}
        </section>
      </main>
    </div>
  `;
}

function renderActivePage() {
  switch (state.page) {
    case "trips":
      return renderTripsPage();
    case "discover":
      return renderDiscoverPage();
    case "itinerary":
      return renderItineraryPage();
    case "budget":
      return renderBudgetPage();
    case "toolkit":
      return renderToolkitPage();
    case "community":
      return renderCommunityPage();
    case "settings":
      return renderSettingsPage();
    default:
      return renderDashboardPage();
  }
}

function renderDashboardPage() {
  const suggestions = state.data.destinations.filter((destination) =>
    ["Paris", "Rome", "Santorini", "Interlaken"].includes(destination.name)
  );
  const [title, subtitle] = pageTitles.dashboard;

  return `
    ${renderPageHeading(
      title,
      subtitle,
      `<button class="button" type="button" data-page="trips">${icon("arrow-left")} Back to Trips</button>`
    )}

    <div class="stepper" aria-label="Trip creation progress">
      ${[
        ["1", "Basics", "Trip details & overview"],
        ["2", "Stops", "Add destinations"],
        ["3", "Activities", "Plan experiences"],
        ["4", "Budget", "Set your budget"],
      ]
        .map(
          ([number, label, helper], index) => `
            <div class="step ${index === 0 ? "active" : ""}">
              <span class="step-number">${number}</span>
              <span>
                <strong class="block">${label}</strong>
                <span class="muted small">${helper}</span>
              </span>
            </div>
          `
        )
        .join("")}
    </div>

    <div class="grid-2">
      <section class="card">
        <h2 class="card-title">Trip Basics</h2>
        <form id="trip-form" class="field-grid mt-5">
          <div class="field full">
            <label for="tripName">Trip Name</label>
            <div class="input-shell">
              <input id="tripName" name="tripName" value="European Summer Escape" maxlength="60" oninput="document.getElementById('tripNameCount').textContent=(this.value.length+' / 60')" />
              <span id="tripNameCount" class="muted small">22 / 60</span>
            </div>
          </div>
          <div class="field">
            <label for="startDate">Start Date</label>
            <div class="input-shell">${icon("calendar")}<input id="startDate" name="startDate" value="May 25, 2025" /></div>
          </div>
          <div class="field">
            <label for="endDate">End Date</label>
            <div class="input-shell">${icon("calendar")}<input id="endDate" name="endDate" value="June 05, 2025" /></div>
          </div>
          <div class="field full">
            <label for="travelers">Travelers</label>
            <div class="select-shell">${icon("users")}<select id="travelers" name="travelers"><option>2 Adults</option><option>Family of 4</option><option>Solo</option></select></div>
            <span class="muted small">You can invite more travelers later</span>
          </div>
          <div class="field full">
            <label for="destinations">Destinations <span class="muted">(Optional)</span></label>
            <div class="input-shell">${icon("map-pin")}<input id="destinations" name="destinations" placeholder="Select or search destinations" /></div>
            <span class="muted small">You can add or change destinations in the next step</span>
          </div>
          <div class="field">
            <label for="budget">Budget Preference</label>
            <div class="select-shell">${icon("wallet")}<select id="budget" name="budget"><option>Rs 1,00,000 - Rs 1,50,000</option><option>Rs 1,50,000 - Rs 2,50,000</option></select></div>
          </div>
          <div class="field">
            <label for="tripType">Trip Type</label>
            <div class="select-shell">${icon("globe-2")}<select id="tripType" name="tripType"><option>Leisure</option><option>Adventure</option><option>Family</option><option>Workation</option></select></div>
          </div>
          <div class="field full">
            <label for="description">Trip Description <span class="muted">(Optional)</span></label>
            <div class="textarea-shell">
              <textarea id="description" name="description" maxlength="500" oninput="document.getElementById('descCount').textContent=(this.value.length+' / 500')">Exploring iconic cities, scenic landscapes, and local cultures across Europe.</textarea>
              <span id="descCount" class="muted small self-end">72 / 500</span>
            </div>
          </div>
          <div class="field full">
            <label>Cover Photo <span class="muted">(Optional)</span></label>
            <div class="border border-dashed border-slate-300 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 bg-slate-50">
              <div class="flex items-center gap-3">
                <span class="action-icon !w-11 !h-11">${icon("cloud-upload")}</span>
                <span><strong class="block">Upload a cover photo</strong><span class="muted small">JPG, PNG up to 10MB</span></span>
              </div>
              <button class="button" type="button" data-action="choose-file">${icon("image")} Choose File</button>
            </div>
          </div>
          <div class="field full">
            <div class="flex flex-wrap items-center gap-4">
              <button class="button button-primary" type="button" data-action="save-trip">Save & Continue ${icon("arrow-right")}</button>
              <span class="muted small">You can always edit these details later</span>
            </div>
          </div>
        </form>
      </section>

      <aside class="card">
        <h2 class="card-title">Suggested Destinations</h2>
        <p class="muted mt-0">Inspire your trip with these popular places.</p>
        <div class="destination-list mt-4">
          ${suggestions.map(renderSuggestionCard).join("")}
        </div>
        <button class="button w-full mt-4" type="button" data-page="discover">Explore More Destinations ${icon("arrow-right")}</button>
      </aside>
    </div>

    <div class="tip-bar">
      <div class="flex items-center gap-3">
        <span class="action-icon !w-11 !h-11 !bg-emerald-50 !text-emerald-600">${icon("lightbulb")}</span>
        <p class="m-0"><strong>Tip:</strong> Add more stops, activities, and budget details in the next steps.</p>
      </div>
      <button class="button button-soft" type="button" data-page="itinerary">${icon("map")} Build Itinerary</button>
    </div>
  `;
}

function renderSuggestionCard(destination) {
  return `
    <article class="suggestion-card">
      <div class="thumb"><img src="${destination.image}" alt="${escapeHtml(destination.name)}" /></div>
      <div>
        <div class="flex items-start justify-between gap-3">
          <span>
            <h3 class="m-0 text-lg font-black">${escapeHtml(destination.name)}</h3>
            <p class="m-0 muted">${escapeHtml(destination.country)}</p>
          </span>
          <button class="button !min-h-9 !px-3" type="button" data-action="add-destination" data-name="${escapeHtml(destination.name)}">${icon("plus")} Add</button>
        </div>
        <p class="my-2 muted">${escapeHtml(destination.description)}</p>
        <span class="rating">Popular - 4.8 ${icon("star", "inline")}</span>
      </div>
    </article>
  `;
}

function renderTripsPage() {
  const [title, subtitle] = pageTitles.trips;
  const trips = state.data.trips;
  return `
    ${renderPageHeading(title, subtitle)}
    <div class="grid-4">
      ${state.data.stats.map(renderStatCard).join("")}
    </div>

    <div class="toolbar">
      <label class="search-shell">
        ${icon("search")}
        <input type="search" placeholder="Search trips by name or destination..." />
      </label>
      <div class="flex items-center gap-3">
        <span class="muted font-bold">Sort by:</span>
        <button class="button" type="button" data-action="sort-by">Departure Date ${icon("chevron-down")}</button>
        <span class="segment">
          <button class="active" type="button" data-action="view-toggle" aria-label="Grid view">${icon("layout-grid")}</button>
          <button type="button" data-action="view-toggle" aria-label="List view">${icon("list")}</button>
        </span>
      </div>
    </div>

    <div class="section-heading"><h2>Ongoing Trips</h2><span class="count-pill">${trips.ongoing.length}</span></div>
    ${trips.ongoing.map(renderTripRow).join("")}

    <div class="section-heading"><h2>Upcoming Trips</h2><span class="count-pill">${trips.upcoming.length}</span></div>
    <div class="upcoming-grid">
      ${trips.upcoming.map(renderCompactTrip).join("")}
    </div>

    <div class="section-heading justify-between">
      <div class="flex items-center gap-3"><h2>Completed Trips</h2><span class="count-pill">${trips.completed.length}</span></div>
      <button class="button button-soft" type="button">View all</button>
    </div>
    <div class="completed-grid">
      ${trips.completed.map(renderCompletedTrip).join("")}
    </div>
  `;
}

function renderStatCard(stat) {
  return `
    <article class="card stat-card">
      <span class="stat-icon">${icon(stat.icon)}</span>
      <div>
        <strong class="small">${escapeHtml(stat.label)}</strong>
        <div class="stat-value">${escapeHtml(stat.value)}</div>
        <span class="muted small">${escapeHtml(stat.meta)}</span>
      </div>
    </article>
  `;
}

function renderTripRow(trip) {
  return `
    <article class="trip-row">
      <div class="trip-image"><img src="${trip.image}" alt="${escapeHtml(trip.title)}" /></div>
      <div>
        <div class="flex flex-wrap items-center gap-3">
          <h3 class="m-0 text-xl font-black">${escapeHtml(trip.title)}</h3>
          <span class="status">${escapeHtml(trip.status)}</span>
        </div>
        <p class="muted">${escapeHtml(trip.place)} - ${escapeHtml(trip.cities || "4 cities")}</p>
        <p class="muted">${escapeHtml(trip.dates)} - 1 day left</p>
        <div class="flex flex-wrap items-center gap-4 mt-4">
          <span>Progress</span>
          <span class="progress-line"><span style="width:${trip.progress}%"></span></span>
          <strong class="muted">${trip.progress}%</strong>
        </div>
        <div class="mt-4">${avatarStack(2)}</div>
      </div>
      <div class="trip-actions">
        <button class="button button-primary" type="button" data-page="itinerary">View</button>
        <button class="button" type="button" data-page="dashboard">Edit</button>
        <button class="button" type="button" data-action="share-trip">${icon("share-2")} Share</button>
      </div>
    </article>
  `;
}

function renderCompactTrip(trip) {
  return `
    <article class="compact-trip">
      <div class="trip-image"><img src="${trip.image}" alt="${escapeHtml(trip.title)}" /></div>
      <div class="py-1">
        <h3 class="m-0 text-lg font-black">${escapeHtml(trip.title)}</h3>
        <p class="muted">${escapeHtml(trip.place)}</p>
        <p class="muted">${escapeHtml(trip.dates)}</p>
        <div class="flex items-center gap-3 mt-4">
          <span class="small">Progress</span>
          <span class="progress-line"><span style="width:${trip.progress}%"></span></span>
          <strong class="muted small">${trip.progress}%</strong>
        </div>
        <div class="flex items-center justify-between mt-4 gap-3">
          ${avatarStack(1)}
          <button class="button button-primary" type="button" data-page="itinerary">View</button>
        </div>
      </div>
    </article>
  `;
}

function renderCompletedTrip(trip) {
  return `
    <article class="completed-card">
      <div class="trip-image"><img src="${trip.image}" alt="${escapeHtml(trip.title)}" /></div>
      <div class="py-1">
        <h3 class="m-0 font-black">${escapeHtml(trip.title)}</h3>
        <p class="muted">${escapeHtml(trip.place)}</p>
        <p class="muted">${escapeHtml(trip.dates)}</p>
        <p class="mt-3">Completed</p>
        <div class="flex items-center justify-between mt-3">
          ${avatarStack(1)}
          <button class="button button-soft !min-h-8 !px-3" type="button">View</button>
        </div>
      </div>
    </article>
  `;
}

function renderDiscoverPage() {
  const [title, subtitle] = pageTitles.discover;
  return `
    <section class="hero-search">
      <h1 class="page-title max-w-3xl">${title}</h1>
      <p class="page-subtitle">${subtitle}</p>
      <div class="search-card">
        <label class="hero-field">
          ${icon("map-pin", "text-[var(--teal)]")}
          <span class="grid gap-1 w-full">
            <span class="muted small font-bold">Where to?</span>
            <input class="border-0 outline-0 bg-transparent" placeholder="Search cities or regions" />
          </span>
        </label>
        <label class="hero-field">
          ${icon("star", "text-[var(--teal)]")}
          <span class="grid gap-1 w-full">
            <span class="muted small font-bold">What to do?</span>
            <input class="border-0 outline-0 bg-transparent" placeholder="Search activities or experiences" />
          </span>
        </label>
        <button class="button button-primary !rounded-none !min-h-[70px] !px-8" type="button" data-action="search-btn">${icon("search")} Search</button>
      </div>
    </section>

    <div class="filter-row">
      <div class="filter-group">
        ${["Region", "Budget", "Type", "Duration"].map((item) => `<button class="filter-chip" type="button" data-action="filter-chip">${icon(item === "Region" ? "building-2" : item === "Budget" ? "wallet" : item === "Type" ? "star" : "clock")} ${item}<span class="muted">Any</span>${icon("chevron-down")}</button>`).join("")}
        <button class="button button-soft" type="button" data-action="filter-chip">${icon("sliders-horizontal")} More Filters</button>
      </div>
      <button class="button" type="button" data-action="sort-by">Sort by Popularity ${icon("chevron-down")}</button>
    </div>

    <div class="grid-2">
      <section class="card">
        <div class="flex items-start justify-between gap-4 mb-4">
          <div><h2 class="card-title">Top Destinations</h2><p class="muted m-0">Explore popular places loved by travelers</p></div>
          <button class="button button-soft" type="button">View all</button>
        </div>
        <div class="destination-list">
          ${state.data.destinations.slice(0, 4).map(renderDestinationCard).join("")}
        </div>
      </section>

      <section class="grid gap-4">
        <div class="card">
          <div class="flex items-start justify-between gap-4 mb-4">
            <div><h2 class="card-title">Top Activities Near You</h2><p class="muted m-0">Curated experiences in and around your destination</p></div>
            <button class="button button-soft" type="button">View all</button>
          </div>
          <div class="activity-list">
            ${state.data.activities.map(renderActivityRow).join("")}
          </div>
        </div>

        <div class="grid-2">
          <div class="card">
            <h2 class="card-title">Trending Categories</h2>
            <div class="category-grid mt-5">
              ${[
                ["Food & Drinks", "utensils", "category-food"],
                ["Museums", "landmark", "category-wellness"],
                ["Hiking", "mountain", "category-food"],
                ["Cruises", "ship", ""],
                ["Culture", "theater", "category-culture"],
                ["Beaches", "palmtree", "category-wellness"],
              ]
                .map(([label, iconName, cls]) => `<button class="category-tile ${cls}" type="button" data-action="category-filter">${icon(iconName)}<span>${label}</span></button>`)
                .join("")}
            </div>
          </div>
          <div class="card map-card">
            <h2 class="card-title">Explore on Map</h2>
            <p class="muted">View popular places and activities</p>
            <img src="/static/assets/map.jpg" alt="Travel map with popular places" />
            <button class="button button-soft w-full mt-3" type="button" data-action="open-map">Open Map ${icon("map")}</button>
          </div>
        </div>
      </section>
    </div>
  `;
}

function renderDestinationCard(destination) {
  return `
    <article class="destination-card">
      <div class="destination-image">
        <img src="${destination.image}" alt="${escapeHtml(destination.name)}" />
        <button class="heart" type="button" data-action="heart" data-name="${escapeHtml(destination.name)}" aria-label="Save ${escapeHtml(destination.name)}">${icon("heart")}</button>
      </div>
      <div>
        <h3 class="m-0 text-xl font-black">${escapeHtml(destination.name)}</h3>
        <p class="m-0 muted">${escapeHtml(destination.country)}</p>
        <p class="muted my-2">${escapeHtml(destination.description)}</p>
        <div class="tag-row">
          ${destination.tags.map((tag, index) => `<span class="tag ${index === 0 ? "green" : ""}">${escapeHtml(tag)}</span>`).join("")}
        </div>
        <div class="flex items-center gap-10 small">
          <span><strong class="block">Popularity</strong><span class="rating">${destination.score}</span></span>
          <span><strong class="block">Cost Index</strong><span class="text-emerald-600 font-black">Rs Rs Rs</span></span>
        </div>
      </div>
      <div class="grid content-center gap-3 text-right">
        <span class="muted small">From</span>
        <strong class="text-lg">${escapeHtml(destination.price)} / day</strong>
        <button class="button button-primary" type="button" data-action="add-destination" data-name="${escapeHtml(destination.name)}">${icon("plus")} Add</button>
      </div>
    </article>
  `;
}

function renderActivityRow(activity) {
  return `
    <article class="activity-row">
      <div class="activity-image"><img src="${activity.image}" alt="${escapeHtml(activity.name)}" /></div>
      <div>
        <h3 class="m-0 font-black">${escapeHtml(activity.name)}</h3>
        <p class="muted small my-1">Taste local favorites and hidden gems</p>
        <div class="flex flex-wrap gap-4 small">
          <span>${icon("clock", "inline")} ${escapeHtml(activity.time)}</span>
          <span class="rating">${icon("star", "inline")} ${escapeHtml(activity.rating)} (${escapeHtml(activity.reviews)})</span>
        </div>
      </div>
      <div class="text-right">
        <span class="muted small">From</span>
        <strong class="block text-lg">${escapeHtml(activity.price)}</strong>
      </div>
    </article>
  `;
}

function renderItineraryPage() {
  const [title, subtitle] = pageTitles.itinerary;
  return `
    ${renderPageHeading(
      title,
      subtitle,
      `<button class="button" type="button" data-action="save-draft">${icon("save")} Save Draft</button><button class="button button-primary" type="button" data-action="save-itinerary">${icon("check")} Save Itinerary</button>`
    )}

    <div class="summary-strip">
      ${[
        ["Trip Duration", "May 25 - Jun 8, 2025", "15 Days", "calendar-days"],
        ["Destinations", "4 Cities", "3 Countries", "map-pin"],
        ["Estimated Budget", "Rs 2,00,000", "Rs 13,333 / day", "wallet"],
        ["Budget Used", "61%", "On track", "pie-chart"],
      ]
        .map(
          ([label, value, helper, iconName]) => `
          <div class="summary-item">
            <span class="action-icon">${icon(iconName)}</span>
            <span><span class="muted small">${label}</span><strong class="block text-lg">${value}</strong><span class="muted small">${helper}</span></span>
          </div>
        `
        )
        .join("")}
    </div>

    <div class="grid-2">
      <section class="card">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div><h2 class="card-title">Your Itinerary</h2><p class="muted m-0">Paris, Bali, Rome and New York across 12 days</p></div>
          <div class="flex gap-3">
            <button class="button" type="button" data-action="route-map">${icon("map")} Route Map</button>
            <button class="button button-primary" type="button" data-action="add-stop">${icon("plus")} Add Stop</button>
          </div>
        </div>
        <div class="itinerary-list">
          ${state.data.itinerary.map(renderItineraryDay).join("")}
          <button class="button w-full" type="button">${icon("plus")} Add Stop to continue your journey</button>
        </div>
      </section>

      <aside class="grid gap-4 content-start">
        ${renderBudgetInsights()}
        <section class="card">
          <h2 class="card-title">Trip Tools</h2>
          <div class="grid gap-4 mt-4">
            ${[
              ["Reorder Stops", "Move cities into the right flow", "shuffle", "reorder-stops"],
              ["Add Stop", "Add a new city to your trip", "plus-circle", "add-stop"],
              ["Duplicate Itinerary", "Create a reusable copy", "copy", "duplicate-itinerary"],
              ["Clear Itinerary", "Remove all stops", "trash-2", "clear-itinerary"],
            ]
              .map(([title, copy, iconName, act]) => `<button class="border-0 bg-transparent text-left flex gap-3 items-start" type="button" data-action="${act}"><span class="action-icon !w-10 !h-10">${icon(iconName)}</span><span><strong class="block">${title}</strong><span class="muted small">${copy}</span></span></button>`)
              .join("")}
          </div>
        </section>
        <section class="card">
          <h2 class="card-title">Need Inspiration?</h2>
          <div class="flex gap-4 items-center mt-4">
            <img class="rounded-xl w-24 h-24 object-cover" src="/static/assets/goa.jpg" alt="Beach itinerary inspiration" />
            <div>
              <p class="muted">Explore curated itineraries from fellow travelers.</p>
              <button class="button button-soft" type="button" data-page="community">Explore Trips</button>
            </div>
          </div>
        </section>
      </aside>
    </div>
  `;
}

function renderItineraryDay(day) {
  return `
    <div class="timeline-grid">
      <div class="day-marker">
        <span class="small font-black">DAY</span>
        <strong>${day.day}</strong>
        <span>${day.date}</span>
      </div>
      <article class="card itinerary-card">
        <div class="itinerary-head">
          <div class="trip-image"><img src="${day.image}" alt="${escapeHtml(day.title)}" /></div>
          <div>
            <h3 class="m-0 text-xl font-black">${escapeHtml(day.title)}</h3>
            <p class="muted m-0">${icon("map-pin", "inline")} ${escapeHtml(day.city)}</p>
          </div>
          <button class="icon-button" type="button" data-action="day-options" aria-label="More options">${icon("more-horizontal")}</button>
        </div>
        <div class="mt-2">
          ${day.items
            .map(
              (item) => `
              <div class="event-row">
                <span class="muted"><span class="event-icon">${icon(item.icon)}</span>${escapeHtml(item.time)}</span>
                <strong>${escapeHtml(item.name)}</strong>
                <span class="text-right"><strong class="block">${escapeHtml(item.cost)}</strong><span class="muted small">${escapeHtml(item.type)}</span></span>
              </div>
            `
            )
            .join("")}
        </div>
        <div class="flex justify-between pt-4 font-black">
          <span>Day Total</span>
          <span>${escapeHtml(day.total)}</span>
        </div>
      </article>
    </div>
  `;
}

function renderBudgetInsights() {
  const categories = [
    ["Accommodation", "Rs 48,000", "40%", "#2563eb", "building-2"],
    ["Transport", "Rs 32,000", "26%", "#11b5c8", "bus"],
    ["Activities", "Rs 22,000", "18%", "#f59e0b", "ticket"],
    ["Food", "Rs 15,000", "12%", "#ff5a63", "utensils"],
    ["Shopping", "Rs 5,000", "4%", "#7c3aed", "shopping-bag"],
  ];

  return `
    <section class="card">
      <div class="flex items-start justify-between gap-5">
        <div>
          <h2 class="card-title">Budget Insights</h2>
          <p class="muted mb-1">Total Budget</p>
          <strong class="text-2xl">Rs 2,00,000</strong>
          <div class="grid gap-2 mt-4 small">
            <span><b class="text-red-500">●</b> Spent Rs 1,22,000</span>
            <span><b class="text-cyan-600">●</b> Remaining Rs 78,000</span>
          </div>
        </div>
        <div class="donut"><span>61%<br /><small>Used</small></span></div>
      </div>
      <div class="rounded-xl bg-emerald-50 text-emerald-700 p-3 mt-5 font-bold small">${icon("badge-check", "inline")} You are doing great: 18% under budget.</div>
      <div class="grid gap-4 mt-5">
        ${categories
          .map(
            ([label, amount, percent, color, iconName]) => `
              <div class="budget-row">
                <span class="action-icon !w-9 !h-9" style="color:${color}; background:${color}18">${icon(iconName)}</span>
                <span>
                  <strong class="small block">${label}</strong>
                  <span class="budget-bar"><span style="width:${percent}; background:${color}"></span></span>
                </span>
                <span class="text-right small"><strong class="block">${amount}</strong>${percent}</span>
              </div>
            `
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderBudgetPage() {
  const [title, subtitle] = pageTitles.budget;
  return `
    ${renderPageHeading(
      title,
      subtitle,
      `<button class="button" type="button" data-action="export-budget">${icon("download")} Export</button><button class="button button-primary" type="button" data-action="add-expense">${icon("plus")} Add Expense</button>`
    )}
    <div class="grid-4">
      ${[
        ["Total Budget", "Rs 2,00,000", "For Europe Adventure", "wallet"],
        ["Spent", "Rs 1,22,000", "61% of total", "credit-card"],
        ["Remaining", "Rs 78,000", "18% below plan", "piggy-bank"],
        ["Daily Average", "Rs 10,166", "Across 12 days", "calendar-clock"],
      ]
        .map(([label, value, helper, iconName]) => renderStatCard({ label, value, meta: helper, icon: iconName }))
        .join("")}
    </div>

    <div class="grid-2 mt-5">
      ${renderBudgetInsights()}
      <section class="card">
        <h2 class="card-title">Smart Allocation</h2>
        <p class="muted">Voyage keeps a live view of where your money is going.</p>
        <div class="grid gap-4 mt-5">
          ${[
            ["Flights to Rome are trending lower this week.", "Save Rs 8,500", "plane"],
            ["Paris museum passes can bundle 4 activities.", "Save Rs 3,200", "landmark"],
            ["Your food budget is healthy for the selected neighborhoods.", "On track", "utensils"],
          ]
            .map(([copy, value, iconName]) => `<div class="soft-panel flex items-center justify-between gap-4"><span class="flex items-center gap-3"><span class="action-icon !w-10 !h-10">${icon(iconName)}</span><span>${copy}</span></span><strong>${value}</strong></div>`)
            .join("")}
        </div>
      </section>
    </div>
  `;
}

function renderToolkitPage() {
  const [title, subtitle] = pageTitles.toolkit;
  return `
    <section class="toolkit-hero">
      <div>
        <h1 class="page-title">${title}</h1>
        <p class="page-subtitle">${subtitle}</p>
      </div>
    </section>
    <div class="tabs mt-5">
      <button class="tab active" type="button" data-action="toolkit-tab" data-tab="packing">${icon("briefcase")} Packing Checklist</button>
      <button class="tab" type="button" data-action="toolkit-tab" data-tab="notes">${icon("file-text")} Trip Notes</button>
    </div>
    <div class="grid-2">
      <section class="card">
        <div class="grid-2 mb-4">
          <label class="field">
            <span>Trip</span>
            <span class="select-shell">${icon("plane")}<select><option>Europe Adventure</option><option>Himalayan Escape</option></select></span>
          </label>
          <div>
            <div class="flex justify-between"><strong>Overall Progress</strong><strong>68%</strong></div>
            <div class="progress-line mt-3 !w-full"><span style="width:68%"></span></div>
            <p class="muted small">34 / 50 items packed</p>
          </div>
        </div>
        <div class="flex flex-wrap gap-3 mb-4">
          <button class="button" type="button" data-action="reset-checklist">${icon("rotate-ccw")} Reset Checklist</button>
          <button class="button button-soft" type="button" data-action="share-list">${icon("share-2")} Share List</button>
        </div>
        <div class="packing-list">
          ${state.data.packing.map(renderPackingGroup).join("")}
        </div>
      </section>
      <section class="card">
        <div class="flex items-center justify-between gap-4 mb-4">
          <h2 class="card-title">Trip Notes</h2>
          <button class="button button-primary" type="button" data-action="add-note">${icon("plus")} Add Note</button>
        </div>
        <div class="note-list">
          ${state.data.notes.map(renderNoteCard).join("")}
        </div>
      </section>
    </div>
  `;
}

function renderPackingGroup(group) {
  return `
    <section class="packing-group">
      <div class="packing-group-head">
        <span class="flex items-center gap-3">${icon(group.icon, "text-[var(--teal)]")} ${escapeHtml(group.group)}</span>
        <span>${group.packed} / ${group.total} ${icon("chevron-up", "inline")}</span>
      </div>
      ${group.items.map((item) => {
        const key = `${group.group}::${item}`;
        const checked = !!state.packingChecked[key];
        return `
          <div class="check-row">
            <span class="fake-check ${checked ? "checked" : ""}" data-action="toggle-check" data-key="${escapeHtml(key)}">${checked ? icon("check") : ""}</span>
            <strong class="${checked ? "line-through opacity-50" : ""}">${escapeHtml(item)}</strong>
            <button class="border-0 bg-transparent muted" type="button" aria-label="Reorder ${escapeHtml(item)}">${icon("grip-vertical")}</button>
          </div>`;
      }).join("")}
      <button class="button button-soft !border-0 !shadow-none ml-12 mb-3" type="button" data-action="add-packing-item">${icon("plus")} Add Item</button>
    </section>
  `;
}

function renderNoteCard(note) {
  return `
    <article class="note-card">
      <div class="note-image"><img src="${note.image}" alt="${escapeHtml(note.title)}" /></div>
      <div>
        <span class="status ${note.day === "Stop" ? "blue" : ""}">${escapeHtml(note.day)}</span>
        <h3 class="mb-1 mt-3 font-black text-lg">${escapeHtml(note.title)}</h3>
        <p class="muted my-1">${escapeHtml(note.body)}</p>
        <p class="muted small">${escapeHtml(note.date)}</p>
      </div>
      <div class="flex gap-2">
        ${renderIconButton("pencil", "Edit note", "edit-note")}
        ${renderIconButton("trash-2", "Delete note", "delete-note")}
      </div>
    </article>
  `;
}

function renderCommunityPage() {
  const [title, subtitle] = pageTitles.community;
  return `
    ${renderPageHeading(title, subtitle)}
    <div class="feed-layout">
      <section>
        <div class="pill-row">
          ${["All", "Adventure", "Food", "Culture", "Weekend", "Solo Travel"].map((label, index) => `<button class="pill ${index === 0 ? "active" : ""}" type="button" data-action="community-filter">${icon(index === 0 ? "users" : "sparkles")} ${label}</button>`).join("")}
        </div>
        <div class="card composer">
          ${avatar(state.data.user.name)}
          <label class="input-shell"><input placeholder="Share your travel story, tips or itinerary..." /></label>
          <button class="button button-primary" type="button" data-action="post-community">Post</button>
          <div class="composer-actions">
            <div class="flex flex-wrap gap-4">
              <button class="border-0 bg-transparent muted font-bold" type="button">${icon("image", "inline")} Photo</button>
              <button class="border-0 bg-transparent muted font-bold" type="button">${icon("calendar", "inline")} Itinerary</button>
              <button class="border-0 bg-transparent muted font-bold" type="button">${icon("map-pin", "inline")} Location</button>
              <button class="border-0 bg-transparent muted font-bold" type="button">${icon("bar-chart-3", "inline")} Poll</button>
            </div>
          </div>
        </div>
        <div class="feed-list">
          ${state.data.community.map(renderCommunityPost).join("")}
        </div>
      </section>
      <aside class="grid gap-4 content-start">
        <section class="card profile-card">
          <div class="profile-cover"></div>
          ${avatar(state.data.user.name)}
          <h2 class="card-title">${escapeHtml(state.data.user.name)}</h2>
          <p class="muted">${escapeHtml(state.data.user.role)} <span class="status">Level ${state.data.user.level}</span></p>
          <p class="muted px-6">Travel enthusiast, photographer, and always chasing sunsets.</p>
          <p class="muted small">${icon("map-pin", "inline")} ${escapeHtml(state.data.user.city)} &nbsp; ${icon("calendar", "inline")} Joined ${escapeHtml(state.data.user.joined)}</p>
          <div class="profile-stats">
            <div><strong class="block">8</strong><span class="muted small">Trips</span></div>
            <div><strong class="block">1.2K</strong><span class="muted small">Followers</span></div>
            <div><strong class="block">320</strong><span class="muted small">Following</span></div>
          </div>
          <button class="button w-[calc(100%-40px)]" type="button" data-page="settings">Edit Profile</button>
        </section>
        <section class="card">
          <h2 class="card-title">Traveler Stats</h2>
          <div class="grid-4 !grid-cols-4 text-center mt-4">
            ${[
              ["Countries", "24", "compass"],
              ["Cities", "68", "route"],
              ["Flights", "16", "plane"],
              ["Days", "152", "calendar"],
            ]
              .map(([label, value, iconName]) => `<div>${icon(iconName, "text-2xl text-[var(--teal)]")}<strong class="block">${value}</strong><span class="muted small">${label}</span></div>`)
              .join("")}
          </div>
        </section>
        <section class="card">
          <div class="flex justify-between gap-3"><h2 class="card-title">Saved Destinations</h2><button class="border-0 bg-transparent text-[var(--teal)] font-black" type="button">View all</button></div>
          <div class="saved-strip mt-4">
            <img src="/static/assets/interlaken.jpg" alt="Iceland inspired destination" />
            <img src="/static/assets/himalaya.jpg" alt="Switzerland mountains" />
            <img src="/static/assets/santorini-card.jpg" alt="Morocco inspired destination" />
          </div>
        </section>
      </aside>
    </div>
  `;
}

function renderCommunityPost(post) {
  return `
    <article class="community-post">
      <div>
        <div class="flex items-center gap-3 mb-3">
          ${avatar(post.name, "mini-avatar !m-0")}
          <span><strong class="block">${escapeHtml(post.name)}</strong><span class="muted small">${escapeHtml(post.meta)} - 2h ago</span></span>
        </div>
        <h3 class="text-xl font-black mb-2">${escapeHtml(post.title)}</h3>
        <p class="muted">${escapeHtml(post.body)}</p>
        <div class="tag-row">${post.tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>
        <div class="post-actions">
          <span class="font-bold text-red-500">${icon("heart", "inline")} ${post.likes}</span>
          <span class="font-bold muted">${icon("message-circle", "inline")} ${post.comments}</span>
          ${avatarStack(4)}
          <button class="button button-soft ml-auto" type="button" data-action="copy-trip">${icon("copy")} Copy Trip</button>
          <button class="button" type="button" data-action="save-post">${icon("bookmark")} Save</button>
        </div>
      </div>
      <div class="community-image"><img src="${post.image}" alt="${escapeHtml(post.title)}" /></div>
    </article>
  `;
}

function renderSettingsPage() {
  const [title, subtitle] = pageTitles.settings;
  const s = state.settings;
  const name = s.name || state.data.user.name;
  const email = s.email || "arjun@voyage.demo";
  const city = s.city || state.data.user.city;
  const style = s.travelStyle || "Explorer";
  return `
    ${renderPageHeading(title, subtitle)}
    <div class="grid-2">
      <section class="card">
        <h2 class="card-title">Profile</h2>
        <div class="flex items-center gap-4 mt-4 mb-5">
          ${avatar(name)}
          <div>
            <strong class="text-lg">${escapeHtml(name)}</strong>
            <p class="muted m-0">${escapeHtml(city)}</p>
          </div>
        </div>
        <form id="settings-form" class="field-grid">
          <label class="field"><span>Full Name</span><span class="input-shell">${icon("user")}<input id="set-name" name="name" value="${escapeHtml(name)}" /></span></label>
          <label class="field"><span>Email</span><span class="input-shell">${icon("mail")}<input id="set-email" name="email" type="email" value="${escapeHtml(email)}" /></span></label>
          <label class="field"><span>Home City</span><span class="input-shell">${icon("map-pin")}<input id="set-city" name="city" value="${escapeHtml(city)}" /></span></label>
          <label class="field"><span>Travel Style</span><span class="select-shell">${icon("sparkles")}<select id="set-style" name="travelStyle"><option ${style==="Explorer"?"selected":""}>Explorer</option><option ${style==="Luxury"?"selected":""}>Luxury</option><option ${style==="Backpacker"?"selected":""}>Backpacker</option><option ${style==="Family"?"selected":""}>Family</option></select></span></label>
          <div class="field full">
            <button class="button button-primary" type="submit">${icon("save")} Save Changes</button>
          </div>
        </form>
      </section>
      <div class="grid gap-4">
        <section class="card">
          <h2 class="card-title">Appearance</h2>
          <label class="soft-panel flex items-center justify-between gap-4 mt-4">
            <span class="flex items-center gap-3">
              <span class="action-icon !w-10 !h-10">${icon(state.darkMode ? "moon" : "sun")}</span>
              <span><strong class="block">Dark Mode</strong><span class="muted small">Switch to a dark colour scheme</span></span>
            </span>
            <label class="toggle-switch"><input type="checkbox" data-action="toggle-dark" ${state.darkMode ? "checked" : ""} /><span class="toggle-slider"></span></label>
          </label>
        </section>
        <section class="card">
          <h2 class="card-title">Planning Preferences</h2>
          <div class="grid gap-3 mt-4">
            ${[
              ["Prefer direct flights", "Voyage prioritizes direct routes when possible", "plane"],
              ["Local food first", "Dining suggestions lean toward neighborhood favorites", "utensils"],
              ["Budget alerts", "Get a signal when a category crosses 80%", "bell"],
              ["Share itineraries by default", "Invite collaborators when a trip is created", "share-2"],
            ]
              .map(([t, copy, ic], i) => `<label class="soft-panel flex items-center justify-between gap-4"><span class="flex items-center gap-3"><span class="action-icon !w-10 !h-10">${icon(ic)}</span><span><strong class="block">${t}</strong><span class="muted small">${copy}</span></span></span><label class="toggle-switch"><input type="checkbox" ${i < 3 ? "checked" : ""} /><span class="toggle-slider"></span></label></label>`)
              .join("")}
          </div>
        </section>
      </div>
    </div>
  `;
}

function renderAuthPage() {
  return `
    <main class="auth-page">
      <section class="auth-visual">
        ${logo()}
        <div class="auth-copy">
          <h1>Plan smarter journeys with <span class="text-[var(--teal)]">Voyage</span></h1>
          <p class="page-subtitle">Discover amazing places, plan unforgettable trips, and create memories that last a lifetime.</p>
          ${[
            ["Plan with ease", "Build, organize, and customize your trips", "map"],
            ["Discover more", "Explore top destinations and hidden gems", "compass"],
            ["Travel together", "Share plans and collaborate with friends", "users"],
          ]
            .map(([title, copy, iconName]) => `<div class="auth-feature"><span class="action-icon">${icon(iconName)}</span><span><strong class="block">${title}</strong><span>${copy}</span></span></div>`)
            .join("")}
        </div>
        <div class="auth-proof">
          ${avatarStack(12)}
          <strong class="block mt-4">Join thousands of travelers</strong>
          <span>already exploring the world smarter.</span>
        </div>
      </section>
      <section class="auth-panel-wrap">
        <div class="auth-panel">
          <div class="auth-tabs">
            <button class="tab active" type="button" data-action="auth-tab" data-tab="signin">Sign In</button>
            <button class="tab" type="button" data-action="auth-tab" data-tab="signup">Sign Up</button>
          </div>
          <div class="auth-form-grid">
            <section class="card !shadow-none" id="auth-signin-panel">
              <h2 class="card-title text-2xl">Welcome back</h2>
              <p class="muted">Login to continue planning your next adventure.</p>
              <div class="field mt-8"><label>Email Address</label><span class="input-shell">${icon("mail")}<input placeholder="name@email.com" /></span></div>
              <div class="field mt-5"><label>Password</label><span class="input-shell">${icon("lock")}<input type="password" placeholder="Enter your password" /><button class="border-0 bg-transparent muted" type="button" data-action="toggle-password" aria-label="Toggle password">${icon("eye-off")}</button></span></div>
              <button class="border-0 bg-transparent text-[var(--teal)] font-black ml-auto block mt-5" type="button" data-action="forgot-password">Forgot password?</button>
              <button class="button button-primary w-full mt-8" type="button" data-page="dashboard">Sign In ${icon("arrow-right")}</button>
              <div class="divider"><span>or continue with</span></div>
              <div class="grid-2">
                <button class="button" type="button" data-action="social-login" data-provider="Google">Google</button>
                <button class="button" type="button" data-action="social-login" data-provider="Apple">Apple</button>
              </div>
              <button class="button w-full mt-4" type="button" data-action="social-login" data-provider="Facebook">Facebook</button>
            </section>
            <section id="auth-signup-panel">
              <h2 class="card-title text-2xl">Create your account</h2>
              <p class="muted">Join Voyage and start your journey today.</p>
              <div class="field-grid mt-8">
                <label class="field"><span>First Name</span><span class="input-shell">${icon("user")}<input placeholder="First name" /></span></label>
                <label class="field"><span>Last Name</span><span class="input-shell">${icon("user")}<input placeholder="Last name" /></span></label>
                <label class="field full"><span>Email Address</span><span class="input-shell">${icon("mail")}<input placeholder="name@email.com" /></span></label>
                <label class="field full"><span>Phone Number</span><span class="input-shell">${icon("phone")}<input placeholder="+91 81234 56789" /></span></label>
                <label class="field full"><span>City</span><span class="input-shell">${icon("map-pin")}<input placeholder="Enter your city" /></span></label>
                <label class="field full"><span>Country</span><span class="select-shell">${icon("globe-2")}<select><option>Select your country</option><option>India</option><option>United States</option></select></span></label>
                <label class="field full"><span>Tell us about yourself</span><span class="textarea-shell"><textarea placeholder="A short bio about you and your travel style..."></textarea></span></label>
              </div>
              <button class="button button-primary w-full mt-5" type="button" data-page="dashboard">Create Account ${icon("arrow-right")}</button>
            </section>
          </div>
        </div>
      </section>
    </main>
  `;
}

async function saveTrip() {
  const form = document.querySelector("#trip-form");
  const payload = form ? Object.fromEntries(new FormData(form).entries()) : {};
  const response = await fetch("/api/trips", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    showToast("Voyage could not save the trip yet.");
    return;
  }
  const result = await response.json();
  showToast(`${result.message}. Next: ${result.nextStep}.`);
}

document.addEventListener("click", (event) => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) {
    state.page = pageButton.dataset.page;
    localStorage.setItem("voyage-page", state.page);
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;
  const action = actionButton.dataset.action;

  if (action === "save-trip") { saveTrip(); return; }
  if (action === "add-destination") { showToastEl(`${actionButton.dataset.name} added to your draft trip.`); return; }

  // Settings form submit (handled via form submit event below)
  if (action === "save-settings") { document.getElementById("settings-form")?.requestSubmit(); return; }

  // Dark mode toggle (checkbox or button)
  if (action === "toggle-dark") {
    state.darkMode = !state.darkMode;
    localStorage.setItem("voyage-dark", state.darkMode);
    applyDarkMode();
    closeDropdown();
    render();
    return;
  }

  // Dropdown toggles
  if (action === "toggle-notifications") { toggleDropdown("notifications"); return; }
  if (action === "toggle-profile") { toggleDropdown("profile"); return; }
  if (action === "close-dropdown") { closeDropdown(); return; }
  if (action === "close-dropdown-nav") {
    closeDropdown();
    const page = actionButton.dataset.page;
    if (page) { state.page = page; localStorage.setItem("voyage-page", page); render(); window.scrollTo({ top: 0 }); }
    return;
  }

  // Search
  if (action === "close-search") { closeSearch(); return; }
  if (action === "search-btn") { openSearch(); return; }

  // Modal actions
  if (action === "close-modal") { closeModal(); return; }
  if (action === "add-expense") { openModal("add-expense"); return; }
  if (action === "view-expenses") { openModal("expenses-list"); return; }
  if (action === "add-note") { openModal("add-note"); return; }
  if (action === "add-stop" || action === "route-map") { openModal("add-stop"); return; }

  // Delete expense
  if (action === "delete-expense") {
    const idx = parseInt(actionButton.dataset.index, 10);
    state.expenses.splice(idx, 1);
    localStorage.setItem("voyage-expenses", JSON.stringify(state.expenses));
    openModal("expenses-list");
    showToastEl("Expense deleted.", "warning");
    return;
  }

  // Packing toggle
  if (action === "toggle-check") {
    const key = actionButton.dataset.key;
    state.packingChecked[key] = !state.packingChecked[key];
    localStorage.setItem("voyage-packing", JSON.stringify(state.packingChecked));
    const checked = state.packingChecked[key];
    actionButton.classList.toggle("checked", checked);
    actionButton.innerHTML = checked ? `<i data-lucide="check"></i>` : "";
    const row = actionButton.closest(".check-row");
    if (row) { const label = row.querySelector("strong"); if (label) { label.className = checked ? "line-through opacity-50" : ""; } }
    refreshIcons();
    return;
  }

  // Reset checklist
  if (action === "reset-checklist") {
    state.packingChecked = {};
    localStorage.setItem("voyage-packing", "{}");
    render();
    showToastEl("Checklist reset.", "warning");
    return;
  }

  // Auth tabs
  if (action === "auth-tab") {
    const tab = actionButton.dataset.tab;
    document.querySelectorAll(".auth-tabs .tab").forEach(t => t.classList.remove("active"));
    actionButton.classList.add("active");
    const signin = document.getElementById("auth-signin-panel");
    const signup = document.getElementById("auth-signup-panel");
    if (signin && signup) {
      signin.style.display = tab === "signin" ? "" : "none";
      signup.style.display = tab === "signup" ? "" : "none";
    }
    return;
  }

  // Toolkit tabs
  if (action === "toolkit-tab") {
    const tab = actionButton.dataset.tab;
    document.querySelectorAll(".tabs .tab").forEach(t => t.classList.remove("active"));
    actionButton.classList.add("active");
    const packingSection = document.querySelector(".packing-list")?.closest("section.card");
    const notesSection = document.querySelector(".note-list")?.closest("section.card");
    if (packingSection && notesSection) {
      packingSection.style.display = tab === "packing" ? "" : "none";
      notesSection.style.display = tab === "notes" ? "" : "none";
    }
    return;
  }

  // Heart (save destination)
  if (action === "heart") {
    const isLiked = actionButton.classList.toggle("liked");
    showToast(isLiked ? `${actionButton.dataset.name} saved to your favourites.` : `Removed from favourites.`);
    return;
  }

  // Toggle password visibility
  if (action === "toggle-password") {
    const shell = actionButton.closest(".input-shell");
    const inp = shell?.querySelector("input[type='password'], input[type='text']");
    if (inp) {
      inp.type = inp.type === "password" ? "text" : "password";
      actionButton.innerHTML = inp.type === "password" ? actionButton.innerHTML.replace("eye", "eye-off") : actionButton.innerHTML.replace("eye-off", "eye");
      refreshIcons();
    }
    return;
  }

  // Forgot password
  if (action === "forgot-password") { showToast("Password reset link sent to your email."); return; }

  // Social login
  if (action === "social-login") { showToast(`Connecting with ${actionButton.dataset.provider}...`); return; }

  // Copy trip
  if (action === "copy-trip") { showToast("Trip itinerary copied to your drafts."); return; }

  // Save/bookmark post
  if (action === "save-post") {
    const isBookmarked = actionButton.classList.toggle("saved");
    showToast(isBookmarked ? "Post saved to your collection." : "Post removed from collection.");
    return;
  }

  // Route Map
  if (action === "route-map") { showToast("Opening route map view..."); return; }

  // Add stop
  if (action === "add-stop") { showToast("Add a new city to your itinerary."); return; }

  // Duplicate itinerary
  if (action === "duplicate-itinerary") { showToast("Itinerary duplicated as a new draft."); return; }

  // Clear itinerary
  if (action === "clear-itinerary") { showToast("All stops have been cleared from the itinerary."); return; }

  // Reorder stops
  if (action === "reorder-stops") { showToast("Drag and drop to reorder your stops."); return; }

  // Reset checklist
  if (action === "reset-checklist") {
    document.querySelectorAll(".fake-check.checked").forEach(el => {
      el.classList.remove("checked");
      el.innerHTML = "";
    });
    showToast("Packing checklist has been reset.");
    return;
  }

  // Share list
  if (action === "share-list") {
    if (navigator.share) { navigator.share({ title: "My Packing List", text: "Check out my packing list on Voyage!" }); }
    else { showToast("Share link copied to clipboard!"); }
    return;
  }

  // Add packing item
  if (action === "add-packing-item") { showToast("Type and press Enter to add a new item."); return; }

  // Add note
  if (action === "add-note") { showToast("Open a note editor to add your trip note."); return; }

  // Edit / delete note
  if (action === "edit-note") { showToast("Edit mode coming soon."); return; }
  if (action === "delete-note") { showToast("Note deleted."); return; }

  // Share trip
  if (action === "share-trip") { showToast("Share link copied to clipboard!"); return; }

  // Save draft itinerary
  if (action === "save-draft") { showToast("Itinerary draft saved."); return; }

  // Save itinerary
  if (action === "save-itinerary") { showToast("Itinerary saved successfully!"); return; }

  // Export budget
  if (action === "export-budget") { showToast("Budget exported as CSV."); return; }

  // Add expense
  if (action === "add-expense") { showToast("Open the expense form to add a new entry."); return; }

  // More options (itinerary day)
  if (action === "day-options") { showToast("Options: Edit, Delete, or Move this day."); return; }

  // Post community
  if (action === "post-community") {
    const input = document.querySelector(".composer .input-shell input");
    const val = input?.value.trim();
    if (!val) { showToast("Write something before posting!"); return; }
    showToast("Your story was posted to the community!");
    if (input) input.value = "";
    return;
  }

  // Community filters
  if (action === "community-filter") {
    document.querySelectorAll(".pill-row .pill").forEach(p => p.classList.remove("active"));
    actionButton.classList.add("active");
    return;
  }

  // View toggle (grid/list)
  if (action === "view-toggle") {
    document.querySelectorAll(".segment button").forEach(b => b.classList.remove("active"));
    actionButton.classList.add("active");
    return;
  }

  // Sort by
  if (action === "sort-by") { showToast("Sorted by departure date."); return; }

  // Category tile
  if (action === "category-filter") {
    showToast(`Showing ${actionButton.querySelector("span")?.textContent || ""} experiences.`);
    return;
  }

  // Open map
  if (action === "open-map") { showToast("Map view is opening..."); return; }

  // Choose file
  if (action === "choose-file") { showToast("File picker would open here."); return; }

  // Search
  if (action === "search-btn") { showToast("Searching for matching destinations..."); return; }

  // Filter chip
  if (action === "filter-chip") {
    actionButton.classList.toggle("active");
    return;
  }
});

boot();
