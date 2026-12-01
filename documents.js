
import { supabase } from "./supabase-config.js";

const BUCKET = "vehicle-documents";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const form = document.getElementById("documentForm");
const vehicleSelect = document.getElementById("documentVehicle");
const container = document.getElementById("documentContainer");
const saveButton = form.querySelector('button[type="submit"]');

let currentUser = null;
let vehicles = [];
let documents = [];

function field(id) {
    return document.getElementById(id);
}

function addText(parent, tag, value) {
    const element = document.createElement(tag);
    element.textContent = String(value ?? "");
    parent.appendChild(element);
    return element;
}

function daysRemaining(dateString) {
    const expiry = new Date(dateString + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return Math.round((expiry - today) / 86400000);
}

async function loadData() {
    const [vehicleResult, documentResult] = await Promise.all([
        supabase.from("vehicles")
            .select("id, number, model")
            .eq("user_id", currentUser.id),

        supabase.from("documents")
            .select("*")
            .eq("user_id", currentUser.id)
    ]);

    if (vehicleResult.error) throw vehicleResult.error;
    if (documentResult.error) throw documentResult.error;

    vehicles = vehicleResult.data || [];
    documents = documentResult.data || [];

    vehicleSelect.replaceChildren();

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Select Vehicle";
    vehicleSelect.appendChild(placeholder);

    vehicles.forEach(vehicle => {
        const option = document.createElement("option");
        option.value = vehicle.id;
        option.textContent = `${vehicle.number} - ${vehicle.model}`;
        vehicleSelect.appendChild(option);
    });

    displayDocuments();
}

function displayDocuments() {
    container.replaceChildren();

    if (!documents.length) {
        addText(container, "p", "No documents added yet.");
        return;
    }

    documents.forEach(record => {
        const vehicle = vehicles.find(v => v.id === record.vehicle_id);

        const card = document.createElement("div");
        card.className = "document-item";

        addText(card, "h3", record.type);
        addText(card, "p", `Vehicle: ${vehicle?.number || "Vehicle removed"}`);
        addText(card, "p", `Document Number: ${record.number}`);
        addText(card, "p", `Expiry Date: ${record.expiry_date}`);

        const days = daysRemaining(record.expiry_date);
        const status = addText(card, "span", "");

        status.className = "document-status";

        if (days < 0) {
            status.textContent = "Expired";
            status.classList.add("status-expired");
        } else if (days <= 30) {
            status.textContent = days === 0
                ? "Expires Today"
                : `Expires in ${days} days`;
            status.classList.add("status-warning");
        } else {
            status.textContent = "Valid";
            status.classList.add("status-valid");
        }

        const actions = document.createElement("div");
        actions.className = "document-actions";

        const viewButton = document.createElement("button");
        viewButton.textContent = "View";
        viewButton.className = "view-btn";

        viewButton.addEventListener("click", async () => {
            if (!record.file_path) {
                alert("No uploaded file is available.");
                return;
            }

            viewButton.disabled = true;

            try {
                const { data, error } = await supabase.storage
                    .from(BUCKET)
                    .createSignedUrl(record.file_path, 60);

                if (error) throw error;

                window.open(data.signedUrl, "_blank", "noopener,noreferrer");

            } catch (error) {
                console.error(error);
                alert("Unable to open document: " + error.message);
            } finally {
                viewButton.disabled = false;
            }
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", async () => {
            if (!confirm("Delete this document?")) return;

            deleteButton.disabled = true;

            try {
                const { error: dbError } = await supabase
                    .from("documents")
                    .delete()
                    .eq("id", record.id)
                    .eq("user_id", currentUser.id);

                if (dbError) throw dbError;

                if (record.file_path) {
                    const { error: storageError } = await supabase.storage
                        .from(BUCKET)
                        .remove([record.file_path]);

                    if (storageError) {
                        console.warn("File cleanup failed:", storageError);
                        alert("Record deleted, but file cleanup needs attention.");
                    }
                }

                await loadData();

            } catch (error) {
                console.error(error);
                alert("Delete failed: " + error.message);
                deleteButton.disabled = false;
            }
        });

        actions.append(viewButton, deleteButton);
        card.appendChild(actions);
        container.appendChild(card);
    });
}

form.addEventListener("submit", async event => {
    event.preventDefault();

    if (!currentUser) return;

    const vehicleId = field("documentVehicle").value;
    const type = field("documentType").value;
    const number = field("documentNumber").value.trim();
    const expiryDate = field("expiryDate").value;
    const file = field("documentFile").files[0];

    if (!vehicles.some(v => v.id === vehicleId) ||
        !type || !number || !expiryDate || !file) {
        alert("Please complete all fields.");
        return;
    }

    const allowedTypes = [
        "application/pdf",
        "image/jpeg",
        "image/png"
    ];

    if (!allowedTypes.includes(file.type)) {
        alert("Only PDF, JPG and PNG files are allowed.");
        return;
    }

    if (file.size > MAX_FILE_SIZE) {
        alert("Maximum file size is 5 MB.");
        return;
    }

    saveButton.disabled = true;

    const extension = file.type === "application/pdf"
        ? "pdf"
        : file.type === "image/png" ? "png" : "jpg";

    const filePath =
        `${currentUser.id}/${crypto.randomUUID()}.${extension}`;

    let uploaded = false;

    try {
        const { error: uploadError } = await supabase.storage
            .from(BUCKET)
            .upload(filePath, file, {
                contentType: file.type,
                upsert: false
            });

        if (uploadError) throw uploadError;
        uploaded = true;

        const { error: insertError } = await supabase
            .from("documents")
            .insert({
                user_id: currentUser.id,
                vehicle_id: vehicleId,
                type,
                number,
                expiry_date: expiryDate,
                file_path: filePath
            });

        if (insertError) throw insertError;

        form.reset();
        await loadData();
        alert("Document saved successfully!");

    } catch (error) {
        console.error(error);

        if (uploaded) {
            const { error: cleanupError } = await supabase.storage
                .from(BUCKET)
                .remove([filePath]);

            if (cleanupError) {
                console.warn("Upload cleanup failed:", cleanupError);
            }
        }

        alert("Save failed: " + error.message);
    } finally {
        saveButton.disabled = false;
    }
});

async function initializePage() {
    form.hidden = true;
    addText(container, "p", "Loading documents...");

    try {
        const { data: { user }, error } = await supabase.auth.getUser();

        if (error || !user) {
            window.location.replace("login.html");
            return;
        }

        currentUser = user;

        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .single();

        if (profileError) throw profileError;

        if (profile.role === "admin") {
            window.location.replace("admin.html");
            return;
        }

        form.hidden = false;
        await loadData();

    } catch (error) {
        console.error(error);
        container.replaceChildren();
        addText(container, "p", "Unable to load documents: " + error.message);
    }
}

initializePage();
