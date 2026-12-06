
import { supabase } from "./supabase.js";

console.log("MeraPets: Crocodile Maker cargado");

const assetRoot = "assets/pets/cocodrilo/";

const saveButton = document.getElementById("save-crocodile");
const randomButton = document.getElementById("random-button");
const nameInput = document.getElementById("crocodile-name");
const saveMessage = document.getElementById("save-message");
const controls = {
    color: document.getElementById("color-select"),
    pattern: document.getElementById("color-pattern-select"),
    personality: document.getElementById("personality-select"),
    teeth: document.getElementById("teeth-select"),
    extra: document.getElementById("extra-select")
};

for (const [name, element] of Object.entries(controls)) {
    if (!element) {
        console.error(
            `FALTA EL SELECTOR: ${name}. Revisá su ID en crocodile-creator.html`
        );
    } else {
        console.log(`Selector encontrado: ${name}`, element);
    }
}

const layers = {
    body: document.getElementById("croc-body"),
    color: document.getElementById("croc-color"),
    pattern: document.getElementById("croc-color-pattern"),
    personality: document.getElementById("croc-personality"),
    teeth: document.getElementById("croc-teeth"),
    extra: document.getElementById("croc-extra")
};

let isSaving = false;

// Relación entre cada color y su carpeta de patrones.
const colorFolders = {
    "verde (PD).png": "vdc",
    "albino.png": "a",
    "Melanismo.png": "colas M",
    "satan.png": "colas Sat"
};

// Algunos archivos tienen nombres diferentes según la carpeta.
function getPatternFilename(color, pattern) {
    if (
        color === "verde (PD).png" &&
        pattern === "polígono.png"
    ) {
        return "polígono (PD).png";
    }

    return pattern;
}

function assetPath(...parts) {
    return assetRoot + parts
        .map(part => encodeURIComponent(part))
        .join("/");
}

function setLayer(image, path, fallbackPaths = []) {
    if (!image) return;

    if (!path) {
        image.removeAttribute("src");
        image.style.display = "none";
        return;
    }

    const paths = [path, ...fallbackPaths];
    let currentAttempt = 0;

    image.style.display = "block";

    image.onerror = () => {
        currentAttempt++;

        if (currentAttempt < paths.length) {
            console.warn(
                "Probando ruta alternativa:",
                paths[currentAttempt]
            );

            image.src = paths[currentAttempt];
            return;
        }

        console.error("No se encontró la imagen:", path);
        image.style.display = "none";
    };

    image.src = paths[0];
}

function getAppearance() {
    const color = controls.color.value;
    const folder = colorFolders[color];
    const pattern = controls.pattern.value;

    return {
        color,
        pattern: {
            folder,
            file: getPatternFilename(color, pattern)
        },
        personality: controls.personality.value,
        teeth: controls.teeth.value,
        extra: controls.extra.value || null
    };
}

function updateCrocodile() {
    const appearance = getAppearance();

    // Cuerpo base.
    setLayer(
        layers.body,
        assetPath("base", "cuerpo.png")
    );

    // Color del cocodrilo.
    setLayer(
        layers.color,
        assetPath("color", appearance.color)
    );

    // Patrón y cola correspondientes al color seleccionado.
    setLayer(
        layers.pattern,
        assetPath(
            "color",
            appearance.pattern.folder,
            appearance.pattern.file
        )
    );

    // Personalidad: los ojos.
    setLayer(
        layers.personality,
        assetPath(
            "base",
            "Ojos",
            appearance.personality
        )
    );

    // Dientes.
    setLayer(
        layers.teeth,
        assetPath(
            "base",
            "diente",
            appearance.teeth
        )
    );

    // Extra opcional.
    if (appearance.extra) {
        const extraPath = assetPath(
            "base",
            "extra",
            appearance.extra
        );

        // La captura de archivos parece mostrar "nojcao.png",
        // mientras que el HTML tiene "nojao.png".
        const fallbackPaths =
            appearance.extra === "nojao.png"
                ? [assetPath("base", "extra", "nojcao.png")]
                : [];

        setLayer(layers.extra, extraPath, fallbackPaths);
    } else {
        setLayer(layers.extra, null);
    }
}

function randomizeSelect(select) {
    if (!select) return;

    const options = Array.from(select.options).filter(option =>
        !option.disabled && option.value !== ""
    );

    if (options.length === 0) return;

    const randomIndex = Math.floor(
        Math.random() * options.length
    );

    select.selectedIndex = Array.from(select.options)
        .indexOf(options[randomIndex]);
}

function randomizeCrocodile() {
    randomizeSelect(controls.color);
    randomizeSelect(controls.pattern);
    randomizeSelect(controls.personality);
    randomizeSelect(controls.teeth);
    randomizeSelect(controls.extra);

    updateCrocodile();
}

// Actualizar la vista previa al cambiar cualquier opción.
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

        // Volvemos a comprobar el acceso beta antes de guardar.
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

        const appearance = getAppearance();
        const now = new Date().toISOString();

        const { error: insertError } = await supabase
            .from("pets")
            .insert({
                id: crypto.randomUUID(),
                owner_id: user.id,
                name,
                slot: "crocodile",
                species: "crocodile",
                personality: appearance.personality,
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
