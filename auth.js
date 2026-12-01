
import { supabase } from "./supabase-config.js";

const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const profileForm = document.getElementById("profileForm");
const logoutBtn = document.getElementById("logoutBtn");
const message = document.getElementById("authMessage");

// ================================
// MESSAGE HANDLING
// ================================

function showMessage(text, isError = false) {
    if (!message) return;

    message.textContent = text;
    message.style.color = isError ? "#dc2626" : "#166534";
}

function setBusy(form, busy) {
    if (!form) return;

    const button = form.querySelector(
        'button[type="submit"]'
    );

    if (button) {
        button.disabled = busy;
    }
}

// ================================
// GET CURRENT USER PROFILE
// ================================

async function getUserProfile(userId) {
    const { data, error } = await supabase
        .from("profiles")
        .select("id, full_name, role")
        .eq("id", userId)
        .maybeSingle();

    if (error) {
        throw new Error(
            "Unable to load profile: " + error.message
        );
    }

    if (!data) {
        throw new Error(
            "Your profile was not found. Please contact the administrator."
        );
    }

    return data;
}

// ================================
// REDIRECT BASED ON ROLE
// ================================

async function redirectUser(user) {
    const profile = await getUserProfile(user.id);

    if (profile.role === "admin") {
        window.location.replace("admin.html");
    } else {
        window.location.replace("index.html");
    }
}

// ================================
// REGISTER
// ================================

if (registerForm) {
    registerForm.addEventListener(
        "submit",
        async (event) => {
            event.preventDefault();

            const name = document
                .getElementById("registerName")
                .value.trim();

            const email = document
                .getElementById("registerEmail")
                .value.trim();

            const password = document
                .getElementById("registerPassword")
                .value;

            if (!name || !email || password.length < 8) {
                showMessage(
                    "Please enter valid details. Password must have at least 8 characters.",
                    true
                );
                return;
            }

            setBusy(registerForm, true);
            showMessage("Creating your account...");

            try {
                const { data, error } =
                    await supabase.auth.signUp({
                        email,
                        password,
                        options: {
                            data: {
                                full_name: name
                            }
                        }
                    });

                if (error) throw error;

                if (!data.user) {
                    throw new Error(
                        "Account could not be created."
                    );
                }

                // Email confirmation is OFF
                // A session should normally be returned.
                if (data.session) {
                    const { error: signOutError } =
                        await supabase.auth.signOut();

                    if (signOutError) {
                        throw signOutError;
                    }

                    registerForm.reset();

                    showMessage(
                        "Registration successful! You can now log in."
                    );

                    const link =
                        document.createElement("a");

                    link.href = "login.html";
                    link.textContent = "Go to Login";
                    link.style.display = "block";
                    link.style.marginTop = "12px";

                    if (message) {
                        message.appendChild(link);
                    }

                } else {
                    showMessage(
                        "Registration submitted. If email confirmation is enabled, check your email."
                    );
                }

            } catch (error) {
                console.error(
                    "Registration error:",
                    error
                );

                showMessage(
                    "Registration failed: " +
                    error.message,
                    true
                );

            } finally {
                setBusy(registerForm, false);
            }
        }
    );
}

// ================================
// LOGIN
// ================================

if (loginForm) {
    loginForm.addEventListener(
        "submit",
        async (event) => {
            event.preventDefault();

            const email = document
                .getElementById("loginEmail")
                .value.trim();

            const password = document
                .getElementById("loginPassword")
                .value;

            setBusy(loginForm, true);
            showMessage("Logging in...");

            try {
                const { data, error } =
                    await supabase.auth.signInWithPassword({
                        email,
                        password
                    });

                if (error) throw error;

                if (!data.user) {
                    throw new Error(
                        "Unable to authenticate user."
                    );
                }

                showMessage(
                    "Login successful. Opening dashboard..."
                );

                await redirectUser(data.user);

            } catch (error) {
                console.error(
                    "Login error:",
                    error
                );

                showMessage(
                    "Login failed: " + error.message,
                    true
                );

                setBusy(loginForm, false);
            }
        }
    );
}

// ================================
// LOAD PROFILE
// ================================

async function loadProfile() {
    if (!profileForm) return;

    profileForm.hidden = true;

    try {
        const {
            data: { user },
            error
        } = await supabase.auth.getUser();

        if (error || !user) {
            window.location.replace("login.html");
            return;
        }

        const profile =
            await getUserProfile(user.id);

        const emailElement =
            document.getElementById(
                "currentUserEmail"
            );

        const idElement =
            document.getElementById(
                "currentUserId"
            );

        const nameInput =
            document.getElementById(
                "profileName"
            );

        const emailInput =
            document.getElementById(
                "profileEmail"
            );

        if (emailElement) {
            emailElement.textContent =
                user.email || "";
        }

        if (idElement) {
            idElement.textContent = user.id;
        }

        if (nameInput) {
            nameInput.value =
                profile.full_name || "";
        }

        if (emailInput) {
            emailInput.value =
                user.email || "";
        }

        const backLink =
            document.querySelector(".back-link");

        if (backLink) {
            backLink.href =
                profile.role === "admin"
                    ? "admin.html"
                    : "index.html";
        }

        profileForm.hidden = false;

    } catch (error) {
        console.error(
            "Profile loading error:",
            error
        );

        showMessage(
            "Unable to load profile: " +
            error.message,
            true
        );
    }
}

// ================================
// UPDATE PROFILE
// ================================

if (profileForm) {
    profileForm.addEventListener(
        "submit",
        async (event) => {
            event.preventDefault();

            const name = document
                .getElementById("profileName")
                .value.trim();

            if (!name) {
                showMessage(
                    "Please enter your name.",
                    true
                );
                return;
            }

            setBusy(profileForm, true);

            try {
                const {
                    data: { user },
                    error: authError
                } = await supabase.auth.getUser();

                if (authError || !user) {
                    throw new Error(
                        "Please log in again."
                    );
                }

                const { error } = await supabase
                    .from("profiles")
                    .update({
                        full_name: name
                    })
                    .eq("id", user.id);

                if (error) throw error;

                showMessage(
                    "Profile updated successfully!"
                );

            } catch (error) {
                console.error(
                    "Profile update error:",
                    error
                );

                showMessage(
                    "Update failed: " +
                    error.message,
                    true
                );

            } finally {
                setBusy(profileForm, false);
            }
        }
    );
}

// ================================
// LOGOUT
// ================================

if (logoutBtn) {
    logoutBtn.addEventListener(
        "click",
        async () => {
            logoutBtn.disabled = true;

            try {
                const { error } =
                    await supabase.auth.signOut();

                if (error) throw error;

                window.location.replace(
                    "login.html"
                );

            } catch (error) {
                console.error(
                    "Logout error:",
                    error
                );

                showMessage(
                    "Logout failed: " +
                    error.message,
                    true
                );

                logoutBtn.disabled = false;
            }
        }
    );
}

// Load profile only on the profile page
if (profileForm) {
    loadProfile();
}
