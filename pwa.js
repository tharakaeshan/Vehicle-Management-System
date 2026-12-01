
/*
===========================================
 SMARTVEHICLE 2.0
 FINAL PWA + NAVIGATION INTEGRATION
===========================================
*/

(function () {
    "use strict";

    const REPORT_PAGE = "reports.html";

    function currentPage() {
        return (
            window.location.pathname
                .split("/")
                .pop() || "index.html"
        );
    }

    function createReportLink(mobile = false) {
        const link = document.createElement("a");

        link.href = REPORT_PAGE;
        link.className = "sv-reports-nav-link";

        if (currentPage() === REPORT_PAGE) {
            link.classList.add("active");

            link.setAttribute(
                "aria-current",
                "page"
            );
        }

        const icon = document.createElement("span");
        icon.textContent = "📊";

        const label = document.createElement(
            mobile ? "small" : "span"
        );

        label.textContent = mobile
            ? "Reports"
            : "Expense Reports";

        link.append(icon, label);

        return link;
    }

    function addDesktopNavigation() {
        const sidebar = document.querySelector(
            ".lux-sidebar"
        );

        if (!sidebar) return;

        const workspaceNav =
            sidebar.querySelector(".sidebar-nav");

        if (!workspaceNav) return;

        if (
            workspaceNav.querySelector(
                ".sv-reports-nav-link"
            )
        ) {
            return;
        }

        workspaceNav.appendChild(
            createReportLink(false)
        );
    }

    function addMobileNavigation() {
        const nav = document.querySelector(
            ".lux-mobile-nav"
        );

        if (!nav) return;

        if (
            nav.querySelector(
                ".sv-reports-nav-link"
            )
        ) {
            return;
        }

        nav.appendChild(
            createReportLink(true)
        );
    }

    function updateActiveNavigation() {
        if (currentPage() !== REPORT_PAGE) {
            return;
        }

        document.querySelectorAll(
            ".lux-sidebar a.active, " +
            ".lux-mobile-nav a.active"
        ).forEach(link => {
            if (
                !link.classList.contains(
                    "sv-reports-nav-link"
                )
            ) {
                link.classList.remove("active");
                link.removeAttribute("aria-current");
            }
        });
    }

    function addNavigationStyles() {
        if (
            document.getElementById(
                "sv-final-nav-styles"
            )
        ) {
            return;
        }

        const style = document.createElement("style");

        style.id = "sv-final-nav-styles";

        style.textContent = `
            .sv-reports-nav-link {
                text-decoration: none;
            }

            .lux-sidebar
            .sv-reports-nav-link {
                display: flex;
                align-items: center;
                gap: 12px;
            }

            .lux-sidebar
            .sv-reports-nav-link.active {
                color: #fff;
                background: rgba(
                    37, 99, 235, .22
                );
                border-radius: 12px;
            }

            .lux-mobile-nav
            .sv-reports-nav-link {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                gap: 3px;
                text-decoration: none;
                flex: 0 0 auto;
            }

            @media (max-width: 760px) {
                .lux-mobile-nav {
                    overflow-x: auto;
                    overflow-y: hidden;
                    justify-content: flex-start;
                    scrollbar-width: none;
                    -webkit-overflow-scrolling: touch;
                }

                .lux-mobile-nav::-webkit-scrollbar {
                    display: none;
                }

                .lux-mobile-nav > a {
                    flex: 0 0 68px !important;
                    min-width: 68px;
                }

                .lux-mobile-nav small {
                    font-size: 10px;
                    white-space: nowrap;
                }
            }

            @media print {
                .lux-sidebar,
                .lux-topbar,
                .lux-mobile-nav {
                    display: none !important;
                }
            }
        `;

        document.head.appendChild(style);
    }

    function integrateNavigation() {
        addNavigationStyles();

        addDesktopNavigation();
        addMobileNavigation();

        updateActiveNavigation();
    }

    function initializeNavigation() {
        integrateNavigation();

        /*
         * The shared app-shell may create its
         * navigation during DOMContentLoaded.
         * This second pass safely handles that.
         */
        window.requestAnimationFrame(
            integrateNavigation
        );
    }

    if (document.readyState === "loading") {
        document.addEventListener(
            "DOMContentLoaded",
            initializeNavigation,
            { once: true }
        );
    } else {
        initializeNavigation();
    }

    /*
    ===========================================
       PWA SERVICE WORKER REGISTRATION
    ===========================================
    */

    if ("serviceWorker" in navigator) {
        window.addEventListener(
            "load",
            async () => {
                try {
                    const registration =
                        await navigator
                            .serviceWorker
                            .register("./sw.js", {
                                scope: "./",
                                updateViaCache: "none"
                            });

                    console.log(
                        "SmartVehicle PWA ready:",
                        registration.scope
                    );

                    await registration.update();

                } catch (error) {
                    console.error(
                        "SmartVehicle PWA error:",
                        error
                    );
                }
            }
        );
    }

})();
