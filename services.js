
import { supabase } from "./supabase-config.js";

const form = document.getElementById("serviceForm");
const vehicleSelect = document.getElementById("serviceVehicle");
const container = document.getElementById("serviceContainer");
const saveButton = form.querySelector('button[type="submit"]');

let currentUser = null;
let vehicles = [];
let services = [];

// Get an HTML element by ID
function field(id) {
    return document.getElementById(id);
}

// Safely add text to an HTML element
function addText(parent, tag, value) {
    const element = document.createElement(tag);
    element.textContent = String(value ?? "");
    parent.appendChild(element);
    return element;
}

// Load only the logged-in user's vehicles and services
async function loadData() {
    const [vehicleResult, serviceResult] = await Promise.all([
        supabase
            .from("vehicles")
            .select("id, number, model, mileage")
            .eq("user_id", currentUser.id),

        supabase
            .from("services")
            .select("*")
            .eq("user_id", currentUser.id)
    ]);

    if (vehicleResult.error) {
        throw vehicleResult.error;
    }

    if (serviceResult.error) {
        throw serviceResult.error;
    }

    vehicles = vehicleResult.data || [];
    services = serviceResult.data || [];

    // Sort by service_date (newest first)
    services.sort((a, b) =>
        String(b.service_date || "").localeCompare(
            String(a.service_date || "")
        )
    );

    // Clear vehicle dropdown
    vehicleSelect.replaceChildren();

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Select Vehicle";
    vehicleSelect.appendChild(placeholder);

    // Add the logged-in user's vehicles
    vehicles.forEach(vehicle => {
        const option = document.createElement("option");
        option.value = vehicle.id;
        option.textContent =
            `${vehicle.number} - ${vehicle.model}`;

        vehicleSelect.appendChild(option);
    });

    displayServices();
}

// Calculate service status using vehicle mileage
function getStatus(nextMileage, currentMileage) {
    const remaining =
        Number(nextMileage) - Number(currentMileage);

    if (remaining <= 0) {
        return {
            text: "Service Due!",
            css: "service-due"
        };
    }

    if (remaining <= 500) {
        return {
            text: `Service Soon - ${remaining} km left`,
            css: "service-soon"
        };
    }

    return {
        text: `${remaining} km remaining`,
        css: "service-good"
    };
}

// Display saved service records
function displayServices() {
    container.replaceChildren();

    if (!services.length) {
        addText(
            container,
            "p",
            "No service records added yet."
        );
        return;
    }

    services.forEach(service => {
        const vehicle = vehicles.find(
            v => v.id === service.vehicle_id
        );

        const card = document.createElement("div");
        card.className = "service-item";

        addText(card, "h3", service.type);

        addText(
            card,
            "p",
            `Vehicle: ${vehicle?.number || "Vehicle removed"}`
        );

        addText(
            card,
            "p",
            `Service Date: ${service.service_date}`
        );

        addText(
            card,
            "p",
            `Service Mileage: ${service.mileage} km`
        );

        addText(
            card,
            "p",
            `Next Service: ${service.next_mileage} km`
        );

        addText(
            card,
            "p",
            `Cost: Rs. ${Number(service.cost || 0).toFixed(2)}`
        );

        const status = getStatus(
            service.next_mileage,
            vehicle ? vehicle.mileage : service.mileage
        );

        const badge = addText(
            card,
            "span",
            status.text
        );

        badge.className =
            `service-status ${status.css}`;

        if (service.notes) {
            const notes = addText(
                card,
                "p",
                service.notes
            );

            notes.className = "service-notes";
        }

        const actions = document.createElement("div");
        actions.className = "service-actions";

        // Delete service button
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", async () => {
            if (!confirm("Delete this service record?")) {
                return;
            }

            deleteButton.disabled = true;

            try {
                const { error } = await supabase
                    .from("services")
                    .delete()
                    .eq("id", service.id)
                    .eq("user_id", currentUser.id);

                if (error) {
                    throw error;
                }

                await loadData();

            } catch (error) {
                console.error("Delete error:", error);

                alert(
                    "Delete failed: " + error.message
                );

                deleteButton.disabled = false;
            }
        });

        actions.appendChild(deleteButton);
        card.appendChild(actions);
        container.appendChild(card);
    });
}

// Save new service record
form.addEventListener("submit", async event => {
    event.preventDefault();

    if (!currentUser) {
        alert("Please log in first.");
        return;
    }

    const vehicleId = field("serviceVehicle").value;
    const type = field("serviceType").value;
    const serviceDate = field("serviceDate").value;

    const mileageInput = field("serviceMileage").value;
    const nextMileageInput = field("nextServiceMileage").value;
    const costInput = field("serviceCost").value;

    const mileage = Number(mileageInput);
    const nextMileage = Number(nextMileageInput);
    const cost = Number(costInput);

    const notes = field("serviceNotes").value.trim();

    // Validate form details
    if (
        !vehicles.some(v => v.id === vehicleId) ||
        !type ||
        !serviceDate ||
        mileageInput === "" ||
        nextMileageInput === "" ||
        costInput === "" ||
        !Number.isFinite(mileage) ||
        mileage < 0 ||
        !Number.isFinite(nextMileage) ||
        nextMileage <= mileage ||
        !Number.isFinite(cost) ||
        cost < 0
    ) {
        alert("Please enter valid service details.");
        return;
    }

    saveButton.disabled = true;

    try {
        const { error } = await supabase
            .from("services")
            .insert({
                user_id: currentUser.id,
                vehicle_id: vehicleId,
                type: type,

                // Correct Supabase column name
                service_date: serviceDate,

                mileage: mileage,
                next_mileage: nextMileage,
                cost: cost,
                notes: notes
            });

        if (error) {
            throw error;
        }

        form.reset();

        await loadData();

        alert("Service saved successfully!");

    } catch (error) {
        console.error("Save error:", error);

        alert(
            "Save failed: " + error.message
        );

    } finally {
        saveButton.disabled = false;
    }
});

// Check login and initialize services page
async function initializePage() {
    form.hidden = true;

    container.replaceChildren();

    addText(
        container,
        "p",
        "Loading services..."
    );

    try {
        const {
            data: { user },
            error
        } = await supabase.auth.getUser();

        if (error || !user) {
            window.location.replace("login.html");
            return;
        }

        currentUser = user;

        // Check whether this account is an admin
        const {
            data: profile,
            error: profileError
        } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();

        if (profileError) {
            throw profileError;
        }

        if (profile.role === "admin") {
            window.location.replace("admin.html");
            return;
        }

        // Load user's own data
        await loadData();

        form.hidden = false;

    } catch (error) {
        console.error("Initialization error:", error);

        container.replaceChildren();

        addText(
            container,
            "p",
            "Unable to load services: " + error.message
        );
    }
}

initializePage();
