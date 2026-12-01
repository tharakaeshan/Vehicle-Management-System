
/* ==========================================
   SMARTVEHICLE 2.0
   DARK / LIGHT THEME SWITCH
========================================== */

(function () {
    "use strict";

    const STORAGE_KEY = "smartvehicle-theme";

    const root = document.documentElement;
    const toggle = document.getElementById("themeToggle");
    const icon = document.getElementById("themeIcon");
    const label = document.getElementById("themeText");
    const themeColor = document.getElementById("themeColor");

    // ======================================
    // LIGHT MODE CSS
    // ======================================

    const lightCSS = `
        /* LIGHT MODE VARIABLES */

        html[data-theme="light"] {
            color-scheme: light;

            --bg: #f3f6fc;
            --bg-alt: #eaf0f8;
            --sidebar: #ffffff;
            --surface: #ffffff;
            --surface-2: #edf3fc;
            --surface-3: #dfeafb;
            --line: #dce5f1;

            --text: #172b4d;
            --muted: #657892;

            --blue: #2563eb;
            --blue-bright: #2563eb;
            --purple: #7c3aed;
            --amber: #b45309;
            --green: #059669;
            --red: #dc2626;

            --shadow: 0 12px 35px rgba(30, 56, 98, .07);
        }

        html[data-theme="light"] body {
            background: #f3f6fc;
            color: #172b4d;
        }

        html[data-theme="light"] .luxury-dashboard {
            background:
                radial-gradient(
                    ellipse at 80% 0%,
                    rgba(59, 130, 246, .08),
                    transparent 45%
                ),
                #f3f6fc;
        }

        /* SIDEBAR */

        html[data-theme="light"] .lux-sidebar {
            background: #ffffff;
            border-right-color: #e0e8f3;
        }

        html[data-theme="light"] .lux-brand {
            color: #142b4e;
        }

        html[data-theme="light"] .lux-brand strong {
            color: #142b4e;
        }

        html[data-theme="light"] .lux-brand small {
            color: #7389a8;
        }

        html[data-theme="light"] .sidebar-section-label {
            color: #7c8ea9;
        }

        html[data-theme="light"] .sidebar-nav a {
            color: #586e8d;
        }

        html[data-theme="light"] .sidebar-nav a:hover {
            background: #eef4ff;
            color: #1d4ed8;
        }

        html[data-theme="light"] .sidebar-nav a.active {
            background: #e8f1ff;
            color: #1d4ed8;
            box-shadow: inset 3px 0 0 #2563eb;
        }

        html[data-theme="light"] .sidebar-premium-card {
            background: linear-gradient(
                145deg,
                #eaf2ff,
                #dceafe
            );
            border-color: #c9dcfa;
        }

        html[data-theme="light"] .sidebar-premium-card strong {
            color: #183761;
        }

        html[data-theme="light"] .sidebar-premium-card p {
            color: #5c7494;
        }

        html[data-theme="light"] .sidebar-bottom > small {
            color: #8495ad;
        }

        /* TOP BAR */

        html[data-theme="light"] .lux-topbar {
            background: rgba(255, 255, 255, .95);
            border-bottom-color: #e0e8f3;
        }

        html[data-theme="light"] .lux-topbar h1 {
            color: #172b4d;
        }

        html[data-theme="light"] .topbar-kicker {
            color: #7c8fa8;
        }

        html[data-theme="light"] .topbar-live {
            color: #60758f;
        }

        html[data-theme="light"] .topbar-avatar {
            background: #eef4fc;
            border-color: #dbe6f3;
        }

        /* HERO */

        html[data-theme="light"] .lux-hero {
            background:
                radial-gradient(
                    circle at 85% 20%,
                    rgba(96, 165, 250, .28),
                    transparent 38%
                ),
                linear-gradient(
                    120deg,
                    #dfeeff,
                    #bcd9ff
                );

            border-color: #bdd6f6;
            box-shadow: 0 18px 40px rgba(50, 90, 150, .12);
        }

        html[data-theme="light"] .lux-hero h2 {
            color: #122e53;
        }

        html[data-theme="light"] .lux-hero h2 span {
            color: #2563eb;
        }

        html[data-theme="light"] .lux-hero p {
            color: #4a6587;
        }

        html[data-theme="light"] .lux-eyebrow {
            color: #2563eb;
        }

        html[data-theme="light"] .lux-primary-link {
            background: #2563eb;
            color: white;
        }

        html[data-theme="light"] .lux-outline-link {
            color: #1d4ed8;
            border-color: #93b8eb;
        }

        html[data-theme="light"] .lux-art-ring {
            border-color: rgba(37, 99, 235, .25);
        }

        html[data-theme="light"] .lux-ring-two {
            background: rgba(37, 99, 235, .07);
        }

        html[data-theme="light"] .lux-art-label {
            color: #4875b2;
        }

        /* HEADINGS */

        html[data-theme="light"] .lux-section-heading h2 {
            color: #172b4d;
        }

        html[data-theme="light"] .lux-section-kicker {
            color: #2563eb;
        }

        html[data-theme="light"] .lux-section-heading p {
            color: #64748b;
        }

        /* STATS */

        html[data-theme="light"] .lux-stat {
            background: linear-gradient(
                155deg,
                #ffffff,
                #f8fbff
            );
            border-color: #e0e8f3;
            box-shadow: 0 10px 30px rgba(31, 58, 99, .06);
        }

        html[data-theme="light"] .lux-stat:hover {
            border-color: #b5cef2;
        }

        html[data-theme="light"] .lux-stat h3 {
            color: #60758f;
        }

        html[data-theme="light"] .lux-stat p {
            color: #172b4d;
        }

        html[data-theme="light"] .lux-stat small {
            color: #72849c;
        }

        html[data-theme="light"] .lux-stat-category {
            color: #7a8da6;
        }

        html[data-theme="light"] .lux-stat-arrow {
            color: #8298b6;
        }

        html[data-theme="light"] .lux-stat-icon {
            background: #e8f1ff;
        }

        html[data-theme="light"] .lux-stat-purple .lux-stat-icon {
            background: #f1eaff;
        }

        html[data-theme="light"] .lux-stat-amber .lux-stat-icon {
            background: #fff3dd;
        }

        html[data-theme="light"] .lux-stat-green .lux-stat-icon {
            background: #e1f8ee;
        }

        /* CARDS AND PANELS */

        html[data-theme="light"] .card,
        html[data-theme="light"] .vehicle-item,
        html[data-theme="light"] .document-item,
        html[data-theme="light"] .service-item {
            background: #ffffff;
            border-color: #e0e8f3;
            box-shadow: 0 10px 30px rgba(31, 58, 99, .06);
        }

        html[data-theme="light"] .lux-panel {
            background: linear-gradient(
                150deg,
                #ffffff,
                #f9fbff
            );
        }

        html[data-theme="light"] .lux-panel-title h2,
        html[data-theme="light"] .dashboard-panel h2 {
            color: #172b4d;
        }

        html[data-theme="light"] .lux-panel-subtitle {
            color: #6b7e97;
        }

        html[data-theme="light"] .lux-panel-tag {
            color: #047857;
            background: #dcfce7;
        }

        html[data-theme="light"] .alert-item {
            background: #fffbeb;
            color: #78350f;
            border-color: #fde68a;
            border-left-color: #f59e0b;
        }

        html[data-theme="light"] .alert-item.danger {
            background: #fff1f2;
            color: #9f1239;
            border-color: #fecdd3;
            border-left-color: #e11d48;
        }

        html[data-theme="light"] .activity-item {
            color: #334155;
            border-bottom-color: #e2e8f0;
        }

        /* QUICK ACTIONS */

        html[data-theme="light"] .lux-action-card {
            background: linear-gradient(
                150deg,
                #ffffff,
                #f8fbff
            );
        }

        html[data-theme="light"] .lux-action-card h3 {
            color: #172b4d;
        }

        html[data-theme="light"] .lux-action-card p {
            color: #64748b;
        }

        html[data-theme="light"] .lux-action-card button {
            background: #eaf2ff;
            border-color: #cbdffb;
            color: #1d4ed8;
        }

        html[data-theme="light"] .lux-action-card button:hover {
            background: #dbeafe;
        }

        /* NOTIFICATIONS */

        html[data-theme="light"] .notification-btn {
            background: #ffffff;
            color: #172b4d;
            border-color: #dce5f1;
        }

        html[data-theme="light"] .notification-btn:hover {
            background: #eff6ff;
        }

        html[data-theme="light"] .notification-panel {
            background: #ffffff;
            border-color: #bfdbfe;
        }

        html[data-theme="light"] .notification-heading h2 {
            color: #172b4d;
        }

        html[data-theme="light"] .notification-toolbar button {
            background: #eaf0f8;
            border-color: #dce5f1;
            color: #172b4d;
        }

        html[data-theme="light"] .notification-toolbar .filter-active,
        html[data-theme="light"] .notification-toolbar button:hover {
            background: #2563eb;
            border-color: #2563eb;
            color: white;
        }

        html[data-theme="light"] .notification-item {
            background: #fffbeb;
            color: #78350f;
            border-color: #fde68a;
            border-left-color: #f59e0b;
        }

        html[data-theme="light"] .notification-danger {
            background: #fff1f2;
            color: #9f1239;
            border-left-color: #e11d48;
        }

        html[data-theme="light"] .notification-read {
            background: #f8fafc;
            color: #475569;
            border-color: #e2e8f0;
            border-left-color: #94a3b8;
        }

        html[data-theme="light"] .notification-item strong {
            color: #172b4d;
        }

        html[data-theme="light"] .notification-item small {
            color: #64748b;
        }

        /* FOOTER */

        html[data-theme="light"] .lux-footer {
            border-top-color: #dce5f1;
        }

        html[data-theme="light"] .lux-footer strong {
            color: #172b4d;
        }

        html[data-theme="light"] .lux-footer span,
        html[data-theme="light"] .lux-footer small {
            color: #64748b;
        }

        /* MOBILE NAVIGATION */

        html[data-theme="light"] .lux-mobile-nav {
            background: rgba(255, 255, 255, .97);
            border-color: #dbe5f2;
            box-shadow: 0 12px 35px rgba(31, 58, 99, .15);
        }

        html[data-theme="light"] .lux-mobile-nav a {
            color: #64748b;
        }

        html[data-theme="light"] .lux-mobile-nav a.active {
            background: #e8f1ff;
            color: #1d4ed8;
        }

        /* OTHER SHARED COMPONENTS */

        html[data-theme="light"] form label {
            color: #334155;
        }

        html[data-theme="light"] form input,
        html[data-theme="light"] form select,
        html[data-theme="light"] form textarea,
        html[data-theme="light"] #adminSearch {
            background: #ffffff;
            color: #172b4d;
            border-color: #cbd5e1;
        }

        html[data-theme="light"] input::placeholder,
        html[data-theme="light"] textarea::placeholder {
            color: #94a3b8;
        }

        html[data-theme="light"] .admin-table th {
            background: #edf3fc;
            color: #172b4d;
        }

        html[data-theme="light"] .admin-table td {
            color: #334155;
            border-bottom-color: #e2e8f0;
        }

        html[data-theme="light"] .admin-record,
        html[data-theme="light"] #selectedUserInfo {
            background: #f8fafc;
            color: #334155;
            border-color: #e2e8f0;
        }

        html[data-theme="light"] .admin-record strong {
            color: #172b4d;
        }

        /* THEME BUTTON */

        .theme-toggle {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 9px;
            min-height: 42px;
            padding: 9px 14px;
            background: #1a2d49;
            color: #eaf2ff;
            border: 1px solid #365070;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 750;
            white-space: nowrap;
        }

        .theme-toggle:hover {
            background: #244367;
        }

        #themeIcon {
            font-size: 19px;
            line-height: 1;
        }

        html[data-theme="light"] .theme-toggle {
            background: #eaf2ff;
            border-color: #c9dcf8;
            color: #1d4ed8;
        }

        html[data-theme="light"] .theme-toggle:hover {
            background: #dbeafe;
        }

        @media (max-width: 760px) {
            .topbar-right {
                gap: 10px;
            }

            .theme-toggle {
                width: 43px;
                height: 43px;
                padding: 8px;
                border-radius: 13px;
            }

            #themeText {
                display: none;
            }
        }
    `;

    // ======================================
    // INJECT LIGHT MODE STYLES
    // ======================================

    const style = document.createElement("style");
    style.id = "smartvehicle-theme-styles";
    style.textContent = lightCSS;
    document.head.appendChild(style);

    // ======================================
    // THEME FUNCTIONS
    // ======================================

    function getSavedTheme() {
        try {
            return localStorage.getItem(STORAGE_KEY) === "light"
                ? "light"
                : "dark";
        } catch (error) {
            return "dark";
        }
    }

    function saveTheme(theme) {
        try {
            localStorage.setItem(STORAGE_KEY, theme);
        } catch (error) {
            console.warn("Theme preference could not be saved.");
        }
    }

    function applyTheme(theme) {
        const isLight = theme === "light";

        root.dataset.theme = isLight ? "light" : "dark";

        if (icon) {
            icon.textContent = isLight ? "🌙" : "☀️";
        }

        if (label) {
            label.textContent = isLight
                ? "Dark Mode"
                : "Light Mode";
        }

        if (toggle) {
            toggle.setAttribute(
                "aria-label",
                isLight
                    ? "Switch to dark mode"
                    : "Switch to light mode"
            );

            toggle.title = isLight
                ? "Switch to Dark Mode"
                : "Switch to Light Mode";
        }

        if (themeColor) {
            themeColor.setAttribute(
                "content",
                isLight ? "#f3f6fc" : "#080f20"
            );
        }
    }

    // ======================================
    // INITIALIZE
    // ======================================

    applyTheme(getSavedTheme());

    if (toggle) {
        toggle.addEventListener("click", function () {
            const currentTheme = root.dataset.theme;

            const nextTheme =
                currentTheme === "dark" ? "light" : "dark";

            applyTheme(nextTheme);
            saveTheme(nextTheme);
        });
    }

    // Sync theme across open browser tabs
    window.addEventListener("storage", function (event) {
        if (event.key === STORAGE_KEY) {
            applyTheme(getSavedTheme());
        }
    });

})();
