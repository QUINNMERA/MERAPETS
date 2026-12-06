
import { supabase } from "./supabase.js";

console.log("MeraPets: Crocodile Maker cargado");

const assetRoot = "assets/pets/cocodrilo/";

const saveButton = document.getElementById("save-crocodile");
const randomButton = document.getElementById("random-button");
const nameInput = document.getElementById("crocodile-name");
const saveMessage = document.getElementById("save-message");

const controls = {
    color: document.getElementById("color-select"),

    // Estos cuatro selectores contienen las opciones de cada tipo de cola.
    // colorA corresponde a la cola albina.
    colorA: document.getElementById("color-a-select"),
    tailM: document.getElementById("tail-m-select"),
    tailSat: document.getElementById("tail-sat-select"),
    vdc: document.getElementById("vdc-select"),

    eyes: document.getElementById("eyes-select"),
    teeth: document.getElementById("teeth-select"),
    extra: document.getElementById("extra-select")
};

const layers = {
    body: document.getElementById("croc-body"),
    color: document.getElementById("croc-color"),

    // Cada una representa una variante alternativa de cola.
    colorA: document.getElementById("croc-color-a"),
    tailM: document.getElementById("croc-tail-m"),
    tailSat: document.getElementById("croc-tail-sat"),
    vdc: document.getElementById("croc-vdc"),

    eyes: document.getElementById("croc-eyes"),
    teeth: document.getElementById("croc-teeth"),
    extra: document.getElementById("croc-extra")
};

let currentUser = null;
let isSaving = false;

// Convierte los nombres de las carpetas en rutas válidas.
function assetPath(...parts) {
    return assetRoot + parts
        .map(part => encodeURIComponent(part))
        .join("/");
}

function setLayer(image, path) {
    if (!image) return;

    if (!path) {
        image.removeAttribute("src");
        image.style.display = "none";
        return;
    }

    image.style.display = "block";

    image.onerror = () => {
        console.error("No se encontró el recurso:", path);
        image.style.display = "none";
    };

    image.src = path;
}

function hideAllTails() {
    setLayer(layers.colorA, null);
    setLayer(layers.tailM, null);
    setLayer(layers.tailSat, null);
    setLayer(layers.vdc, null);
}

// Detecta el color seleccionado usando el valor o el texto de la opción.
function getColorType() {
    const option = controls.color.selectedOptions[0];

    const selected = (
        controls.color.value + " " + (option?.textContent || "")
    ).toLowerCase();

    if (
        selected.includes("albino") ||
        selected.includes("color a") ||
        selected === "a" ||
        selected.includes("a.png")
    ) {
        return "albino";
    }

    if (
        selected.includes("melanismo") ||
        selected.includes("melanism") ||
        selected === "m" ||
        selected.includes("m.png")
    ) {
        return "melanismo";
    }

    if (
        selected.includes("satán") ||
        selected.includes("satan") ||
        selected.includes("sat")
    ) {
        return "satan";
    }

    if (
        selected.includes("verde") ||
        selected.includes("green") ||
        selected.includes("vdc")
    ) {
        return "verde";
    }

    return null;
}

// Devuelve el selector y la capa correspondientes al color.
function getTailForColor(colorType) {
    const tailOptions = {
        verde: {
            control: controls.vdc,
            layer: layers.vdc,
            folder: "vdc",
            key: "vdc"
        },

        satan: {
            control: controls.tailSat,
            layer: layers.tailSat,
            folder: "colas Sat",
            key: "tail_sat"
        },

        melanismo: {
            control: controls.tailM,
            layer: layers.tailM,
            folder: "colas M",
            key: "tail_m"
        },

        albino: {
            control: controls.colorA,
            layer: layers.colorA,
            folder: "a",
            key: "tail_a"
        }
    };

    return tailOptions[colorType] || null;
}

function getAppearance() {
    const colorType = getColorType();
    const tail = getTailForColor(colorType);

    return {
        color: controls.color.value,
        color_type: colorType,

        tail: tail ? {
            variant: tail.key,
            file: tail.control?.value || null
        } : null,

        eyes: controls.eyes.value,
        teeth: controls.teeth.value,
        extra: controls.extra.value || null
    };
}

function updateCrocodile() {
    const colorType = getColorType();
    const tail = getTailForColor(colorType);

    setLayer(layers.body, assetPath("base", "cuerpo.png"));

    // Capa del color elegido.
    setLayer(
        layers.color,
        controls.color.value
            ? assetPath("color", controls.color.value)
            : null
    );

    // Primero ocultamos todas las colas.
    hideAllTails();

    // Después mostramos solamente la cola compatible con el color.
    if (tail && tail.control?.value) {
        setLayer(
            tail.layer,
            assetPath("color", tail.folder, tail.control.value)
        );
    }

    setLayer(
        layers.eyes,
        controls.eyes.value
            ? assetPath("base", "Ojos", controls.eyes.value)
            : null
    );

    setLayer(
        layers.teeth,
        controls.teeth.value
            ? assetPath("base", "diente", controls.teeth.value)
            : null
    );

    setLayer(
        layers.extra,
        controls.extra.value
            ? assetPath("base", "extra", controls.extra.value)
            : null
    );
}

// Selecciona una opción aleatoria, ignorando opciones vacías.
function randomizeSelect(select) {
    if (!select || select.disabled) return;

    const options = Array.from(select.options).filter(option =>
        !option.disabled && option.value !== ""
    );

    if (options.length === 0) return;

    const randomOption = options[
        Math.floor(Math.random() * options.length)
    ];

    select.value = randomOption.value;
}

function randomizeCrocodile() {
    randomizeSelect(controls.color);

    // Primero identificamos el color aleatorio.
    const colorType = getColorType();
    const tail = getTailForColor(colorType);

    // Elegimos únicamente una cola compatible.
    if (tail) {
        randomizeSelect(tail.control);
    }

    randomizeSelect(controls.eyes);
    randomizeSelect(controls.teeth);
    randomizeSelect(controls.extra);

    updateCrocodile();
}

// Escuchamos los cambios una sola vez.
Object.values(controls).forEach(control => {
    if (control) {
        control.addEventListener("change", updateCrocodile);
    }
});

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

    currentUser = user;

    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("is_beta_tester")
        .eq("id", user.id)
        .single();

    if (profileError) {
        console.error("Error leyendo profiles:", profileError);

        throw new Error(
            "No se pudo comprobar tu acceso beta. " +
            "Revisá que exista la tabla profiles y que tu perfil esté creado."
        );
    }

    if (!profile?.is_beta_tester) {
        saveMessage.textContent =
            "El Crocodile Maker está disponible solamente para beta testers.";

        randomButton.disabled = true;
        saveButton.disabled = true;

        Object.values(controls).forEach(control => {
            if (control) control.disabled = true;
        });

        return false;
    }

    return true;
}

async function saveCrocodile() {
    if (isSaving) return;

    const name = nameInput.value.trim();

    if (!name) {
        saveMessage.textContent =
            "¡Tu cocodrilo necesita un nombre!";

        nameInput.focus();
        return;
    }

    const appearance = getAppearance();

    if (!appearance.color_type) {
        saveMessage.textContent =
            "No pude reconocer el color seleccionado. Revisá las opciones del selector.";

        return;
    }

    if (!appearance.tail?.file) {
        saveMessage.textContent =
            "Elegí una cola para el color seleccionado.";

        return;
    }

    isSaving = true;
    saveButton.disabled = true;
    randomButton.disabled = true;

    saveMessage.textContent = "Guardando tu cocodrilo...";

    try {
        const {
            data: { user },
            error: authError
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
            throw new Error(
                "Tu sesión expiró. Volvé a iniciar sesión."
            );
        }

        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("is_beta_tester")
            .eq("id", user.id)
            .single();

        if (profileError) throw profileError;

        if (!profile?.is_beta_tester) {
            throw new Error(
                "El Crocodile Maker está reservado para beta testers."
            );
        }

        const now = new Date().toISOString();

        const { error: insertError } = await supabase
            .from("pets")
            .insert({
                id: crypto.randomUUID(),
                owner_id: user.id,
                name,
                slot: "crocodile",
                species: "crocodile",
                personality: appearance.eyes,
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
            "¡Tu cocodrilo ya forma parte de MeraPets! Todavía falta habilitar su apariencia en la pradera.";

        saveButton.textContent = "Cocodrilo guardado";

    } catch (error) {
        console.error("Error guardando cocodrilo:", error);

        saveMessage.textContent =
            "No se pudo guardar: " + error.message;

        saveButton.disabled = false;
        randomButton.disabled = false;
        isSaving = false;
    }
}

randomButton.addEventListener("click", randomizeCrocodile);
saveButton.addEventListener("click", saveCrocodile);

async function initialize() {
    try {
        randomButton.disabled = true;
        saveButton.disabled = true;

        saveMessage.textContent = "Comprobando acceso beta...";

        const allowed = await checkBetaAccess();

        if (!allowed) return;

        randomButton.disabled = false;
        saveButton.disabled = false;

        saveMessage.textContent = "";

        updateCrocodile();

    } catch (error) {
        console.error("Error iniciando Crocodile Maker:", error);

        saveMessage.textContent =
            "No se pudo abrir el creador: " + error.message;
    }
}

initialize();
