import { supabase } from "./supabase.js";

console.log("MeraPets: Crocodile Maker cargado");

const assetRoot = "assets/pets/cocodrilo/";
const saveButton = document.getElementById("save-crocodile");
const randomButton = document.getElementById("random-button");
const nameInput = document.getElementById("crocodile-name");
const saveMessage = document.getElementById("save-message");

const controls = {
    color: document.getElementById("color-select"),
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

// Codifica nombres con espacios y tildes sin alterar las carpetas.
function assetPath(...parts) {
    return assetRoot + parts.map(part => encodeURIComponent(part)).join("/");
}

function setLayer(image, path) {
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

function getAppearance() {
    return {
        color: controls.color.value,
        color_a: controls.colorA.value,
        tail_m: controls.tailM.value,
        tail_sat: controls.tailSat.value,
        vdc: controls.vdc.value,
        eyes: controls.eyes.value,
        teeth: controls.teeth.value,
        extra: controls.extra.value || null
    };
}

function updateCrocodile() {
    const appearance = getAppearance();

    setLayer(layers.body, assetPath("base", "cuerpo.png"));
    setLayer(layers.color, assetPath("color", appearance.color));
    setLayer(layers.colorA, assetPath("color", "a", appearance.color_a));
    setLayer(layers.tailM, assetPath("color", "colas M", appearance.tail_m));
    setLayer(layers.tailSat, assetPath("color", "colas Sat", appearance.tail_sat));
    setLayer(layers.vdc, assetPath("color", "vdc", appearance.vdc));
    setLayer(layers.eyes, assetPath("base", "Ojos", appearance.eyes));
    setLayer(layers.teeth, assetPath("base", "diente", appearance.teeth));

    if (appearance.extra) {
        setLayer(layers.extra, assetPath("base", "extra", appearance.extra));
    } else {
        setLayer(layers.extra, null);
    }
}

function randomizeSelect(select) {
    const options = Array.from(select.options);
    select.selectedIndex = Math.floor(Math.random() * options.length);
}

Object.entries(controls).forEach(([name, control]) => {
    if (!control) {
        console.error(
            `No se encontró el selector "${name}". Revisá su ID en crocodile-creator.html`
        );
        return;
    }

    control.addEventListener("change", updateCrocodile);
});

async function checkBetaAccess() {
    const { data: { user }, error: authError } = await supabase.auth.getUser();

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
        throw new Error(
            "No se pudo comprobar tu acceso beta. Revisá que exista la tabla profiles, " +
            queTienePerfil(profileError)
        );
    }

    if (!profile?.is_beta_tester) {
        saveMessage.textContent = "El Crocodile Maker está disponible solamente para beta testers.";
        randomButton.disabled = true;
        saveButton.disabled = true;
        document.querySelectorAll(".options-section select").forEach(select => {
            select.disabled = true;
        });
        return false;
    }

    return true;
}

function queTienePerfil(error) {
    console.error("Error leyendo profiles:", error);
    return "y que tu cuenta tenga un perfil creado con permiso de lectura.";
}

async function saveCrocodile() {
    if (isSaving) return;

    const name = nameInput.value.trim();
    if (!name) {
        saveMessage.textContent = "¡Tu cocodrilo necesita un nombre!";
        nameInput.focus();
        return;
    }

    isSaving = true;
    saveButton.disabled = true;
    randomButton.disabled = true;
    saveMessage.textContent = "Guardando tu cocodrilo...";

    try {
        // Revalidar la sesión y el permiso antes de guardar.
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) throw authError;
        if (!user) throw new Error("Tu sesión expiró. Volvé a iniciar sesión.");

        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("is_beta_tester")
            .eq("id", user.id)
            .single();

        if (profileError) throw profileError;
        if (!profile?.is_beta_tester) {
            throw new Error("El Cocodrilo está reservado para beta testers.");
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
                personality: null,
                appearance: getAppearance(),
                needs: {
                    hunger: 100,
                    satisfaction: 100
                },
                created_at: now,
                last_updated: now
            });

        if (insertError) throw insertError;

        saveMessage.textContent = "¡Tu cocodrilo ya forma parte de MeraPets! Todavía falta habilitar su apariencia en la pradera.";
        saveButton.textContent = "Cocodrilo guardado";

    } catch (error) {
        console.error("Error guardando cocodrilo:", error);
        saveMessage.textContent = "No se pudo guardar: " + error.message;
        saveButton.disabled = false;
        randomButton.disabled = false;
        isSaving = false;
    }
}

Object.values(controls).forEach(select => {
    select.addEventListener("change", updateCrocodile);
});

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
        saveMessage.textContent = "No se pudo abrir el creador: " + error.message;
    }
}

initialize();
