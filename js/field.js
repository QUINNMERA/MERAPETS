
import { supabase } from "./supabase.js";

const field = document.getElementById("field");
const container = document.getElementById("pets-container");
const selector = document.getElementById("pet-selector");
const message = document.getElementById("field-message");

let playerPets = [];
const petNodes = new Map();
const movers = new Map();
let animationFrame = null;
let lastFrame = 0;

function withTimeout(promise, description) {
    return Promise.race([
        promise,
        new Promise((_, reject) => {
            setTimeout(() => reject(new Error(
                `Tiempo agotado al ${description}. Revisá tu conexión con Supabase.`
            )), 15000);
        })
    ]);
}

function showError(error) {
    console.error("Error en MeraPets:", error);
    message.textContent = "No se pudieron cargar las mascotas: " + error.message;
    selector.innerHTML = '<option value="">Error al cargar</option>';
}

function cleanFile(value) {
    if (!value) return "";
    return String(value).endsWith(".png") ? String(value) : `${value}.png`;
}

function asset(path) {
    return path.split("/").map((part, index) =>
        index === 0 ? part : encodeURIComponent(part)
    ).join("/");
}

function makeLayer(className, src, alt = "") {
    if (!src) return null;

    const img = document.createElement("img");
    img.className = `pet-layer ${className}`;
    img.src = asset(src);
    img.alt = alt;
    img.draggable = false;

    img.onerror = () => {
        console.warn("No se encontró una capa de mascota:", img.src);
        img.remove();
    };

    return img;
}

function addLayer(root, className, src, alt) {
    const img = makeLayer(className, src, alt);
    if (img) root.appendChild(img);
}

// FLAN
function renderFlan(root, data) {
    const a = data.appearance || {};
    const base = "assets/pets/flan/";

    addLayer(root, "flan-body",
        `${base}mainbody/sabor/${cleanFile(a.flavor)}`);

    addLayer(root, "flan-personality",
        `${base}mainbody/personalidad/${cleanFile(data.personality)}`);

    addLayer(root, "flan-mouth",
        `${base}mainbody/boca/${cleanFile(a.mouth)}`);

    addLayer(root, "flan-extra",
        a.extra ? `${base}extra/${cleanFile(a.extra)}` : "");

    addLayer(root, "flan-lineart",
        `${base}mainbody/base.png`);
}

// COCODRILO
function renderCrocodile(root, data) {
    const a = data.appearance || {};
    const base = "assets/pets/cocodrilo/";

    const colorFiles = {
        verde: "verde (PD).png",
        albino: "albino.png",
        melanismo: "Melanismo.png",
        satan: "satan.png"
    };

    const colorKey = String(a.color || "").toLowerCase();
    const colorFile = colorFiles[colorKey] || cleanFile(a.color);

    const pattern = a.pattern || {};
    const patternFolder = pattern.folder || "";
    const patternFile = pattern.file || "";

    const eyes = cleanFile(data.personality || a.personality);
    const teeth = cleanFile(a.teeth);
    const extra = cleanFile(a.extra);

    addLayer(root, "croc-body",
        `${base}base/cuerpo.png`);

    addLayer(root, "croc-color",
        `${base}color/${colorFile}`);

    if (patternFolder && patternFile) {
        addLayer(root, "croc-pattern",
            `${base}color/${patternFolder}/${cleanFile(patternFile)}`);
    }

    addLayer(root, "croc-eyes",
        `${base}base/Ojos/${eyes}`);

    addLayer(root, "croc-teeth",
        a.teeth ? `${base}base/diente/${teeth}` : "");

    addLayer(root, "croc-extra",
        a.extra ? `${base}base/extra/${extra}` : "");
}

// CONEJO
function renderBunny(root, data) {
    const a = data.appearance || {};
    const base = "assets/pets/bnuy/";
    const color = String(a.color || "");
    const ears = a.ears || {};

    addLayer(root, "bunny-base", `${base}base.png`);

    const bodyLayers = {
        blanco: ["colores/blanco.png"],
        mononejo: ["colores/mononejo.png"],
        negro: ["colores/negro.png"],
        male: [
            "colores/male/Capa 1.png",
            "colores/male/Capa 2.png"
        ],
        jirai: [
            "colores/jirai/Capa 3.png",
            "colores/jirai/Capa 4.png"
        ],
        caramelo: ["colores/caramelo/Capa 5.png"],
        "caramelo-blanco": ["colores/caramelo/Capa 6.png"],
        kanna: [
            "colores/kanna/Capa 7.png",
            "colores/kanna/Capa 8.png"
        ]
    };

    const selectedBodyLayers = bodyLayers[color] || [];

    selectedBodyLayers.forEach((path, index) => {
        addLayer(
            root,
            index === 1 ? "bunny-color-lineart" : "bunny-color",
            `${base}${path}`
        );
    });

    addLayer(root, "bunny-personality",
        `${base}personalidades/${cleanFile(data.personality)}`);

    if (ears.color_asset) {
        addLayer(root, "bunny-ears",
            `${base}${ears.color_asset}`);
    }

    if (ears.lineart_asset) {
        addLayer(root, "bunny-ears-lineart",
            `${base}${ears.lineart_asset}`);
    }
}

// KIWI 🥝
function renderKiwi(root, data) {
    const a = data.appearance || {};
    const base = "assets/pets/Kiwi/";

    // Plumaje
    const plumage = cleanFile(a.plumage);

    // Capa fija
    const baseLayer = a.base_asset || "base/Capa 5.png";

    // Fleco
    const fleco = cleanFile(a.fleco);

    // Personalidad
    const personality = cleanFile(a.personality || data.personality);

    // Pico
    const beak = cleanFile(a.beak);

    // Orden de las capas: plumaje, base, fleco, personalidad y pico.
    addLayer(root, "kiwi-plumage",
        `${base}base/Plumaje/${plumage}`);

    addLayer(root, "kiwi-base",
        `${base}${baseLayer}`);

    addLayer(root, "kiwi-fleco",
        `${base}base/fleco/${fleco}`);

    addLayer(root, "kiwi-personality",
        `${base}Personalidad/${personality}`);

    addLayer(root, "kiwi-beak",
        `${base}pico/${beak}`);
}


// MAPACHE 🦝
function renderRaccoon(root, data) {
    const a = data.appearance || {};
    const base = "assets/pets/raccoon/239 sin título/";

    const colorFiles = {
        gris: "23 gris.png",
        azul: "24 azul.png",
        verde: "25 verde.png",
        lila: "26 lila.png",
        rosa: "27 rosa.png"
    };

    const personalityFiles = {
        silly: "16 silly.png",
        diva: "17 diva.png",
        sensible: "18 sensible.png",
        serio: "19 serio.png",
        flojo: "20 flojo.png",
        forro: "21 forro.png"
    };

    const ears = a.ears || {};
    const tail = a.tail || {};

    const color = String(a.color || "").toLowerCase();

    const personality = personalityFiles[
        String(a.personality || data.personality || "")
            .replace(".png", "")
            .replace(/^\d+\s*/, "")
            .toLowerCase()
    ];

    // Orden de capas
    addLayer(
        root,
        "raccoon-tail",
        `${base}colas/${tail.type}/${tail.asset}`
    );

    addLayer(
        root,
        "raccoon-color",
        `${base}colores/${colorFiles[color]}`
    );

    addLayer(
        root,
        "raccoon-ears",
        `${base}orejas/${ears.type}/${ears.asset}`
    );

    addLayer(
        root,
        "raccoon-personality",
        personality
            ? `${base}personalidades/${personality}`
            : ""
    );

    addLayer(
        root,
        "raccoon-lineart",
        `${base}22 lineart principal.png`
    );
}

function zoomToPet(node, petId) {
    const rect = node.getBoundingClientRect();
    const clone = node.cloneNode(true);

    const overlay = document.createElement("div");
    overlay.className = "pet-zoom-overlay";

    clone.classList.add("pet-zoom-clone");

    clone.style.left = `${rect.left}px`;
    clone.style.top = `${rect.top}px`;
    clone.style.width = `${rect.width}px`;
    clone.style.height = `${rect.height}px`;

    overlay.appendChild(clone);
    document.body.appendChild(overlay);

    node.style.visibility = "hidden";

    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            clone.classList.add("zooming");

            clone.style.left = `${(window.innerWidth - Math.min(window.innerWidth * 0.85, 500)) / 2}px`;
            clone.style.top = `${(window.innerHeight - Math.min(window.innerWidth * 0.85, 500)) / 2}px`;
            clone.style.width = `${Math.min(window.innerWidth * 0.85, 500)}px`;
            clone.style.height = `${Math.min(window.innerWidth * 0.85, 500)}px`;
        });
    });

    setTimeout(() => {
        window.location.href =
            `pet.html?id=${encodeURIComponent(petId)}`;
    }, 750);
}

// CREAR MASCOTA EN LA PRADERA
function createPetNode(data, index) {
    const node = document.createElement("div");

    node.className = `field-pet field-pet-${data.species || "unknown"}`;
    node.addEventListener("pointerdown", () => {
    console.log("POINTERDOWN DETECTADO:", data.name);
});
    node.dataset.petId = data.id;
    node.setAttribute("role", "img");
    node.setAttribute("aria-label", data.name || "Mascota");

    const art = document.createElement("div");
    art.className = "field-pet-art";
    node.appendChild(art);

    if (data.species === "flan") {
    renderFlan(art, data);
} else if (data.species === "crocodile") {
    renderCrocodile(art, data);
} else if (data.species === "bunny") {
    renderBunny(art, data);
} else if (data.species === "kiwi") {
    renderKiwi(art, data);
} else if (data.species === "raccoon") {
    renderRaccoon(art, data);
} else {
        const unknown = document.createElement("span");
        unknown.className = "field-pet-unknown";
        unknown.textContent = "🐾";
        art.appendChild(unknown);
    }

    const name = document.createElement("span");
    name.className = "field-pet-name";
    name.textContent = data.name || "Mascota sin nombre";
    node.appendChild(name);
    node.style.cursor = "pointer";

node.addEventListener("click", (event) => {
    event.stopPropagation();

    console.log("Mascota seleccionada:", data.name, data.id);

    zoomToPet(node, data.id);
});

    container.appendChild(node);

    const maxX = Math.max(0, container.clientWidth - node.offsetWidth);
    const maxY = Math.max(0, container.clientHeight - node.offsetHeight);

    const startX = Math.random() * maxX;
    const startY = Math.random() * maxY;

    node.style.left = `${startX}px`;
    node.style.top = `${startY}px`;

    movers.set(data.id, {
        node,
        x: startX,
        y: startY,
        targetX: startX,
        targetY: startY,
        speed: 5 + Math.random() * 5,
        pauseUntil: performance.now() + Math.random() * 2500,
        direction: 1
    });

    return node;
}

// ELEGIR NUEVO DESTINO
function chooseTarget(mover, now) {
    const maxX = Math.max(0, container.clientWidth - mover.node.offsetWidth);
    const maxY = Math.max(0, container.clientHeight - mover.node.offsetHeight);

    mover.targetX = Math.random() * maxX;
    mover.targetY = Math.random() * maxY;
    mover.pauseUntil = now + 900 + Math.random() * 2200;
}

// MOVIMIENTO DIAGONAL
function animate(now) {
    if (!lastFrame) lastFrame = now;

    const delta = Math.min((now - lastFrame) / 1000, 0.05);
    lastFrame = now;

    for (const mover of movers.values()) {
        if (now < mover.pauseUntil) continue;

        const dx = mover.targetX - mover.x;
        const dy = mover.targetY - mover.y;
        const distance = Math.hypot(dx, dy);

        if (distance < 3) {
            mover.x = mover.targetX;
            mover.y = mover.targetY;

            mover.node.style.left = `${mover.x}px`;
            mover.node.style.top = `${mover.y}px`;

            chooseTarget(mover, now);
            continue;
        }

        const step = Math.min(
            distance,
            mover.speed * 60 * delta
        );

        mover.x += (dx / distance) * step;
        mover.y += (dy / distance) * step;

        if (Math.abs(dx) > 1) {
            mover.direction = dx < 0 ? -1 : 1;
        }

        mover.node.style.left = `${mover.x}px`;
        mover.node.style.top = `${mover.y}px`;
        mover.node.style.setProperty("--facing", mover.direction);
    }

    animationFrame = requestAnimationFrame(animate);
}

// MOSTRAR U OCULTAR MASCOTAS
function refreshVisiblePets() {
    const selectedIds = new Set(
        Array.from(selector.selectedOptions).map(option => option.value)
    );

    for (const [id, node] of petNodes) {
        const visible = selectedIds.has(id);
        node.style.display = visible ? "block" : "none";

        if (visible) {
            const mover = movers.get(id);

            if (mover) {
                const maxX = Math.max(0, container.clientWidth - node.offsetWidth);
                const maxY = Math.max(0, container.clientHeight - node.offsetHeight);

                mover.x = Math.min(mover.x, maxX);
                mover.y = Math.min(mover.y, maxY);

                mover.targetX = Math.random() * maxX;
                mover.targetY = Math.random() * maxY;
                mover.pauseUntil = performance.now() + 500;
            }
        }
    }

    message.textContent = selectedIds.size
        ? ""
        : "Seleccioná una o más mascotas para verlas en la pradera.";
}

// CARGAR MASCOTAS DESDE SUPABASE
async function loadPets() {
    try {
        message.textContent = "Conectando con Supabase...";
        selector.innerHTML = '<option value="">Cargando...</option>';

        const { data: sessionData, error: sessionError } = await withTimeout(
            supabase.auth.getUser(),
            "comprobar la sesión"
        );

        if (sessionError) throw sessionError;

        const user = sessionData.user;

        if (!user) {
            window.location.replace("index.html");
            return;
        }

        const { data: pets, error } = await withTimeout(
            supabase
                .from("pets")
                .select("id, name, species, personality, appearance")
                .eq("owner_id", user.id),
            "buscar las mascotas"
        );

        if (error) throw error;

        playerPets = pets || [];

        if (!playerPets.length) {
            window.location.replace("flan-creator.html");
            return;
        }

        selector.innerHTML = "";

        playerPets.forEach((petData, index) => {
            const option = document.createElement("option");

            option.value = petData.id;
            option.textContent = petData.name || `Mascota ${index + 1}`;
            option.selected = true;

            selector.appendChild(option);
            petNodes.set(petData.id, createPetNode(petData, index));
        });

        selector.addEventListener("change", refreshVisiblePets);
        refreshVisiblePets();

        if (animationFrame) {
            cancelAnimationFrame(animationFrame);
        }

        lastFrame = 0;
        animationFrame = requestAnimationFrame(animate);

        console.log("MeraPets: pradera cargada:", playerPets);

    } catch (error) {
        showError(error);
    }
}

// AJUSTAR POSICIONES SI CAMBIA EL TAMAÑO DE PANTALLA
window.addEventListener("resize", () => {
    for (const mover of movers.values()) {
        const maxX = Math.max(0, container.clientWidth - mover.node.offsetWidth);
        const maxY = Math.max(0, container.clientHeight - mover.node.offsetHeight);

        mover.x = Math.min(mover.x, maxX);
        mover.y = Math.min(mover.y, maxY);

        mover.targetX = Math.random() * maxX;
        mover.targetY = Math.random() * maxY;
    }
});


// INICIAR
loadPets();



