
import { supabase } from "./supabase-config.js";

const form = document.getElementById("vehicleForm");
const container = document.getElementById("vehicleContainer");
const formTitle = document.getElementById("formTitle");
const saveBtn = document.getElementById("saveBtn");
const cancelBtn = document.getElementById("cancelBtn");

let currentUser = null;
let vehicles = [];
let editingId = null;

function field(id) {
    return document.getElementById(id);
}

function addText(parent, tag, text) {
    const element = document.createElement(tag);
    element.textContent = String(text ?? "");
    parent.appendChild(element);
}

function resetForm() {
    form.reset();
    editingId = null;
    formTitle.textContent = "Add New Vehicle";
    saveBtn.textContent = "Save Vehicle";
    cancelBtn.hidden = true;
}

async function loadVehicles() {
    const { data, error } = await supabase
        .from("vehicles")
        .select(
            "id, user_id, number, type, brand, model, year, mileage"
        )
        .eq("user_id", currentUser.id)
        .order("created_at", { ascending: false });

    if (error) throw error;

    vehicles = data || [];
    displayVehicles();
}

function displayVehicles() {
    container.replaceChildren();

    if (vehicles.length === 0) {
        addText(container, "p", "No vehicles added yet.");
        return;
    }

    vehicles.forEach(vehicle => {
        const card = document.createElement("div");
        card.className = "vehicle-item";

        addText(card, "h3", vehicle.number);

        [
            `Type: ${vehicle.type}`,
            `Brand: ${vehicle.brand}`,
            `Model: ${vehicle.model}`,
            `Year: ${vehicle.year}`,
            `Mileage: ${vehicle.mileage} km`
        ].forEach(detail => addText(card, "p", detail));

        const actions = document.createElement("div");
        actions.className = "vehicle-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => {
            editVehicle(vehicle.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => {
            removeVehicle(vehicle.id);
        });

        actions.append(editButton, deleteButton);
        card.appendChild(actions);
        container.appendChild(card);
    });
}

function editVehicle(id) {
    const vehicle = vehicles.find(v => v.id === id);
    if (!vehicle) return;

    editingId = id;

    field("vehicleNumber").value = vehicle.number;
    field("vehicleType").value = vehicle.type;
    field("vehicleBrand").value = vehicle.brand;
    field("vehicleModel").value = vehicle.model;
    field("vehicleYear").value = vehicle.year;
    field("vehicleMileage").value = vehicle.mileage;

    formTitle.textContent = "Edit Vehicle";
    saveBtn.textContent = "Update Vehicle";
    cancelBtn.hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
}

async function removeVehicle(id) {
    if (!currentUser) return;

    if (!confirm("Delete this vehicle?")) return;

    try {
        const { error } = await supabase
            .from("vehicles")
            .delete()
            .eq("id", id)
            .eq("user_id", currentUser.id);

        if (error) throw error;

        resetForm();
        await loadVehicles();

        alert("Vehicle deleted successfully!");

    } catch (error) {
        console.error(error);
        alert("Delete failed: " + error.message);
    }
}

form.addEventListener("submit", async event => {
    event.preventDefault();

    if (!currentUser) {
        alert("Please log in first.");
        return;
    }

    const number = field("vehicleNumber")
        .value.trim().toUpperCase();

    const type = field("vehicleType").value;
    const brand = field("vehicleBrand").value.trim();
    const model = field("vehicleModel").value.trim();

    const year = Number(field("vehicleYear").value);
    const mileage = Number(field("vehicleMileage").value);

    const currentYear = new Date().getFullYear();

    if (
        !number || !type || !brand || !model ||
        !Number.isInteger(year) ||
        year < 1900 ||
        year > currentYear + 1 ||
        !Number.isFinite(mileage) ||
        mileage < 0
    ) {
        alert("Please enter valid vehicle details.");
        return;
    }

    const duplicate = vehicles.some(vehicle =>
        vehicle.number === number &&
        vehicle.id !== editingId
    );

    if (duplicate) {
        alert("This vehicle number already exists.");
        return;
    }

    const vehicleData = {
        number,
        type,
        brand,
        model,
        year,
        mileage
    };

    saveBtn.disabled = true;

    try {
        if (editingId) {
            const { error } = await supabase
                .from("vehicles")
                .update(vehicleData)
                .eq("id", editingId)
                .eq("user_id", currentUser.id);

            if (error) throw error;

        } else {
            const { error } = await supabase
                .from("vehicles")
                .insert({
                    ...vehicleData,
                    user_id: currentUser.id
                });

            if (error) throw error;
        }

        resetForm();
        await loadVehicles();

        alert("Vehicle saved successfully!");

    } catch (error) {
        console.error(error);
        alert("Save failed: " + error.message);
    } finally {
        saveBtn.disabled = false;
    }
});

cancelBtn.addEventListener("click", resetForm);

async function initializePage() {
    form.hidden = true;
    addText(container, "p", "Checking your account...");

    try {
        const { data: { user }, error } =
            await supabase.auth.getUser();

        if (error || !user) {
            window.location.replace("login.html");
            return;
        }

        currentUser = user;

        const { data: profile, error: profileError } =
            await supabase
                .from("profiles")
                .select("role")
                .eq("id", user.id)
                .single();

        if (profileError || !profile) {
            throw new Error("Unable to verify your profile.");
        }

        if (profile.role === "admin") {
            window.location.replace("admin.html");
            return;
        }

        form.hidden = false;
        container.replaceChildren();

        await loadVehicles();

    } catch (error) {
        console.error(error);
        container.replaceChildren();
        addText(
            container,
            "p",
            "Unable to load vehicles: " + error.message
        );
    }
}

initializePage();
