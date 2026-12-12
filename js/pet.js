
import { supabase } from "./supabase.js";
import { getDialogue } from "./comportamiento/dialogos.js";

console.log("PET.JS SE ESTÁ EJECUTANDO");

const params = new URLSearchParams(window.location.search);
const petId = params.get("id");

const art = document.getElementById("pet-art");
const nameElement = document.getElementById("pet-name");
const speciesElement = document.getElementById("pet-species");
const personalityElement = document.getElementById("pet-personality");
const dialogueElement = document.getElementById("pet-dialogue");
const talkButton = document.getElementById("talk-button");
const petSelector = document.getElementById("pet-selector");

let currentPet = null;
let playerPets = [];

// ==========================================
// FUNCIONES GENERALES
// ==========================================

function cleanFile(value) {
    if (!value) return "";
    return String(value).endsWith(".png") ? String(value) : `${value}.png`;
}

function addLayer(path, className) {
    if (!path) return;

    const image = document.createElement("img");
    image.className = `pet-layer ${className}`;

    image.src = path.split("/").map((part, index) =>
        index === 0 ? part : encodeURIComponent(part)
    ).join("/");

    image.onerror = () => {
        console.error("NO SE PUDO CARGAR ESTA CAPA:", image.src);
    };

    art.appendChild(image);
}

// ==========================================
// DIBUJAR MASCOTAS
// ==========================================

function renderPet(pet) {
    const a = pet.appearance || {};

    art.innerHTML = "";

    // KIWI
    if (pet.species === "kiwi") {
        const base = "assets/pets/Kiwi/";

        addLayer(`${base}base/Plumaje/${cleanFile(a.plumage)}`, "plumage");
        addLayer(`${base}${a.base_asset || "base/Capa 5.png"}`, "base");
        addLayer(`${base}base/fleco/${cleanFile(a.fleco)}`, "fleco");
        addLayer(`${base}Personalidad/${cleanFile(a.personality || pet.personality)}`, "personality");
        addLayer(`${base}pico/${cleanFile(a.beak)}`, "beak");
    }

    // CONEJO
    else if (pet.species === "bunny") {
        const base = "assets/pets/bnuy/";
        const ears = a.ears || {};

        addLayer(`${base}base.png`, "bunny-base");

        const bodyLayers = {
            blanco: ["colores/blanco.png"],
            mononejo: ["colores/mononejo.png"],
            negro: ["colores/negro.png"],
            male: ["colores/male/Capa 1.png", "colores/male/Capa 2.png"],
            jirai: ["colores/jirai/Capa 3.png", "colores/jirai/Capa 4.png"],
            caramelo: ["colores/caramelo/Capa 5.png"],
            "caramelo-blanco": ["colores/caramelo/Capa 6.png"],
            kanna: ["colores/kanna/Capa 7.png", "colores/kanna/Capa 8.png"]
        };

        (bodyLayers[a.color] || []).forEach((path, i) => {
            addLayer(`${base}${path}`, `bunny-color-${i}`);
        });

        addLayer(`${base}personalidades/${cleanFile(pet.personality)}`, "bunny-personality");

        if (ears.color_asset) {
            addLayer(`${base}${ears.color_asset}`, "bunny-ears");
        }

        if (ears.lineart_asset) {
            addLayer(`${base}${ears.lineart_asset}`, "bunny-ears-lineart");
        }
    }

    // FLAN
    else if (pet.species === "flan") {
        const base = "assets/pets/flan/";

        addLayer(`${base}mainbody/sabor/${cleanFile(a.flavor)}`, "flan-body");
        addLayer(`${base}mainbody/personalidad/${cleanFile(pet.personality)}`, "flan-personality");
        addLayer(`${base}mainbody/boca/${cleanFile(a.mouth)}`, "flan-mouth");

        if (a.extra) {
            addLayer(`${base}extra/${cleanFile(a.extra)}`, "flan-extra");
        }

        addLayer(`${base}mainbody/base.png`, "flan-lineart");
    }

    // COCODRILO
    else if (pet.species === "crocodile") {
        const base = "assets/pets/cocodrilo/";

        const colorFiles = {
            verde: "verde (PD).png",
            albino: "albino.png",
            melanismo: "Melanismo.png",
            satan: "satan.png"
        };

        const colorKey = String(a.color || "").toLowerCase();
        const colorFile = colorFiles[colorKey] || cleanFile(a.color);

        addLayer(`${base}base/cuerpo.png`, "croc-body");
        addLayer(`${base}color/${colorFile}`, "croc-color");

        if (a.pattern?.folder && a.pattern?.file) {
            addLayer(
                `${base}color/${a.pattern.folder}/${cleanFile(a.pattern.file)}`,
                "croc-pattern"
            );
        }

        addLayer(
            `${base}base/Ojos/${cleanFile(pet.personality || a.personality)}`,
            "croc-eyes"
        );

        if (a.teeth) {
            addLayer(`${base}base/diente/${cleanFile(a.teeth)}`, "croc-teeth");
        }

        if (a.extra) {
            addLayer(`${base}base/extra/${cleanFile(a.extra)}`, "croc-extra");
        }
    }

    // MAPACHE
    
else if (pet.species === "raccoon") {
    const base = "assets/pets/raccoon/239 sin título/";
    const ears = a.ears || {};
    const tail = a.tail || {};

    // Colores
    const colorFiles = {
        gris: "23 gris.png",
        azul: "24 azul.png",
        verde: "25 verde.png",
        lila: "26 lila.png",
        rosa: "27 rosa.png"
    };

    const colorKey = String(a.color || "gris").toLowerCase();
    const colorFile = colorFiles[colorKey] || cleanFile(a.color);

    // Cola
    if (tail.asset) {
        addLayer(
            `${base}colas/${tail.type || "simple"}/${cleanFile(tail.asset)}`,
            "raccoon-tail"
        );
    }

    // Cuerpo
    addLayer(`${base}colores/${colorFile}`, "raccoon-color");

    // Orejas
    if (ears.asset) {
        addLayer(
            `${base}orejas/${ears.type || "polygon"}/${cleanFile(ears.asset)}`,
            "raccoon-ears"
        );
    }

    // Personalidad
   const personalityFiles = {
    silly: "16 silly.png",
    diva: "17 diva.png",
    sensible: "18 sensible.png",
    serio: "19 serio.png",
    flojo: "20 flojo.png",
    forro: "21 forro.png"
};

const personalityValue = String(a.personality || pet.personality || "")
    .replace(/\.png$/i, "")
    .trim();

let personalityFile;

if (/^\d/.test(personalityValue)) {
    personalityFile = `${personalityValue}.png`;
} else {
    personalityFile = personalityFiles[personalityValue.toLowerCase()];
}

if (personalityFile) {
    addLayer(
        `${base}personalidades/${personalityFile}`,
        "raccoon-personality"
    );
}
    addLayer(`${base}22 lineart principal.png`, "raccoon-lineart");
}

}

// ==========================================
// NECESIDADES
// ==========================================

function normalizeNeeds(needs = {}) {
    return {
        hunger: Number(needs.hunger ?? 100),
        energy: Number(needs.energy ?? 100),
        happiness: Number(needs.happiness ?? needs.satisfaction ?? 100),
        hygiene: Number(needs.hygiene ?? 100)
    };
}

async function updateNeeds(pet) {
    const now = Date.now();

    const lastUpdate = new Date(
        pet.last_updated || pet.created_at
    ).getTime();

    const elapsedHours = Math.floor(
        Math.max(0, now - lastUpdate) / 3600000
    );

    const needs = normalizeNeeds(pet.needs);

    if (elapsedHours > 0) {
        const decrease = elapsedHours * 25;

        needs.hunger = Math.max(0, needs.hunger - decrease);
        needs.energy = Math.max(0, needs.energy - decrease);
        needs.happiness = Math.max(0, needs.happiness - decrease);
        needs.hygiene = Math.max(0, needs.hygiene - decrease);

        const updatedLastTime = new Date(
            lastUpdate + elapsedHours * 3600000
        ).toISOString();

        const { error } = await supabase
            .from("pets")
            .update({
                needs: {
                    ...needs,
                    satisfaction: needs.happiness
                },
                last_updated: updatedLastTime
            })
            .eq("id", pet.id);

        if (error) throw error;

        pet.last_updated = updatedLastTime;
    } else {
        const original = pet.needs || {};

        if (
            original.energy === undefined ||
            original.happiness === undefined ||
            original.hygiene === undefined
        ) {
            const { error } = await supabase
                .from("pets")
                .update({
                    needs: {
                        ...needs,
                        satisfaction: needs.happiness
                    }
                })
                .eq("id", pet.id);

            if (error) throw error;
        }
    }

    pet.needs = needs;
    return needs;
}

function displayNeeds(needs) {
    const labels = ["hunger", "energy", "happiness", "hygiene"];

    labels.forEach(key => {
        const value = Math.max(0, Math.min(100, needs[key]));

        document.getElementById(`${key}-value`).textContent = value;
        document.getElementById(`${key}-bar`).style.width = `${value}%`;
    });
}

// ==========================================
// LIMPIEZA CON JABÓN
// ==========================================

const soap = document.getElementById("soap-tool");

let cleaning = false;
let lastPointer = null;
let lastCleanTime = 0;
let originalNeeds = null;

function startCleaning(event) {
    if (!currentPet || !soap) return;

    event.preventDefault();

    cleaning = true;

    lastPointer = {
        x: event.clientX,
        y: event.clientY
    };

    originalNeeds = { ...currentPet.needs };

    const rect = soap.getBoundingClientRect();

    soap.classList.add("is-dragging");

    soap.style.left = `${rect.left}px`;
    soap.style.top = `${rect.top}px`;
    soap.style.width = `${rect.width}px`;
    soap.style.height = `${rect.height}px`;

    moveSoap(event);

    document.addEventListener("pointermove", moveSoap);
    document.addEventListener("pointerup", stopCleaning, { once: true });
    document.addEventListener("pointercancel", stopCleaning, { once: true });
}

function moveSoap(event) {
    if (!cleaning) return;

    soap.style.left = `${event.clientX - 35}px`;
    soap.style.top = `${event.clientY - 35}px`;

    const dx = event.clientX - lastPointer.x;
    const dy = event.clientY - lastPointer.y;

    const distance = Math.sqrt(dx * dx + dy * dy);

    lastPointer = {
        x: event.clientX,
        y: event.clientY
    };

    const rect = art.getBoundingClientRect();

    const overPet =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

    const now = Date.now();

    if (
        overPet &&
        distance >= 3 &&
        now - lastCleanTime >= 120
    ) {
        const needs = currentPet.needs;

        if (needs.hygiene < 100) {
            needs.hygiene = Math.min(100, needs.hygiene + 1);

            displayNeeds(needs);
            showDialogue();
        }

        lastCleanTime = now;
    }
}

async function stopCleaning() {
    if (!cleaning) return;

    cleaning = false;

    document.removeEventListener("pointermove", moveSoap);
    document.removeEventListener("pointercancel", stopCleaning);

    soap.classList.remove("is-dragging");

    soap.style.left = "";
    soap.style.top = "";
    soap.style.width = "";
    soap.style.height = "";

    lastPointer = null;

    try {
        const { error } = await supabase
            .from("pets")
            .update({
                needs: {
                    ...currentPet.needs,
                    satisfaction: currentPet.needs.happiness
                },
                last_updated: new Date().toISOString()
            })
            .eq("id", currentPet.id);

        if (error) throw error;

        console.log("¡Mascota limpia!", currentPet.needs.hygiene);

    } catch (error) {
        console.error("Error guardando la limpieza:", error);

        currentPet.needs = originalNeeds;

        displayNeeds(currentPet.needs);
        showDialogue();

        alert("No se pudo guardar la limpieza. Intentá nuevamente.");
    }

    originalNeeds = null;
}

if (soap) {
    soap.addEventListener("pointerdown", startCleaning);
}

// ==========================================
// DIÁLOGOS
// ==========================================


function showDialogue() {
    if (!currentPet || !dialogueElement) return;

    const dialogue = getDialogue(
        currentPet.species,
        currentPet.personality,
        currentPet.needs,
        currentPet.id
    );

    dialogueElement.textContent =
        dialogue ?? "¡Hola! Me alegra que hayas venido.";
}


// ==========================================
// SELECTOR DE MASCOTAS
// ==========================================

function renderPetSelector(pets, selectedId) {
    if (!petSelector) return;

    petSelector.innerHTML = "";

    pets.forEach(pet => {
        const option = document.createElement("option");

        option.value = pet.id;
        option.textContent = `${pet.name || "Sin nombre"} (${pet.species})`;

        petSelector.appendChild(option);
    });

    petSelector.value = selectedId;
    petSelector.disabled = pets.length <= 1;
}

async function selectPet(petId) {
    const pet = playerPets.find(
        item => String(item.id) === String(petId)
    );

    if (!pet) {
        throw new Error("No se encontró esa mascota en tu colección.");
    }

    if (cleaning) {
        await stopCleaning();
    }

    currentPet = pet;

    nameElement.textContent = pet.name || "Mascota sin nombre";
    speciesElement.textContent = pet.species;

    personalityElement.textContent =
        `Personalidad: ${pet.personality || "Desconocida"}`;

    document.title = `MeraPets | ${pet.name || "Mi mascota"}`;

    renderPet(pet);

    const needs = await updateNeeds(pet);

    currentPet.needs = needs;

    displayNeeds(needs);
    showDialogue();

    const url = new URL(window.location.href);

    url.searchParams.set("id", pet.id);

    window.history.replaceState({}, "", url);
}

async function loadPet() {
    console.log("INICIANDO LOAD PET");

    try {
        const {
            data: { user },
            error: authError
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
            window.location.replace("index.html");
            return;
        }

        const { data: pets, error } = await supabase
            .from("pets")
            .select("*")
            .eq("owner_id", user.id)
            .order("created_at", { ascending: true });

        if (error) throw error;

        if (!pets || pets.length === 0) {
            throw new Error("Todavía no tenés mascotas.");
        }

        playerPets = pets;

        const selectedId =
            petId && pets.some(pet => String(pet.id) === String(petId))
                ? petId
                : pets[0].id;

        renderPetSelector(pets, selectedId);

        await selectPet(selectedId);

    } catch (error) {
        console.error("Error cargando mascotas:", error);

        nameElement.textContent = "No se pudieron cargar tus mascotas";
        dialogueElement.textContent = dialogue ?? "¡Hola! Me alegra que hayas venido.";    }
}

if (petSelector) {
    petSelector.addEventListener("change", async event => {
        try {
            petSelector.disabled = true;

            await selectPet(event.target.value);

        } catch (error) {
            console.error("Error cambiando de mascota:", error);

            alert("No se pudo cambiar de mascota. Intentá nuevamente.");

        } finally {
            petSelector.disabled = playerPets.length <= 1;
        }
    });
}

talkButton.addEventListener("click", showDialogue);

// ==========================================
// ALIMENTAR MASCOTA
// ==========================================

let feeding = false;

async function handleFeed(event) {
    if (!currentPet || feeding) return;

    feeding = true;

    try {
        const effects = event.detail.effects;
        const needs = { ...currentPet.needs };

        for (const stat of ["hunger", "energy", "happiness", "hygiene"]) {
            const increase = Number(effects[stat] || 0);

            needs[stat] = Math.min(
                100,
                Math.max(0, needs[stat] + increase)
            );
        }

        const { error } = await supabase
            .from("pets")
            .update({
                needs: {
                    ...needs,
                    satisfaction: needs.happiness
                },
                last_updated: new Date().toISOString()
            })
            .eq("id", currentPet.id);

        if (error) throw error;

        currentPet.needs = needs;

        displayNeeds(needs);
        showDialogue();

        console.log(
            `${event.detail.foodName} servido a ${currentPet.name}!`,
            needs
        );

    } catch (error) {
        console.error("Error al alimentar mascota:", error);

        alert("No se pudo alimentar a la mascota. Intentá nuevamente.");

    } finally {
        feeding = false;
    }
}

document.addEventListener("merapets:feed", handleFeed);

// ==========================================
// INICIAR
// ==========================================

loadPet();