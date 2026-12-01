
import { supabase } from "./supabase-config.js";

const $ = id => document.getElementById(id);

const pages = [
  ["vehicleBtn", "vehicles.html"],
  ["documentBtn", "documents.html"],
  ["serviceBtn", "services.html"],
  ["garageBtn", "garages.html"]
];

let currentUser = null;
let notifications = [];
let notificationFilter = "all";
let lastRefresh = 0;
let refreshing = false;

function text(id, value) {
  const el = $(id);
  if (el) el.textContent = String(value);
}

function dateNumber(value) {
  if (!value || typeof value !== "string") return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return null;

  const y = Number(match[1]);
  const m = Number(match[2]);
  const d = Number(match[3]);
  const date = new Date(y, m - 1, d);

  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) return null;

  return Date.UTC(y, m - 1, d) / 86400000;
}

function daysLeft(value) {
  const target = dateNumber(value);
  if (target === null) return null;

  const today = new Date();
  const now = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  ) / 86400000;

  return target - now;
}

async function ownRows(table) {
  const { data, error } = await supabase
    .from(table)
    .select("*")
    .eq("user_id", currentUser.id);

  if (error) throw error;
  return data || [];
}

function latestServices(services) {
  const map = new Map();

  for (const service of services) {
    if (!service.vehicle_id) continue;

    const previous = map.get(service.vehicle_id);

    if (
      !previous ||
      String(service.service_date || "") >
        String(previous.service_date || "") ||
      (
        service.service_date === previous.service_date &&
        String(service.created_at || "") >
          String(previous.created_at || "")
      )
    ) {
      map.set(service.vehicle_id, service);
    }
  }

  return [...map.values()];
}

function buildAlerts(vehicles, documents, services) {
  const vehicleMap = new Map(
    vehicles.map(vehicle => [vehicle.id, vehicle])
  );

  const alerts = [];
  const counts = {
    expired: 0,
    expiring: 0,
    due: 0,
    soon: 0
  };

  for (const doc of documents) {
    const days = daysLeft(doc.expiry_date);

    if (days === null || days > 30) continue;

    const vehicle = vehicleMap.get(doc.vehicle_id);
    const number = vehicle?.number || "Unknown vehicle";
    const type = doc.type || "Document";

    let message;

    if (days < 0) {
      message = `Expired ${Math.abs(days)} day(s) ago`;
      counts.expired++;
    } else if (days === 0) {
      message = "Expires today";
      counts.expiring++;
    } else {
      message = `Expires in ${days} day(s)`;
      counts.expiring++;
    }

    alerts.push({
      alert_key: `document:${doc.id}:${doc.expiry_date}`,
      title: `${type} - ${number}`,
      message,
      severity: days <= 0 ? "danger" : "warning",
      category: "documents",
      danger: days <= 0,
      priority: days <= 0 ? 0 : 1,
      sortValue: days,
      text: `${type} (${number}): ${message}`
    });
  }

  for (const service of latestServices(services)) {
    const vehicle = vehicleMap.get(service.vehicle_id);
    if (!vehicle) continue;

    if (
      vehicle.mileage === null ||
      vehicle.mileage === undefined ||
      service.next_mileage === null ||
      service.next_mileage === undefined
    ) continue;

    const current = Number(vehicle.mileage);
    const next = Number(service.next_mileage);

    if (
      !Number.isFinite(current) ||
      !Number.isFinite(next) ||
      next <= 0
    ) continue;

    const remaining = next - current;
    if (remaining > 500) continue;

    const type = service.type || "Vehicle Service";

    const message = remaining <= 0
      ? `Service due - ${Math.abs(remaining)} km overdue`
      : `Service soon - ${remaining} km remaining`;

    if (remaining <= 0) counts.due++;
    else counts.soon++;

    alerts.push({
      alert_key: `service:${service.id}:${service.next_mileage}`,
      title: `${type} - ${vehicle.number}`,
      message,
      severity: remaining <= 0 ? "danger" : "warning",
      category: "services",
      danger: remaining <= 0,
      priority: remaining <= 0 ? 0 : 2,
      sortValue: remaining,
      text: `${type} (${vehicle.number}): ${message}`
    });
  }

  alerts.sort((a, b) =>
    a.priority - b.priority ||
    a.sortValue - b.sortValue
  );

  return { alerts, counts };
}

function showItems(id, items, emptyMessage, activity = false) {
  const container = $(id);
  if (!container) return;

  container.replaceChildren();

  if (!items.length) {
    const p = document.createElement("p");
    p.className = "empty-state";
    p.textContent = emptyMessage;
    container.append(p);
    return;
  }

  for (const item of items) {
    const div = document.createElement("div");

    div.className = activity
      ? "activity-item"
      : item.danger
        ? "alert-item danger"
        : "alert-item";

    div.textContent = item.text;
    container.append(div);
  }
}

function recentActivities(vehicles, documents, services) {
  const activities = [];

  for (const vehicle of vehicles) {
    activities.push({
      date: vehicle.created_at || "",
      text: `Vehicle added: ${vehicle.number || "Vehicle"}`
    });
  }

  for (const doc of documents) {
    activities.push({
      date: doc.created_at || "",
      text: `Document added: ${doc.type || "Document"}`
    });
  }

  for (const service of services) {
    activities.push({
      date: service.created_at || "",
      text: `Service recorded: ${service.type || "Service"}`
    });
  }

  return activities
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);
}

async function syncNotifications(alerts) {
  if (!currentUser) return;

  const rows = alerts.map(alert => ({
    user_id: currentUser.id,
    alert_key: alert.alert_key,
    title: alert.title,
    message: alert.message,
    severity: alert.severity
  }));

  if (rows.length) {
    const { error } = await supabase
      .from("notifications")
      .upsert(rows, {
        onConflict: "user_id,alert_key",
        ignoreDuplicates: true
      });

    if (error) throw error;
  }

  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", currentUser.id)
    .order("created_at", { ascending: false });

  if (error) throw error;

  const activeKeys = new Set(
    alerts.map(alert => alert.alert_key)
  );

  notifications = (data || []).filter(item =>
    activeKeys.has(item.alert_key)
  );
}

function notificationCategory(item) {
  if (item.alert_key?.startsWith("document:")) {
    return "documents";
  }

  if (item.alert_key?.startsWith("service:")) {
    return "services";
  }

  return "other";
}

function visibleNotifications() {
  if (notificationFilter === "unread") {
    return notifications.filter(item => !item.is_read);
  }

  if (
    notificationFilter === "documents" ||
    notificationFilter === "services"
  ) {
    return notifications.filter(item =>
      notificationCategory(item) === notificationFilter
    );
  }

  return notifications;
}

function updateBadge() {
  const unread = notifications.filter(n => !n.is_read).length;
  const badge = $("notificationBadge");

  if (badge) {
    badge.textContent = unread > 99 ? "99+" : String(unread);
    badge.hidden = unread === 0;
    badge.style.display = unread === 0 ? "none" : "";
  }

  const btn = $("notificationBtn");
  if (btn) {
    btn.setAttribute(
      "aria-label",
      `Notifications, ${unread} unread`
    );
  }
}

function makeFilterButton(label, value) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = label;
  btn.className = "sv-notification-filter";

  if (notificationFilter === value) {
    btn.classList.add("active");
  }

  btn.addEventListener("click", () => {
    notificationFilter = value;
    renderNotifications();
  });

  return btn;
}

function ensureFilterControls() {
  const list = $("notificationList");
  if (!list) return;

  let controls = $("svNotificationFilters");

  if (!controls) {
    controls = document.createElement("div");
    controls.id = "svNotificationFilters";
    controls.className = "sv-notification-filters";
    list.parentNode.insertBefore(controls, list);
  }

  controls.replaceChildren();

  const filters = [
    ["All", "all"],
    ["Unread", "unread"],
    ["Documents", "documents"],
    ["Services", "services"]
  ];

  for (const [label, value] of filters) {
    controls.append(makeFilterButton(label, value));
  }

  let refresh = $("svRefreshNotifications");

  if (!refresh) {
    refresh = document.createElement("button");
    refresh.id = "svRefreshNotifications";
    refresh.type = "button";
    refresh.textContent = "↻ Refresh";
    refresh.addEventListener("click", refreshDashboard);
    controls.append(refresh);
  }
}

async function markRead(item) {
  if (!currentUser || item.is_read) return;

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", item.id)
    .eq("user_id", currentUser.id);

  if (error) {
    text("notificationMessage", error.message);
    return;
  }

  item.is_read = true;
  renderNotifications();
}

async function markAllRead() {
  if (!currentUser) return;

  const unreadIds = notifications
    .filter(item => !item.is_read)
    .map(item => item.id);

  if (!unreadIds.length) return;

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", currentUser.id)
    .in("id", unreadIds);

  if (error) {
    text("notificationMessage", error.message);
    return;
  }

  for (const item of notifications) {
    if (unreadIds.includes(item.id)) {
      item.is_read = true;
    }
  }

  renderNotifications();
}

function renderNotifications() {
  ensureFilterControls();
  updateBadge();

  const list = $("notificationList");
  if (!list) return;

  list.replaceChildren();

  const filtered = visibleNotifications();

  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No notifications to show.";
    list.append(empty);
  }

  for (const item of filtered) {
    const card = document.createElement("div");
    card.className = "sv-notification-item";

    if (!item.is_read) card.classList.add("unread");

    const heading = document.createElement("strong");
    heading.textContent = item.title || "Notification";

    const message = document.createElement("p");
    message.textContent = item.message || "";

    const footer = document.createElement("div");
    footer.className = "sv-notification-footer";

    const category = document.createElement("span");
    category.textContent =
      notificationCategory(item) === "documents"
        ? "📄 Document"
        : notificationCategory(item) === "services"
          ? "🔧 Service"
          : "🔔 Alert";

    footer.append(category);

    if (!item.is_read) {
      const readBtn = document.createElement("button");
      readBtn.type = "button";
      readBtn.textContent = "Mark as read";
      readBtn.addEventListener("click", () => markRead(item));
      footer.append(readBtn);
    } else {
      const readLabel = document.createElement("span");
      readLabel.textContent = "✓ Read";
      footer.append(readLabel);
    }

    card.append(heading, message, footer);
    list.append(card);
  }

  const unread = notifications.filter(n => !n.is_read).length;

  text(
    "notificationMessage",
    unread ? `${unread} unread notification(s)` : "All caught up!"
  );

  const allBtn = $("allNotifications");
  const unreadBtn = $("unreadNotifications");

  allBtn?.classList.toggle(
    "active",
    notificationFilter === "all"
  );

  unreadBtn?.classList.toggle(
    "active",
    notificationFilter === "unread"
  );
}

function setupNotifications() {
  const panel = $("notificationPanel");

  $("notificationBtn")?.addEventListener("click", () => {
    if (!panel) return;
    panel.hidden = !panel.hidden;
  });

  $("closeNotifications")?.addEventListener("click", () => {
    if (panel) panel.hidden = true;
  });

  $("allNotifications")?.addEventListener("click", () => {
    notificationFilter = "all";
    renderNotifications();
  });

  $("unreadNotifications")?.addEventListener("click", () => {
    notificationFilter = "unread";
    renderNotifications();
  });

  $("markAllRead")?.addEventListener("click", markAllRead);
}

function addNotificationStyles() {
  if ($("svNotificationStyles")) return;

  const style = document.createElement("style");
  style.id = "svNotificationStyles";

  style.textContent = `
    .sv-notification-filters {
      display: flex;
      gap: 7px;
      flex-wrap: wrap;
      margin: 12px 0;
    }

    .sv-notification-filters button {
      padding: 7px 11px;
      border-radius: 999px;
      border: 1px solid rgba(148,163,184,.3);
      background: rgba(148,163,184,.1);
      color: inherit;
      font-size: 12px;
      cursor: pointer;
    }

    .sv-notification-filters button.active {
      background: #2563eb;
      border-color: #2563eb;
      color: #fff;
    }

    .sv-notification-item {
      padding: 13px;
      border: 1px solid rgba(148,163,184,.2);
      border-radius: 12px;
      margin: 9px 0;
      background: rgba(148,163,184,.06);
    }

    .sv-notification-item.unread {
      border-left: 3px solid #3b82f6;
    }

    .sv-notification-item strong {
      display: block;
      margin-bottom: 5px;
    }

    .sv-notification-item p {
      margin: 0 0 9px;
      font-size: 13px;
      opacity: .8;
    }

    .sv-notification-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      font-size: 11px;
      opacity: .85;
    }

    .sv-notification-footer button {
      border: 0;
      background: transparent;
      color: #60a5fa;
      cursor: pointer;
      font-size: 11px;
    }
  `;

  document.head.append(style);
}

async function refreshDashboard() {
  if (!currentUser || refreshing) return;

  refreshing = true;

  try {
    const [vehicles, documents, services] = await Promise.all([
      ownRows("vehicles"),
      ownRows("documents"),
      ownRows("services")
    ]);

    text("totalVehicles", vehicles.length);
    text("totalDocuments", documents.length);

    const { alerts, counts } =
      buildAlerts(vehicles, documents, services);

    text("documentAlerts", counts.expired + counts.expiring);
    text("serviceAlerts", counts.due + counts.soon);

    showItems(
      "alertsContainer",
      alerts,
      "No active alerts. You're all caught up!"
    );

    showItems(
      "activitiesContainer",
      recentActivities(vehicles, documents, services),
      "No recent activity yet.",
      true
    );

    try {
      await syncNotifications(alerts);
      renderNotifications();
    } catch (error) {
      console.error("Notification sync failed:", error);
      text(
        "notificationMessage",
        "Could not update notifications: " + error.message
      );
    }

    lastRefresh = Date.now();
  } catch (error) {
    console.error("Dashboard error:", error);

    showItems(
      "alertsContainer",
      [],
      "Unable to load dashboard. Please check your connection."
    );
  } finally {
    refreshing = false;
  }
}

async function init() {
  addNotificationStyles();
  setupNotifications();

  for (const [id, url] of pages) {
    $(id)?.addEventListener("click", () => {
      window.location.href = url;
    });
  }

  try {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      window.location.replace("login.html");
      return;
    }

    currentUser = data.user;

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", currentUser.id)
      .single();

    if (profileError) throw profileError;

    if (profile?.role === "admin") {
      window.location.replace("admin.html");
      return;
    }

    if ($("authLoading")) $("authLoading").hidden = true;
    if ($("protectedContent")) $("protectedContent").hidden = false;

    await refreshDashboard();
  } catch (error) {
    console.error("Authentication error:", error);
    window.location.replace("login.html");
  }
}

document.addEventListener("visibilitychange", () => {
  if (
    !document.hidden &&
    currentUser &&
    Date.now() - lastRefresh > 60000
  ) {
    refreshDashboard();
  }
});

window.addEventListener("focus", () => {
  if (
    currentUser &&
    Date.now() - lastRefresh > 60000
  ) {
    refreshDashboard();
  }
});

init();
