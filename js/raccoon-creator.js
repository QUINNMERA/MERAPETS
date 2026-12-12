
import { supabase } from "./supabase.js";

console.log("MeraPets: Raccoon Creator cargado");

const assetRoot = "assets/pets/raccoon/239 sin título/";

const saveButton = document.getElementById("save-raccoon");
const randomButton = document.getElementById("random-button");
const nameInput = document.getElementById("raccoon-name");
const saveMessage = document.getElementById("save-message");

const controls = {
    color: document.getElementById("color-select"),
    ears: document.getElementById("ears-select"),
    tail: document.getElementById("tail-select"),
    personality: document.getElementById("personality-select")
};

const layers = {
    tail: document.getElementById("raccoon-tail"),
    color: document.getElementById("raccoon-color"),
    ears: document.getElementById("raccoon-ears"),
    personality: document.getElementById("raccoon-personality"),
    lineart: document.getElementById("raccoon-lineart")
};

let isSaving = false;

// Nombres exactos de los archivos de colores.
const colorFiles = {
    gris: "23 gris.png",
    azul: "24 azul.png",
    verde: "25 verde.png",
    lila: "26 lila.png",
    rosa: "27 rosa.png"
};

// Archivos de orejas según color.
const earFiles = {
    caidas: {
        rosa: "38 cai-rosas.png",
        lila: "39 cai-moradas.png",
        verde: "40 cai-verdes.png",
        azul: "41 cai-azules.png",
        gris: "42 cai-grises.png"
    },
    peludas: {
        rosa: "33 pel-rosa.png",
        lila: "34 pel-lila.png",
        verde: "35 pel-verde.png",
        azul: "36 pel-azul.png",
        gris: "37 pel-grises.png"
    },
    polygon: {
        rosa: "28 pol-rosa.png",
        lila: "29 pol-lila.png",
        verde: "30 pol-verde.png",
        azul: "31 pol-azul.png",
        gris: "32 pol-gris.png"
    },
    puntiagudas: {
        rosa: "43 punt-rosas.png",
        lila: "44 punt-moradas.png",
        verde: "45 punt-verdes.png",
        azul: "46 punt-azules.png",
        gris: "47 punt-grises.png"
    }
};

// Archivos de colas según color.
const tailFiles = {
    largas: {
        rosa: "06 lar-rosa.png",
        lila: "07 lar-lila.png",
        verde: "08 lar-verde.png",
        azul: "09 lar-azul.png",
        gris: "10 lar-gris.png"
    },
    puntiagudas: {
        rosa: "43 punt-rosas.png",
        lila: "44 punt-moradas.png",
        verde: "45 punt-verdes.png",
        gris: "47 punt-grises.png",
        azul: "46 punt-azul.png"
    },
    simple: {
        rosa: "11 simp-rosa.png",
        lila: "12 simp-lila.png",
        verde: "13 simp-verde.png",
        azul: "14 simp-azul.png",
        gris: "15 simp-gris.png"
    }
};

function assetPath(...parts) {
    return assetRoot + parts
        .map(part => encodeURIComponent(part))
        .join("/");
}

function setLayer(image, path) {
    if (!image) return;

    image.style.display = "block";

    image.onerror = () => {
        console.error("No se encontró la imagen:", image.src);
        image.style.display = "none";
    };

    image.src = path;
}

function getAppearance() {
    const color = controls.color.value;
    const earsType = controls.ears.value;
    const tailType = controls.tail.value;

    return {
        color,
        ears: {
            type: earsType,
            asset: earFiles[earsType][color]
        },
        tail: {
            type: tailType,
            asset: tailFiles[tailType][color]
        },
        personality: controls.personality.value
    };
}

function updateRaccoon() {
    const appearance = getAppearance();

    setLayer(
        layers.tail,
        assetPath("colas", appearance.tail.type, appearance.tail.asset)
    );

    setLayer(
        layers.color,
        assetPath("colores", colorFiles[appearance.color])
    );

    setLayer(
        layers.ears,
        assetPath("orejas", appearance.ears.type, appearance.ears.asset)
    );

    setLayer(
        layers.personality,
        assetPath("personalidades", appearance.personality)
    );

    setLayer(
        layers.lineart,
        assetPath("22 lineart principal.png")
    );
}

function randomizeSelect(select) {
    if (!select) return;

    const options = Array.from(select.options)
        .filter(option => !option.disabled && option.value !== "");

    if (!options.length) return;

    const randomIndex = Math.floor(Math.random() * options.length);
    select.value = options[randomIndex].value;
}

function randomizeRaccoon() {
    randomizeSelect(controls.color);
    randomizeSelect(controls.ears);
    randomizeSelect(controls.tail);
    randomizeSelect(controls.personality);

    updateRaccoon();
}

Object.values(controls).forEach(control => {
    control.addEventListener("change", updateRaccoon);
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

    const { data: profile, error } = await supabase
        .from("profiles")
        .select("is_beta_tester")
        .eq("id", user.id)
        .single();

    if (error) throw error;

    if (!profile?.is_beta_tester) {
        saveMessage.textContent =
            "El Raccoon Creator está disponible solamente para beta testers.";

        randomButton.disabled = true;
        saveButton.disabled = true;
        nameInput.disabled = true;

        Object.values(controls).forEach(control => {
            control.disabled = true;
        });

        return false;
    }

    return true;
}

async function saveRaccoon() {
    if (isSaving) return;

    const name = nameInput.value.trim();

    if (!name) {
        saveMessage.textContent =
            "¡Tu mapache necesita un nombre!";

        nameInput.focus();
        return;
    }

    isSaving = true;
    saveButton.disabled = true;
    randomButton.disabled = true;
    saveMessage.textContent = "Guardando tu mapache...";

    try {
        const {
            data: { user },
            error: authError
        } = await supabase.auth.getUser();

        if (authError) throw authError;
        if (!user) throw new Error("Tu sesión expiró. Volvé a iniciar sesión.");

        // Comprobación beta nuevamente antes de guardar.
        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("is_beta_tester")
            .eq("id", user.id)
            .single();

        if (profileError) throw profileError;

        if (!profile?.is_beta_tester) {
            throw new Error("El Raccoon Creator está reservado para beta testers.");
        }

        const appearance = getAppearance();
        const now = new Date().toISOString();

        const { error: insertError } = await supabase
            .from("pets")
            .insert({
                id: crypto.randomUUID(),
                owner_id: user.id,
                name,
                slot: "raccoon",
                species: "raccoon",
                personality: appearance.personality.replace(/^\d+\s*/, "").replace(".png", ""),
                appearance,
                needs: {
                    hunger: 100,
                    energy: 100,
                    happiness: 100,
                    satisfaction: 100,
                    hygiene: 100
                },
                created_at: now,
                last_updated: now
            });

        if (insertError) throw insertError;

        saveMessage.textContent =
            "¡Tu mapache ya forma parte de MeraPets!";

        saveButton.textContent = "Mapache guardado";

    } catch (error) {
        console.error("Error guardando mapache:", error);

        saveMessage.textContent =
            "No se pudo guardar: " + error.message;

        saveButton.disabled = false;
        randomButton.disabled = false;
        isSaving = false;
    }
}

randomButton.addEventListener("click", randomizeRaccoon);
saveButton.addEventListener("click", saveRaccoon);

async function initialize() {
    randomButton.disabled = true;
    saveButton.disabled = true;

    try {
        saveMessage.textContent = "Comprobando acceso beta...";

        const allowed = await checkBetaAccess();

        if (!allowed) return;

        randomButton.disabled = false;
        saveButton.disabled = false;
        saveMessage.textContent = "";

        updateRaccoon();

    } catch (error) {
        console.error("Error iniciando Raccoon Creator:", error);

        saveMessage.textContent =
            "No se pudo abrir el creador: " + error.message;
    }
}

initialize();
