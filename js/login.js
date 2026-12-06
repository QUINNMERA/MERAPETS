
import { supabase } from "./supabase.js";

// ELEMENTOS HTML
const form = document.getElementById("auth-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const submitButton = document.getElementById("submit-button");
const switchButton = document.getElementById("switch-mode");
const logoutButton = document.getElementById("logout-button");
const message = document.getElementById("message");

let isRegistering = false;

function showMessage(text, type = "") {
    message.textContent = text;
    message.className = type;
}

function setMode(registering) {
    isRegistering = registering;

    submitButton.textContent = registering
        ? "Crear cuenta"
        : "Iniciar sesión";

    switchButton.textContent = registering
        ? "¿Ya tenés cuenta? Iniciá sesión"
        : "¿No tenés cuenta? Registrate";

    passwordInput.autocomplete = registering
        ? "new-password"
        : "current-password";

    showMessage("");
}

switchButton.addEventListener("click", () => {
    setMode(!isRegistering);
});

// BUSCAR EL FLAN Y REDIRIGIR
async function redirectUser() {
    const { data: { user }, error: userError } =
        await supabase.auth.getUser();

    if (userError || !user) {
        showMessage("No se pudo comprobar tu sesión.", "error");
        return;
    }

    const { data: flan, error } = await supabase
        .from("pets")
        .select("id")
        .eq("owner_id", user.id)
        .eq("species", "flan")
        .maybeSingle();

    if (error) {
        console.error("Error buscando Flan:", error);
        showMessage(
            "No se pudo comprobar tu Flan: " + error.message,
            "error"
        );
        return;
    }

    if (flan) {
        window.location.replace("field.html");
    } else {
        window.location.replace("flan-creator.html");
    }
}

// REGISTRO E INICIO DE SESIÓN
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = emailInput.value.trim();
    const password = passwordInput.value;

    submitButton.disabled = true;
    showMessage("Conectando...");

    try {
        if (isRegistering) {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: window.location.origin
                }
            });

            if (error) throw error;

            if (data.session) {
                await redirectUser();
            } else {
                showMessage(
                    "¡Cuenta creada! Revisá tu email para confirmar el registro.",
                    "success"
                );
            }

        } else {
            const { error } =
                await supabase.auth.signInWithPassword({
                    email,
                    password
                });

            if (error) throw error;

            await redirectUser();
        }

    } catch (error) {
        console.error("Error de autenticación:", error);
        showMessage(error.message, "error");

    } finally {
        submitButton.disabled = false;
    }
});

// CERRAR SESIÓN
logoutButton.addEventListener("click", async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
        showMessage(error.message, "error");
    } else {
        showMessage("Sesión cerrada.", "success");
        form.hidden = false;
        switchButton.hidden = false;
        logoutButton.hidden = true;
    }
});

// COMPROBAR SESIÓN EXISTENTE
async function initializeLogin() {
    const { data: { session }, error } =
        await supabase.auth.getSession();

    if (error) {
        showMessage(error.message, "error");
        return;
    }

    if (session) {
        await redirectUser();
    }
}

initializeLogin();
