
/* ==============================================
   SMARTVEHICLE 2.0
   SHARED PREMIUM APP SHELL
   Vehicles / Services / Documents / Garages
============================================== */

(function () {
    "use strict";

    const currentPage =
        window.location.pathname.split("/").pop() ||
        "index.html";

    const navigation = [
        {
            href: "index.html",
            icon: "⌂",
            label: "Overview",
            short: "Home"
        },
        {
            href: "vehicles.html",
            icon: "🚗",
            label: "My Vehicles",
            short: "Vehicles"
        },
        {
            href: "services.html",
            icon: "🔧",
            label: "Services",
            short: "Services"
        },
        {
            href: "documents.html",
            icon: "📁",
            label: "Documents",
            short: "Docs"
        },
        {
            href: "garages.html",
            icon: "📍",
            label: "Garage Finder",
            short: "Garages"
        }
    ];

    function isActive(href) {
        return currentPage === href;
    }

    function createLink(item, mobile = false) {
        const link = document.createElement("a");

        link.href = item.href;

        if (isActive(item.href)) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
        }

        const icon = document.createElement("span");
        icon.textContent = item.icon;

        const text = document.createElement(
            mobile ? "small" : "span"
        );

        text.textContent = mobile
            ? item.short
            : item.label;

        link.append(icon, text);

        return link;
    }

    function createSidebar() {
        const sidebar = document.createElement("aside");
        sidebar.className = "lux-sidebar";
        sidebar.setAttribute(
            "aria-label",
            "Main navigation"
        );

        const brand = document.createElement("a");
        brand.href = "index.html";
        brand.className = "lux-brand";

        brand.innerHTML = `
            <span class="lux-brand-logo">🚘</span>
            <span>
                <strong>SmartVehicle</strong>
                <small>PREMIUM CONTROL</small>
            </span>
        `;

        const workspaceLabel =
            document.createElement("div");

        workspaceLabel.className =
            "sidebar-section-label";

        workspaceLabel.textContent = "WORKSPACE";

        const nav = document.createElement("nav");
        nav.className = "sidebar-nav";

        navigation.forEach(item => {
            nav.appendChild(createLink(item));
        });

        const accountLabel =
            document.createElement("div");

        accountLabel.className =
            "sidebar-section-label";

        accountLabel.textContent = "ACCOUNT";

        const accountNav = document.createElement("nav");
        accountNav.className = "sidebar-nav";

        const profile = document.createElement("a");
        profile.href = "profile.html";
        profile.innerHTML =
            "<span>👤</span><span>My Profile</span>";

        accountNav.appendChild(profile);

        const bottom = document.createElement("div");
        bottom.className = "sidebar-bottom";

        bottom.innerHTML = `
            <div class="sidebar-premium-card">
                <span class="sidebar-premium-icon">✦</span>
                <strong>Drive Smarter.</strong>
                <p>Your vehicle essentials in one place.</p>
                <a href="vehicles.html">
                    Explore Vehicles →
                </a>
            </div>
            <small>SmartVehicle • Version 2.0</small>
        `;

        sidebar.append(
            brand,
            workspaceLabel,
            nav,
            accountLabel,
            accountNav,
            bottom
        );

        return sidebar;
    }

    function createTopbar() {
        const topbar = document.createElement("header");
        topbar.className = "lux-topbar";

        const title =
            document.body.dataset.pageTitle ||
            "SmartVehicle";

        topbar.innerHTML = `
            <div class="topbar-left">
                <span class="topbar-kicker">
                    SMART VEHICLE ASSISTANT
                </span>
                <h1>
                    ${escapeHTML(title)}
                    <span class="topbar-spark">✦</span>
                </h1>
            </div>

            <div class="topbar-right">
                <button
                    id="themeToggle"
                    class="theme-toggle"
                    type="button"
                    aria-label="Switch theme"
                    title="Change Theme"
                >
                    <span id="themeIcon">☀️</span>
                    <span id="themeText">Light Mode</span>
                </button>

                <a
                    href="profile.html"
                    class="topbar-avatar"
                    aria-label="My Profile"
                >
                    👤
                </a>
            </div>
        `;

        return topbar;
    }

    function escapeHTML(value) {
        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function createMobileNav() {
        const nav = document.createElement("nav");

        nav.className = "lux-mobile-nav";
        nav.setAttribute(
            "aria-label",
            "Mobile navigation"
        );

        navigation.forEach(item => {
            nav.appendChild(createLink(item, true));
        });

        return nav;
    }

    function injectStyles() {
        const style = document.createElement("style");

        style.textContent = `
            /* SHARED PAGE LAYOUT */

            .luxury-dashboard .lux-app {
                min-height: 100vh;
            }

            .luxury-dashboard .lux-page-main {
                max-width: 1250px;
                margin: 0 auto;
                padding: 30px 34px 65px;
            }

            .lux-page-intro {
                position: relative;
                overflow: hidden;
                margin-bottom: 24px;
                padding: 29px 32px;
                border: 1px solid #2c5383;
                border-radius: 20px;
                background: linear-gradient(
                    120deg,
                    #112748,
                    #173e72
                );
            }

            .lux-page-intro::after {
                content: "✦";
                position: absolute;
                right: 25px;
                top: 0;
                color: rgba(255,255,255,.08);
                font-size: 150px;
                line-height: 1;
                pointer-events: none;
            }

            .lux-page-intro h2 {
                position: relative;
                z-index: 1;
                margin: 8px 0;
                color: #ffffff;
                font-size: clamp(25px, 3vw, 34px);
            }

            .lux-page-intro p {
                position: relative;
                z-index: 1;
                margin: 0;
                color: #c0d3ee;
                font-size: 14px;
            }

            .lux-page-intro .lux-section-kicker {
                position: relative;
                z-index: 1;
                color: #93c5fd;
            }

            .luxury-dashboard .lux-page-main > .card,
            .luxury-dashboard .lux-page-main > .vehicle-list,
            .luxury-dashboard .lux-page-main > .garage-search {
                margin-bottom: 20px;
            }

            .luxury-dashboard .lux-page-main .card h3 {
                margin-top: 0;
            }

            .luxury-dashboard .lux-page-main
            .vehicle-list > h2 {
                margin: 30px 0 17px;
                font-size: 22px;
            }

            .luxury-dashboard .lux-page-main
            .vehicle-list > div {
                min-width: 0;
            }

            .luxury-dashboard .lux-page-main
            .vehicle-item,
            .luxury-dashboard .lux-page-main
            .service-item,
            .luxury-dashboard .lux-page-main
            .document-item {
                overflow-wrap: anywhere;
            }

            .luxury-dashboard .lux-page-main
            .garage-search {
                margin-top: 0;
            }

            .luxury-dashboard .lux-page-main
            form button[type="submit"] {
                min-height: 45px;
            }

            .luxury-dashboard .lux-page-main
            input[type="file"] {
                padding: 11px;
            }

            .luxury-dashboard .lux-page-main
            input[type="file"]::file-selector-button {
                padding: 8px 12px;
                margin-right: 12px;
                border: 0;
                border-radius: 8px;
                background: #2563eb;
                color: white;
                cursor: pointer;
            }

            /* THEME BUTTON - BOTH MODES */

            .luxury-dashboard .theme-toggle {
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

            .luxury-dashboard .theme-toggle:hover {
                background: #244367;
            }

            .luxury-dashboard #themeIcon {
                font-size: 19px;
            }

            /* LIGHT MODE */

            html[data-theme="light"]
            .lux-page-intro {
                background: linear-gradient(
                    120deg,
                    #dfeeff,
                    #bcd9ff
                );
                border-color: #bdd6f6;
            }

            html[data-theme="light"]
            .lux-page-intro h2 {
                color: #122e53;
            }

            html[data-theme="light"]
            .lux-page-intro p {
                color: #4a6587;
            }

            html[data-theme="light"]
            .lux-page-intro .lux-section-kicker {
                color: #2563eb;
            }

            html[data-theme="light"]
            .luxury-dashboard .lux-page-main
            .vehicle-list > h2 {
                color: #172b4d;
            }

            html[data-theme="light"]
            .luxury-dashboard .lux-page-main
            .card h3 {
                color: #172b4d;
            }

            html[data-theme="light"]
            .luxury-dashboard .lux-page-main
            .card > p {
                color: #64748b;
            }

            html[data-theme="light"]
            .luxury-dashboard .lux-page-main
            .vehicle-item h3,
            html[data-theme="light"]
            .luxury-dashboard .lux-page-main
            .service-item h3,
            html[data-theme="light"]
            .luxury-dashboard .lux-page-main
            .document-item h3 {
                color: #172b4d;
            }

            html[data-theme="light"]
            .luxury-dashboard .lux-page-main
            .vehicle-item,
            html[data-theme="light"]
            .luxury-dashboard .lux-page-main
            .service-item,
            html[data-theme="light"]
            .luxury-dashboard .lux-page-main
            .document-item {
                color: #334155;
            }

            html[data-theme="light"]
            .luxury-dashboard .lux-page-main
            .service-notes {
                background: #f8fafc;
                color: #334155;
                border-color: #e2e8f0;
            }

            html[data-theme="light"]
            .luxury-dashboard #locationStatus {
                background: #eef4fc;
                border-color: #dce5f1;
                color: #334155;
            }

            html[data-theme="light"]
            .luxury-dashboard .lux-page-main
            .status-valid,
            html[data-theme="light"]
            .luxury-dashboard .lux-page-main
            .service-good {
                color: #047857;
            }

            html[data-theme="light"]
            .luxury-dashboard .lux-page-main
            .status-warning,
            html[data-theme="light"]
            .luxury-dashboard .lux-page-main
            .service-soon {
                color: #b45309;
            }

            html[data-theme="light"]
            .luxury-dashboard .lux-page-main
            .status-expired,
            html[data-theme="light"]
            .luxury-dashboard .lux-page-main
            .service-due {
                color: #be123c;
            }

            @media (max-width: 760px) {
                .luxury-dashboard .lux-page-main {
                    padding: 18px 16px 120px;
                }

                .lux-page-intro {
                    padding: 24px 20px;
                }

                .lux-page-intro::after {
                    right: -15px;
                    font-size: 120px;
                }

                .luxury-dashboard .lux-page-main
                .vehicle-list > h2 {
                    font-size: 20px;
                }
            }
        `;

        document.head.appendChild(style);
    }

    function initialize() {
        const main = document.querySelector(
            "main.lux-page-main"
        );

        if (!main) {
            console.error(
                "SmartVehicle: .lux-page-main not found."
            );
            return;
        }

        document.body.classList.add(
            "luxury-dashboard"
        );

        const sidebar = createSidebar();
        const app = document.createElement("div");

        app.className = "lux-app";

        const topbar = createTopbar();
        const mobileNav = createMobileNav();

        // Move the original main without recreating
        // forms, buttons, or existing element IDs.
        main.parentNode.insertBefore(app, main);

        app.appendChild(topbar);
        app.appendChild(main);

        document.body.prepend(sidebar);
        document.body.appendChild(mobileNav);

        injectStyles();
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initialize,
            { once: true }
        );
    } else {
        initialize();
    }
})();
