
import { supabase } from "./supabase.js";


// ==================================================
// ELEMENTOS HTML
// ==================================================

const petsGrid = document.getElementById("pets-grid");
const petMessage = document.getElementById("pet-message");

const selectedCount = document.getElementById("selected-count");
const selectionLimit = document.getElementById("selection-limit");

const startButton = document.getElementById("start-expedition");
const startMessage = document.getElementById("start-message");

const modeButtons = document.querySelectorAll(".mode-card");


// ==================================================
// ESTADO
// ==================================================

let playerPets = [];
let selectedPets = new Set();

let currentMode = 1;

const modeEvents = {
    1: 5,
    2: 4,
    4: 2
};


// ==================================================
// CONFIGURACIÓN
// ==================================================

const speciesLabels = {
    flan: "Flan",
    bunny: "Conejo",
    crocodile: "Cocodrilo",
    dog: "Perro",
    cat: "Gato",
    kiwi: "Kiwi",
    moth: "Polilla",
    rabbit: "Conejo"
};

function getSpeciesName(species) {
    return speciesLabels[species] || species || "Desconocida";
}


// ==================================================
// UTILIDADES PARA LOS SPRITES
// ==================================================

function cleanFile(value) {
    if (!value) return "";

    return String(value).endsWith(".png")
        ? String(value)
        : `${value}.png`;
}

function asset(path) {
    return path.split("/").map((part, index) =>
        index === 0 ? part : encodeURIComponent(part)
    ).join("/");
}

function addLayer(root, className, path) {
    if (!path) return;

    const img = document.createElement("img");

    img.className = `pet-layer ${className}`;
    img.src = asset(path);
    img.alt = "";
    img.draggable = false;

    img.onerror = () => {
        console.warn("No se encontró el sprite:", img.src);
        img.remove();
    };

    root.appendChild(img);
}


// ==================================================
// RENDERIZADO: FLAN
// ==================================================

function renderFlan(root, pet) {
    const a = pet.appearance || {};
    const base = "assets/pets/flan/";

    addLayer(
        root,
        "flan-body",
        `${base}mainbody/sabor/${cleanFile(a.flavor)}`
    );

    addLayer(
        root,
        "flan-personality",
        `${base}mainbody/personalidad/${cleanFile(pet.personality)}`
    );

    addLayer(
        root,
        "flan-mouth",
        `${base}mainbody/boca/${cleanFile(a.mouth)}`
    );

    if (a.extra) {
        addLayer(
            root,
            "flan-extra",
            `${base}extra/${cleanFile(a.extra)}`
        );
    }

    addLayer(
        root,
        "flan-lineart",
        `${base}mainbody/base.png`
    );
}


// ==================================================
// RENDERIZADO: COCODRILO
// ==================================================

function renderCrocodile(root, pet) {
    const a = pet.appearance || {};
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

    addLayer(
        root,
        "croc-body",
        `${base}base/cuerpo.png`
    );

    addLayer(
        root,
        "croc-color",
        `${base}color/${colorFile}`
    );

    if (pattern.folder && pattern.file) {
        addLayer(
            root,
            "croc-pattern",
            `${base}color/${pattern.folder}/${cleanFile(pattern.file)}`
        );
    }

    const eyes = cleanFile(pet.personality || a.personality);

    addLayer(
        root,
        "croc-eyes",
        `${base}base/Ojos/${eyes}`
    );

    if (a.teeth) {
        addLayer(
            root,
            "croc-teeth",
            `${base}base/diente/${cleanFile(a.teeth)}`
        );
    }

    if (a.extra) {
        addLayer(
            root,
            "croc-extra",
            `${base}base/extra/${cleanFile(a.extra)}`
        );
    }
}


// ==================================================
// RENDERIZADO: CONEJO
// ==================================================

function renderBunny(root, pet) {
    const a = pet.appearance || {};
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

        caramelo: [
            "colores/caramelo/Capa 5.png"
        ],

        "caramelo-blanco": [
            "colores/caramelo/Capa 6.png"
        ],

        kanna: [
            "colores/kanna/Capa 7.png",
            "colores/kanna/Capa 8.png"
        ]
    };

    const selectedLayers = bodyLayers[color] || [];

    selectedLayers.forEach((path, index) => {
        addLayer(
            root,
            index === 1 ? "bunny-color-lineart" : "bunny-color",
            `${base}${path}`
        );
    });

    addLayer(
        root,
        "bunny-personality",
        `${base}personalidades/${cleanFile(pet.personality)}`
    );

    if (ears.color_asset) {
        addLayer(
            root,
            "bunny-ears",
            `${base}${ears.color_asset}`
        );
    }

    if (ears.lineart_asset) {
        addLayer(
            root,
            "bunny-ears-lineart",
            `${base}${ears.lineart_asset}`
        );
    }
}


// ==================================================
// DIBUJAR UNA MASCOTA
// ==================================================

function renderPet(pet) {
    const art = document.createElement("div");
    art.className = "pet-preview-art";

    if (pet.species === "flan") {
        renderFlan(art, pet);

    } else if (pet.species === "crocodile") {
        renderCrocodile(art, pet);

    } else if (pet.species === "bunny") {
        renderBunny(art, pet);

    } else {
        // Marcador temporal para especies
        // cuyo renderizador todavía no está conectado.

        const placeholder = document.createElement("span");
        placeholder.className = "pet-placeholder";
        placeholder.textContent = "🐾";

        art.appendChild(placeholder);
    }

    return art;
}


// ==================================================
// CREAR TARJETA DE MASCOTA
// ==================================================

function createPetCard(pet) {
    const card = document.createElement("button");

    card.type = "button";
    card.className = "pet-card";
    card.dataset.petId = pet.id;

    const artContainer = document.createElement("div");
    artContainer.className = "pet-card-art";

    artContainer.appendChild(renderPet(pet));

    const name = document.createElement("span");
    name.className = "pet-card-name";
    name.textContent = pet.name || "Mascota sin nombre";

    const details = document.createElement("span");
    details.className = "pet-card-details";

    details.textContent =
        `${getSpeciesName(pet.species)} · ${pet.personality || "Sin personalidad"}`;

    const status = document.createElement("span");
    status.className = "pet-card-status";

    card.append(
        artContainer,
        name,
        details,
        status
    );

    card.addEventListener("click", () => {
        togglePetSelection(pet.id);
    });

    return card;
}


// ==================================================
// MOSTRAR TODAS LAS TARJETAS
// ==================================================

function renderPetCards() {
    petsGrid.innerHTML = "";

    playerPets.forEach(pet => {
        const card = createPetCard(pet);
        petsGrid.appendChild(card);
    });

    updateSelectionUI();
}


// ==================================================
// SELECCIONAR / DESELECCIONAR
// ==================================================

function togglePetSelection(petId) {
    const isSelected = selectedPets.has(petId);

    if (isSelected) {
        selectedPets.delete(petId);

    } else {
        if (selectedPets.size >= currentMode) {
            petMessage.textContent =
                `Esta modalidad permite seleccionar ${currentMode} mascota(s).`;

            petMessage.classList.add("error");
            return;
        }

        selectedPets.add(petId);
    }

    petMessage.textContent = "";
    petMessage.classList.remove("error");

    updateSelectionUI();
}


// ==================================================
// ACTUALIZAR INTERFAZ
// ==================================================

function updateSelectionUI() {
    const selectedAmount = selectedPets.size;

    selectedCount.textContent = selectedAmount;
    selectionLimit.textContent = `/ ${currentMode}`;

    const cards = petsGrid.querySelectorAll(".pet-card");

    cards.forEach(card => {
        const petId = card.dataset.petId;
        const isSelected = selectedPets.has(petId);

        card.classList.toggle("selected", isSelected);
        card.setAttribute("aria-pressed", String(isSelected));
    });

    const complete = selectedAmount === currentMode;

    startButton.disabled = !complete;

    if (complete) {
        startMessage.textContent =
            "¡Tu equipo está listo para explorar!";

    } else {
        startMessage.textContent =
            `Seleccioná ${currentMode - selectedAmount} mascota(s) más.`;
    }
}


// ==================================================
// CAMBIAR MODALIDAD
// ==================================================

function changeMode(mode) {
    currentMode = Number(mode);

    // Cambiar modalidad limpia la selección anterior.
    selectedPets.clear();

    modeButtons.forEach(button => {
        const isSelected = Number(button.dataset.mode) === currentMode;

        button.classList.toggle("selected", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
    });

    petMessage.textContent = "";
    petMessage.classList.remove("error");

    updateSelectionUI();
}

modeButtons.forEach(button => {
    button.addEventListener("click", () => {
        changeMode(button.dataset.mode);
    });
});


// ==================================================
// CARGAR MASCOTAS DESDE SUPABASE
// ==================================================

async function loadPets() {
    try {
        petMessage.textContent = "Conectando con Supabase...";

        const {
            data: sessionData,
            error: sessionError
        } = await supabase.auth.getUser();

        if (sessionError) throw sessionError;

        const user = sessionData.user;

        if (!user) {
            window.location.replace("index.html");
            return;
        }


        // Buscar las mascotas del jugador.

        const {
            data: pets,
            error: petsError
        } = await supabase
            .from("pets")
            .select("id, name, species, personality, appearance")
            .eq("owner_id", user.id);

        if (petsError) throw petsError;


        // Comprobar cuáles están en expediciones activas.

        const {
            data: activeParticipants,
            error: participantsError
        } = await supabase
            .from("expedition_participants")
            .select("pet_id, expeditions!inner(status)")
            .eq("owner_id", user.id)
            .eq("expeditions.status", "in_progress");

        if (participantsError) throw participantsError;


        const busyPetIds = new Set(
            (activeParticipants || [])
                .map(participant => participant.pet_id)
                .filter(Boolean)
        );


        // Excluir mascotas ocupadas.

        playerPets = (pets || []).filter(
            pet => !busyPetIds.has(pet.id)
        );


        if (playerPets.length === 0) {
            petsGrid.innerHTML = "";

            petMessage.textContent = pets?.length
                ? "Todas tus mascotas están ocupadas en una excursión."
                : "Todavía no tenés mascotas.";

            startMessage.textContent = "No hay mascotas disponibles.";
            startButton.disabled = true;

            return;
        }


        renderPetCards();

        petMessage.textContent =
            `${playerPets.length} mascota(s) disponible(s).`;

    } catch (error) {
        console.error("Error cargando excursión:", error);

        petsGrid.innerHTML = "";

        petMessage.textContent =
            "No se pudieron cargar las mascotas: " + error.message;

        petMessage.classList.add("error");

        startButton.disabled = true;
    }
}


// ==================================================
// BOTÓN DE INICIO
// ==================================================

startButton.addEventListener("click", () => {
    if (selectedPets.size !== currentMode) return;

    const selectedPetData = playerPets.filter(
        pet => selectedPets.has(pet.id)
    );

    console.log("Equipo seleccionado:", selectedPetData);
    console.log("Modalidad:", currentMode);
    console.log("Eventos:", modeEvents[currentMode]);

    startMessage.textContent =
        "¡Equipo confirmado! El inicio real se conectará en la siguiente etapa.";
});


// ==================================================
// INICIAR
// ==================================================

loadPets();
