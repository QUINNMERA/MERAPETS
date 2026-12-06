
import { supabase } from "./supabase.js";

console.log("MeraPets: Bunny Maker cargado");

const assetRoot = "assets/pets/bnuy/";

const saveButton = document.getElementById("save-bunny");
const randomButton = document.getElementById("random-button");
const nameInput = document.getElementById("bunny-name");
const saveMessage = document.getElementById("save-message");

const controls = {
    color: document.getElementById("color-select"),
    personality: document.getElementById("personality-select"),
    earType: document.getElementById("ear-type-select"),
    earVariant: document.getElementById("ear-variant-select")
};

const layers = {
    base: document.getElementById("bunny-base"),
    color: document.getElementById("bunny-color"),
    colorLineart: document.getElementById("bunny-color-lineart"),
    ears: document.getElementById("bunny-ears"),
    earsLineart: document.getElementById("bunny-ears-lineart"),
    personality: document.getElementById("bunny-personality")
};

let isSaving = false;

// Colores simples y colores con capas adicionales.
const colorAssets = {
    blanco: {
        files: ["colores/blanco.png"]
    },

    mononejo: {
        files: ["colores/mononejo.png"]
    },

    negro: {
        files: ["colores/negro.png"]
    },

    male: {
        files: [
            "colores/male/Capa 1.png",
            "colores/male/Capa 2.png"
        ]
    },

    jirai: {
        files: [
            "colores/jirai/Capa 3.png",
            "colores/jirai/Capa 4.png"
        ]
    },

    caramelo: {
        files: [
            "colores/caramelo/Capa 5.png",
            "colores/caramelo/Capa 6.png"
        ]
    },

    kanna: {
        files: [
            "colores/kanna/Capa 7.png",
            "colores/kanna/Capa 8.png"
        ]
    }
};

// Variantes disponibles según la estructura real del ZIP.
// Cada variante contiene sus capas de imagen.
const earAssets = {
    caidas: {
        blanco: [
            "orejas caidas/blanco/Capa 9.png",
            "orejas caidas/blanco/caídas.png"
        ],

        mononejo: [
            "orejas caidas/mononejo/Capa 10.png",
            "orejas caidas/mononejo/caídas.png"
        ],

        emo: [
            "orejas caidas/emo/Capa 11.png",
            "orejas caidas/emo/caídas.png"
        ],

        male: [
            "orejas caidas/male/Capa 12.png",
            "orejas caidas/male/caídas.png"
        ],

        jirai: [
            "orejas caidas/jirai/Capa 13.png",
            "orejas caidas/jirai/caídas.png"
        ],

        caramelo: [
            "orejas caidas/caramelo/Capa 14.png",
            "orejas caidas/caramelo/caídas.png"
        ],

        kannanejo: [
            "orejas caidas/kannanejo/Capa 15.png",
            "orejas caidas/kannanejo/caídas.png"
        ]
    },

    minilop: {
        negro: {
            "clásico": [
                "orejas minilop/negro/clásico/Capa 16.png",
                "orejas minilop/negro/clásico/caídas.png"
            ],
            jirai: [
                "orejas minilop/negro/jirai/Capa 17.png",
                "orejas minilop/negro/jirai/caídas.png"
            ]
        },

        verde: {
            "clásico": [
                "orejas minilop/verde/clásico/Capa 18.png"
            ]
        },

        jirai: {
            "clásico": [
                "orejas minilop/jirai/clásico/Capa 19.png",
                "orejas minilop/jirai/clásico/caídas.png"
            ],
            jirai: [
                "orejas minilop/jirai/jirai/Capa 20.png",
                "orejas minilop/jirai/jirai/caídas.png"
            ]
        },

        caneluy: {
            machape: [
                "orejas minilop/caneluy/machape/Capa 21.png",
                "orejas minilop/caneluy/machape/caídas.png"
            ],
            "clásico": [
                "orejas minilop/caneluy/clásico/Capa 22.png",
                "orejas minilop/caneluy/clásico/caídas.png"
            ]
        },

        celeste: {
            "clásico": [
                "orejas minilop/celeste/Capa 23.png",
                "orejas minilop/celeste/caídas.png"
            ]
        }
    },

    pequenas: {
        blanco: ["orejas pequeñas/blanco.png"],
        negro: ["orejas pequeñas/negro.png"],
        celeste: ["orejas pequeñas/celeste.png"],
        verde: ["orejas pequeñas/verde.png"],
        rosa: ["orejas pequeñas/rosa.png"],
        caramelo: ["orejas pequeñas/caramelo.png"],
        lineart: ["orejas pequeñas/pequeñas.png"]
    },

    normales: {
        rosao: ["orejas normales/rosao.png"],
        celeste: ["orejas normales/celeste.png"],
        negro: ["orejas normales/negro.png"],
        blanco: ["orejas normales/blanco.png"],
        caramelo: ["orejas normales/caramelo.png"],
        verde: ["orejas normales/verde.png"],
        malenejo: ["orejas normales/malenejo.png"],
        lineart: ["orejas normales/normales.png"]
    }
};

const personalityAssets = {
    forro: "personalidades/forro.png",
    flojo: "personalidades/flojo.png",
    serio: "personalidades/serio.png",
    sensible: "personalidades/sensible.png",
    diva: "personalidades/diva.png",
    silly: "personalidades/silly.png"
};

// Compatibilidad de colores del cuerpo con las carpetas de orejas.
// Las variantes con nombres propios se mantienen como variantes especiales.
const earColorCompatibility = {
    caidas: {
        blanco: "blanco",
        mononejo: "mononejo",
        negro: "emo",
        male: "male",
        jirai: "jirai",
        caramelo: "caramelo",
        kanna: "kannanejo"
    },

    minilop: {
        negro: "negro",
        jirai: "jirai"
    },

    pequenas: {
        blanco: "blanco",
        mononejo: "blanco",
        negro: "negro",
        male: "negro",
        jirai: "verde",
        caramelo: "caramelo",
        kanna: "rosa"
    },

    normales: {
        blanco: "blanco",
        mononejo: "blanco",
        negro: "negro",
        male: "malenejo",
        jirai: "verde",
        caramelo: "caramelo",
        kanna: "rosao"
    }
};

function assetPath(path) {
    return assetRoot + path
        .split("/")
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

    image.src = assetPath(path);
}

function setLayerFromFiles(image, files) {
    if (!image) return;

    if (!files || files.length === 0) {
        setLayer(image, null);
        return;
    }

    setLayer(image, files[files.length - 1]);
}

function getAvailableEarVariants() {
    const type = controls.earType.value;
    const color = controls.color.value;

    const compatibility = earColorCompatibility[type];
    const folderKey = compatibility?.[color];

    if (!folderKey) return [];

    if (type === "minilop") {
        const variants = earAssets.minilop[folderKey];

        if (!variants) return [];

        return Object.keys(variants);
    }

    if (type === "caidas") {
        return earAssets.caidas[folderKey] ? [folderKey] : [];
    }

    if (type === "pequenas" || type === "normales") {
        return earAssets[type][folderKey] ? [folderKey] : [];
    }

    return [];
}

function updateEarOptions() {
    const variants = getAvailableEarVariants();

    controls.earVariant.innerHTML = "";

    if (variants.length === 0) {
        const option = document.createElement("option");
        option.value = "";
        option.textContent = "No disponible para este color";
        controls.earVariant.appendChild(option);
        controls.earVariant.disabled = true;
        updateBunny();
        return;
    }

    controls.earVariant.disabled = false;

    variants.forEach(variant => {
        const option = document.createElement("option");
        option.value = variant;
        option.textContent =
            variant.charAt(0).toUpperCase() + variant.slice(1);

        controls.earVariant.appendChild(option);
    });

    updateBunny();
}

function getEarFiles() {
    const type = controls.earType.value;
    const color = controls.color.value;
    const variant = controls.earVariant.value;

    const compatibility = earColorCompatibility[type];
    const folderKey = compatibility?.[color];

    if (!folderKey || !variant) return [];

    if (type === "caidas") {
        return earAssets.caidas[folderKey] || [];
    }

    if (type === "minilop") {
        return earAssets.minilop[folderKey]?.[variant] || [];
    }

    return earAssets[type]?.[folderKey] || [];
}

function updateBunny() {
    const color = controls.color.value;
    const personality = controls.personality.value;

    setLayer(layers.base, "base.png");

    const colorFiles = colorAssets[color]?.files || [];

    // Las variantes simples usan una sola capa.
    // Las variantes con dos capas se muestran en dos imágenes.
    if (colorFiles.length === 1) {
        setLayer(layers.color, colorFiles[0]);
        setLayer(layers.colorLineart, null);
    } else {
        setLayer(layers.color, colorFiles[0] || null);
        setLayer(layers.colorLineart, colorFiles[1] || null);
    }

    const earFiles = getEarFiles();

    if (earFiles.length === 1) {
        setLayer(layers.ears, earFiles[0]);
        setLayer(layers.earsLineart, null);
    } else {
        setLayer(layers.ears, earFiles[0] || null);
        setLayer(layers.earsLineart, earFiles[1] || null);
    }

    setLayer(
        layers.personality,
        personalityAssets[personality.replace(".png", "")] || null
    );
}

function getAppearance() {
    return {
        color: controls.color.value,
        personality: controls.personality.value,
        ears: {
            type: controls.earType.value,
            variant: controls.earVariant.value,
            files: getEarFiles()
        }
    };
}

function randomizeSelect(select) {
    if (!select || select.disabled) return;

    const options = Array.from(select.options).filter(option =>
        !option.disabled && option.value !== ""
    );

    if (!options.length) return;

    const option = options[
        Math.floor(Math.random() * options.length)
    ];

    select.value = option.value;
}

function randomizeBunny() {
    randomizeSelect(controls.color);
    randomizeSelect(controls.personality);
    randomizeSelect(controls.earType);

    updateEarOptions();

    randomizeSelect(controls.earVariant);

    updateBunny();
}

controls.color.addEventListener("change", updateEarOptions);
controls.earType.addEventListener("change", updateEarOptions);
controls.earVariant.addEventListener("change", updateBunny);
controls.personality.addEventListener("change", updateBunny);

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

    if (!profile?.is_beta_tester) {
        saveMessage.textContent =
            "El Bunny Maker está disponible solamente para beta testers.";

        saveButton.disabled = true;
        randomButton.disabled = true;

        Object.values(controls).forEach(control => {
            control.disabled = true;
        });

        return false;
    }

    return true;
}

async function saveBunny() {
    if (isSaving) return;

    const name = nameInput.value.trim();

    if (!name) {
        saveMessage.textContent =
            "¡Tu Bunny necesita un nombre!";

        nameInput.focus();
        return;
    }

    if (controls.earVariant.disabled) {
        saveMessage.textContent =
            "No hay una variante de orejas disponible para este color.";

        return;
    }

    isSaving = true;
    saveButton.disabled = true;
    randomButton.disabled = true;

    saveMessage.textContent = "Guardando tu Bunny...";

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
                "El Bunny Maker está reservado para beta testers."
            );
        }

        const now = new Date().toISOString();

        const { error: insertError } = await supabase
            .from("pets")
            .insert({
                id: crypto.randomUUID(),
                owner_id: user.id,
                name,
                slot: "bunny",
                species: "bunny",
                personality: controls.personality.value.replace(".png", ""),
                appearance: getAppearance(),
                needs: {
                    hunger: 100,
                    satisfaction: 100
                },
                created_at: now,
                last_updated: now
            });

        if (insertError) throw insertError;

        saveMessage.textContent =
            "¡Tu Bunny ya forma parte de MeraPets!";

        saveButton.textContent = "Bunny guardado";

    } catch (error) {
        console.error("Error guardando Bunny:", error);

        saveMessage.textContent =
            "No se pudo guardar: " + error.message;

        saveButton.disabled = false;
        randomButton.disabled = false;
        isSaving = false;
    }
}

randomButton.addEventListener("click", randomizeBunny);
saveButton.addEventListener("click", saveBunny);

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

        updateEarOptions();
        updateBunny();

    } catch (error) {
        console.error("Error iniciando Bunny Maker:", error);

        saveMessage.textContent =
            "No se pudo abrir el creador: " + error.message;
    }
}

initialize();
