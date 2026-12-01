
import { supabase } from "./supabase-config.js";

const $ = id => document.getElementById(id);

const isAdminPage = window.location.pathname
    .split("/")
    .pop() === "admin.html";

const PAGE_SIZE = 10;

let currentUser = null;
let userPage = 0;
let searchText = "";
let searchTimer = null;
let selectionVersion = 0;
let listVersion = 0;

function showMessage(message) {
    if ($("portalMessage")) {
        $("portalMessage").textContent = message;
    }
}

function setText(id, value) {
    if ($(id)) {
        $(id).textContent = String(value);
    }
}

function formatDate(value) {
    if (!value) return "Not available";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? "Not available"
        : date.toLocaleDateString();
}

function createElement(tag, text, className = "") {
    const element = document.createElement(tag);
    element.textContent = String(text ?? "");

    if (className) element.className = className;

    return element;
}

async function countRecords(table) {
    const { count, error } = await supabase
        .from(table)
        .select("*", {
            count: "exact",
            head: true
        });

    if (error) throw error;

    return count ?? 0;
}

async function loadStatistics() {
    const tables = [
        "profiles",
        "vehicles",
        "services",
        "documents"
    ];

    const ids = [
        "adminUsers",
        "adminVehicles",
        "adminServices",
        "adminDocuments"
    ];

    const results = await Promise.allSettled(
        tables.map(table => countRecords(table))
    );

    results.forEach((result, index) => {
        if (result.status === "fulfilled") {
            setText(ids[index], result.value);
        } else {
            setText(ids[index], "N/A");
            console.error(
                "Count failed:",
                tables[index],
                result.reason
            );
        }
    });
}

function clearElement(id) {
    if ($(id)) $(id).replaceChildren();
}

function showEmpty(id, message) {
    clearElement(id);

    if ($(id)) {
        $(id).appendChild(
            createElement("p", message, "empty-state")
        );
    }
}

async function loadUsers() {
    const requestVersion = ++listVersion;

    const tbody = $("adminUserList");
    if (!tbody) return;

    tbody.replaceChildren();

    const loadingRow = document.createElement("tr");
    const loadingCell = createElement(
        "td",
        "Loading profiles..."
    );

    loadingCell.colSpan = 4;
    loadingRow.appendChild(loadingCell);
    tbody.appendChild(loadingRow);

    setText("userListStatus", "");

    try {
        let query = supabase
            .from("profiles")
            .select(
                "id, full_name, role, created_at",
                { count: "exact" }
            )
            .order("created_at", {
                ascending: false
            });

        if (searchText) {
            // Search by name or complete/partial UUID.
            // Sanitize PostgREST filter syntax.
            const safe = searchText.replace(
                /[%(),.*\\]/g,
                ""
            ).trim();

            if (safe) {
                query = query.or(
                    `full_name.ilike.%${safe}%,` +
                    `id::text.ilike.%${safe}%`
                );
            }
        }

        const start = userPage * PAGE_SIZE;

        const { data, count, error } = await query
            .range(start, start + PAGE_SIZE - 1);

        if (requestVersion !== listVersion) return;

        if (error) throw error;

        const users = data || [];
        const total = count ?? 0;

        tbody.replaceChildren();

        if (!users.length) {
            const row = document.createElement("tr");
            const cell = createElement(
                "td",
                "No profiles found."
            );

            cell.colSpan = 4;
            row.appendChild(cell);
            tbody.appendChild(row);
        }

        for (const user of users) {
            const row = document.createElement("tr");

            row.appendChild(createElement(
                "td",
                user.full_name || "Unnamed User"
            ));

            row.appendChild(createElement(
                "td",
                user.role || "user"
            ));

            row.appendChild(createElement(
                "td",
                formatDate(user.created_at)
            ));

            const actionCell = document.createElement("td");

            const button = createElement(
                "button",
                "View Details",
                "admin-view-btn"
            );

            button.type = "button";

            button.addEventListener("click", () => {
                loadSelectedUser(user);
            });

            actionCell.appendChild(button);
            row.appendChild(actionCell);
            tbody.appendChild(row);
        }

        const pages = Math.max(
            1,
            Math.ceil(total / PAGE_SIZE)
        );

        setText(
            "userPageInfo",
            `Page ${userPage + 1} of ${pages}`
        );

        setText(
            "userListStatus",
            `${total} profile(s) found`
        );

        $("previousUsers").disabled =
            userPage === 0;

        $("nextUsers").disabled =
            start + users.length >= total;

    } catch (error) {
        console.error("User list error:", error);

        tbody.replaceChildren();

        const row = document.createElement("tr");
        const cell = createElement(
            "td",
            "Unable to load users."
        );

        cell.colSpan = 4;
        row.appendChild(cell);
        tbody.appendChild(row);

        setText(
            "userListStatus",
            "Error: " + error.message
        );

        $("previousUsers").disabled = true;
        $("nextUsers").disabled = true;
    }
}

async function getUserRecords(table, userId) {
    const { data, error } = await supabase
        .from(table)
        .select("*")
        .eq("user_id", userId)
        .order("created_at", {
            ascending: false
        })
        .limit(100);

    if (error) throw error;

    return data || [];
}

function renderRecordCards(containerId, records, formatter) {
    const container = $(containerId);
    if (!container) return;

    container.replaceChildren();

    if (!records.length) {
        container.appendChild(
            createElement(
                "p",
                "No records found.",
                "empty-state"
            )
        );
        return;
    }

    for (const record of records) {
        const card = document.createElement("div");
        card.className = "admin-record";

        const details = formatter(record);

        for (const [label, value] of details) {
            const line = document.createElement("p");

            const strong = createElement(
                "strong",
                label + ": "
            );

            line.appendChild(strong);
            line.appendChild(
                document.createTextNode(
                    String(value ?? "N/A")
                )
            );

            card.appendChild(line);
        }

        container.appendChild(card);
    }
}

async function loadSelectedUser(user) {
    const requestVersion = ++selectionVersion;

    const panel = $("selectedUserPanel");
    panel.hidden = false;

    clearElement("selectedUserInfo");

    const info = $("selectedUserInfo");

    info.appendChild(
        createElement(
            "h3",
            user.full_name || "Unnamed User"
        )
    );

    info.appendChild(
        createElement("p", `Role: ${user.role}`)
    );

    info.appendChild(
        createElement("p", `User ID: ${user.id}`)
    );

    info.appendChild(
        createElement(
            "p",
            `Joined: ${formatDate(user.created_at)}`
        )
    );

    showEmpty("selectedVehicles", "Loading...");
    showEmpty("selectedServices", "Loading...");
    showEmpty("selectedDocuments", "Loading...");

    setText("selectedUserMessage", "");

    panel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    const sections = [
        {
            table: "vehicles",
            id: "selectedVehicles",
            format: v => [
                ["Vehicle Number", v.number],
                ["Type", v.type],
                ["Brand", v.brand],
                ["Model", v.model],
                ["Year", v.year],
                ["Mileage", v.mileage]
            ]
        },
        {
            table: "services",
            id: "selectedServices",
            format: s => [
                ["Service", s.type],
                ["Service Date", s.service_date],
                ["Mileage", s.mileage],
                ["Next Mileage", s.next_mileage],
                ["Cost", s.cost],
                ["Notes", s.notes]
            ]
        },
        {
            table: "documents",
            id: "selectedDocuments",
            format: d => [
                ["Document", d.type],
                ["Document Number", d.number],
                ["Expiry Date", d.expiry_date]
            ]
        }
    ];

    const results = await Promise.allSettled(
        sections.map(section =>
            getUserRecords(section.table, user.id)
        )
    );

    if (requestVersion !== selectionVersion) return;

    results.forEach((result, index) => {
        const section = sections[index];

        if (result.status === "fulfilled") {
            renderRecordCards(
                section.id,
                result.value,
                section.format
            );
        } else {
            console.error(
                section.table,
                result.reason
            );

            showEmpty(
                section.id,
                "Unable to load records: " +
                result.reason.message
            );
        }
    });

    setText(
        "selectedUserMessage",
        "Showing up to 100 recent records per category."
    );
}

async function loadPortal() {
    try {
        const {
            data: { user },
            error: authError
        } = await supabase.auth.getUser();

        if (authError || !user) {
            window.location.replace("login.html");
            return;
        }

        currentUser = user;

        const { data: profile, error: profileError } =
            await supabase
                .from("profiles")
                .select("full_name, role")
                .eq("id", user.id)
                .single();

        if (profileError || !profile) {
            throw new Error(
                "Your profile could not be loaded."
            );
        }

        const isAdmin = profile.role === "admin";

        if (isAdminPage && !isAdmin) {
            window.location.replace("index.html");
            return;
        }

        if (!isAdminPage && isAdmin) {
            window.location.replace("admin.html");
            return;
        }

        setText(
            "welcomeText",
            `Welcome, ${profile.full_name || user.email}!`
        );

        if (isAdminPage) {
            await loadStatistics();

            // Show admin content only after role check.
            $("adminContent").hidden = false;

            await loadUsers();

        } else {
            // Preserve compatibility with user-home.html.
            if ($("userContent")) {
                $("userContent").hidden = false;
            }

            const results = await Promise.allSettled([
                countRecords("vehicles"),
                countRecords("services"),
                countRecords("documents")
            ]);

            const ids = [
                "myVehicles",
                "myServices",
                "myDocuments"
            ];

            results.forEach((result, index) => {
                setText(
                    ids[index],
                    result.status === "fulfilled"
                        ? result.value
                        : "N/A"
                );
            });
        }

        showMessage("");

    } catch (error) {
        console.error("Portal error:", error);

        showMessage(
            "Unable to load dashboard: " +
            error.message
        );
    }
}

// Search users
$("adminSearch")?.addEventListener("input", event => {
    clearTimeout(searchTimer);

    searchTimer = setTimeout(() => {
        searchText = event.target.value.trim();
        userPage = 0;
        loadUsers();
    }, 350);
});

// Pagination
$("previousUsers")?.addEventListener("click", () => {
    if (userPage > 0) {
        userPage--;
        loadUsers();
    }
});

$("nextUsers")?.addEventListener("click", () => {
    userPage++;
    loadUsers();
});

// Refresh
$("refreshAdmin")?.addEventListener("click", async () => {
    const button = $("refreshAdmin");
    button.disabled = true;

    try {
        await Promise.all([
            loadStatistics(),
            loadUsers()
        ]);
    } finally {
        button.disabled = false;
    }
});

// Close selected user panel
$("closeUserPanel")?.addEventListener("click", () => {
    selectionVersion++;
    $("selectedUserPanel").hidden = true;
});

// Logout
$("portalLogout")?.addEventListener("click", async () => {
    const button = $("portalLogout");
    button.disabled = true;

    const { error } = await supabase.auth.signOut();

    if (error) {
        showMessage("Logout failed: " + error.message);
        button.disabled = false;
        return;
    }

    window.location.replace("login.html");
});

// Initialize
loadPortal();
