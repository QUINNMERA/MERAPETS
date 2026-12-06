
import { supabase } from "./supabase.js";

console.log("MeraPets: Kiwi Maker cargado");

const assetRoot = "assets/pets/Kiwi/";

const saveButton = document.getElementById("save-kiwi");
const randomButton = document.getElementById("random-button");
const nameInput = document.getElementById("kiwi-name");
const saveMessage = document.getElementById("save-message");

const controls = {
    plumage: document.getElementById("plumage-select"),
    fleco: document.getElementById("fleco-select"),
    personality: document.getElementById("personality-select"),
    beak: document.getElementById("beak-select")
};

const layers = {
    plumage: document.getElementById("kiwi-plumage"),
    base: document.getElementById("kiwi-base"),
    fleco: document.getElementById("kiwi-fleco"),
    personality: document.getElementById("kiwi-personality"),
    beak: document.getElementById("kiwi-beak")
};

// Rutas de los recursos
const assets = {
    plumage: {
        chimera: "base/Plumaje/chimera.png",
        choco: "base/Plumaje/choco.png",
        frutilla: "base/Plumaje/frutilla.png",
        menta: "base/Plumaje/menta.png",
        vainilla: "base/Plumaje/vainilla.png"
    },

    base: "base/Capa 5.png",

    fleco: {
        cejas: "base/fleco/cejas.png",
        firulete: "base/fleco/firulete.png",
        fleco: "base/fleco/fleco.png",
        sonrojao: "base/fleco/sonrojao.png"
    },

    personality: {
        chimera: "Personalidad/chimera.png",
        diva: "Personalidad/diva.png",
        flojo: "Personalidad/flojo.png",
        forro: "Personalidad/forro.png",
        sensible: "Personalidad/sensible.png",
        serio: "Personalidad/serio.png",
        silly: "Personalidad/silly.png"
    },

    beak: {
        enorme: "pico/enorme.png",
        largo: "pico/largo.png",
        medio: "pico/medio.png"
    }
};

let isSaving = false;
let isBetaTester = false;

// Construye la ruta completa de cada imagen
function assetPath(path) {
    return assetRoot + path
        .split("/")
        .map(encodeURIComponent)
        .join("/");
}

// Coloca una imagen en su capa correspondiente
function setLayer(image, path) {
    if (!image || !path) return;

    image.onerror = () => {
        console.error("No se encontró el recurso:", path);
        image.style.display = "none";
    };

    image.onload = () => {
        image.style.display = "block";
    };

    image.src = assetPath(path);
}

// Actualiza la apariencia del Kiwi
function updateKiwi() {
    setLayer(
        layers.plumage,
        assets.plumage[controls.plumage.value]
    );

    setLayer(
        layers.base,
        assets.base
    );

    setLayer(
        layers.fleco,
        assets.fleco[controls.fleco.value]
    );

    setLayer(
        layers.personality,
        assets.personality[controls.personality.value]
    );

    setLayer(
        layers.beak,
        assets.beak[controls.beak.value]
    );
}

// Guarda la apariencia seleccionada
function getAppearance() {
    return {
        plumage: controls.plumage.value,
        base_asset: assets.base,
        fleco: controls.fleco.value,
        personality: controls.personality.value,
        beak: controls.beak.value
    };
}

// Selecciona una opción aleatoria
function randomizeSelect(select) {
    if (!select || select.disabled) return;

    const options = Array.from(select.options)
        .filter(option => !option.disabled && option.value);

    if (!options.length) return;

    select.value = options[
        Math.floor(Math.random() * options.length)
    ].value;
}

// Aleatoriza todas las características
function randomizeKiwi() {
    Object.values(controls).forEach(randomizeSelect);
    updateKiwi();
}

// Detecta cambios en los selectores
Object.values(controls).forEach(control => {
    if (control) {
        control.addEventListener("change", updateKiwi);
    }
});

// Comprueba si el usuario tiene acceso beta
async function checkBetaAccess() {
    const {
        data: { user },
        error: authError
    } = await supabase.auth.getUser();

    if (authError) throw authError;

    if (!user) {
        window.location.replace("index.html");
        return false;
    }

    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("is_beta_tester")
        .eq("id", user.id)
        .single();

    if (profileError) throw profileError;

    isBetaTester = Boolean(profile?.is_beta_tester);

    if (!isBetaTester) {
        saveMessage.textContent =
            "El Kiwi Maker está disponible solamente para beta testers.";

        saveButton.disabled = true;
        randomButton.disabled = true;

        Object.values(controls).forEach(control => {
            control.disabled = true;
        });

        return false;
    }

    return true;
}

// Guarda el Kiwi en Supabase
async function saveKiwi() {
    if (isSaving) return;

    const name = nameInput.value.trim();

    if (!name) {
        saveMessage.textContent = "¡Tu Kiwi necesita un nombre!";
        nameInput.focus();
        return;
    }

    const appearance = getAppearance();

    isSaving = true;
    saveButton.disabled = true;
    randomButton.disabled = true;

    saveMessage.textContent = "Guardando tu Kiwi...";

    try {
        const {
            data: { user },
            error: authError
        } = await supabase.auth.getUser();

        if (authError) throw authError;
        if (!user) throw new Error("Tu sesión expiró.");

        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("is_beta_tester")
            .eq("id", user.id)
            .single();

        if (profileError) throw profileError;

        if (!profile?.is_beta_tester) {
            throw new Error(
                "El Kiwi Maker está reservado para beta testers."
            );
        }

        const now = new Date().toISOString();

        const { error: insertError } = await supabase
            .from("pets")
            .insert({
                id: crypto.randomUUID(),
                owner_id: user.id,
                name,
                slot: "kiwi",
                species: "kiwi",
                personality: controls.personality.value,
                appearance,
                needs: {
                    hunger: 100,
                    satisfaction: 100
                },
                created_at: now,
                last_updated: now
            });

        if (insertError) throw insertError;

        saveMessage.textContent =
            "¡Tu Kiwi ya forma parte de MeraPets!";

        saveButton.textContent = "Kiwi guardado";

    } catch (error) {
        console.error("Error guardando Kiwi:", error);

        saveMessage.textContent =
            "No se pudo guardar: " + error.message;

        saveButton.disabled = false;
        randomButton.disabled = false;
        isSaving = false;
    }
}

// Eventos de los botones
randomButton.addEventListener("click", randomizeKiwi);
saveButton.addEventListener("click", saveKiwi);

// Inicialización del creador
async function initialize() {
    try {
        saveButton.disabled = true;
        randomButton.disabled = true;

        saveMessage.textContent = "Comprobando acceso beta...";

        const allowed = await checkBetaAccess();

        if (!allowed) return;

        saveButton.disabled = false;
        randomButton.disabled = false;

        saveMessage.textContent = "";

        updateKiwi();

    } catch (error) {
        console.error("Error iniciando Kiwi Maker:", error);

        saveMessage.textContent =
            "No se pudo abrir el creador: " + error.message;
    }
}

initialize();
