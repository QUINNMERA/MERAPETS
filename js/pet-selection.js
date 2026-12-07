
import { supabase } from "./supabase.js";
import { PET_SPECIES } from "./pet-species.js";

import {
    colorAssets,
    personalityAssets,
    earAssets,
    allowedEars
} from "./bunny-attributes.js";

const speciesContainer = document.getElementById("species-options");
const personalityContainer = document.getElementById("personality-container");
const personalitySelect = document.getElementById("new-pet-personality");
const nameContainer = document.getElementById("name-container");
const nameInput = document.getElementById("new-pet-name");
const continueButton = document.getElementById("continue-pet-creation");
const creationMessage = document.getElementById("creation-message");

let selectedSpecies = null;
let selectedPersonality = null;
let currentUser = null;
let isBetaTester = false;
let isSaving = false;


// UTILIDAD: ELEGIR UN ELEMENTO ALEATORIO
function randomItem(array) {
    if (!array || array.length === 0) {
        throw new Error("No hay opciones disponibles para generar la apariencia.");
    }

    return array[Math.floor(Math.random() * array.length)];
}


// COMPROBAR USUARIO
async function loadAccess() {
    const { data: { user }, error: authError } =
        await supabase.auth.getUser();

    if (authError) throw authError;

    if (!user) {
        window.location.replace("index.html");
        return;
    }

    currentUser = user;

    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("is_beta_tester")
        .eq("id", user.id)
        .single();

    if (profileError) throw profileError;

    isBetaTester = Boolean(profile?.is_beta_tester);

    renderSpecies();
}


// MOSTRAR ESPECIES
function renderSpecies() {
    speciesContainer.innerHTML = "";

    const availableSpecies = PET_SPECIES.filter(species =>
        !species.betaOnly || isBetaTester
    );

    availableSpecies.forEach(species => {
        const card = document.createElement("button");

        card.type = "button";
        card.className = "species-card";

        const image = species.preview
            ? `<img src="${species.preview}" alt="Imagen de referencia de ${species.name}">`
            : `<span class="species-icon">${species.icon}</span>`;

        card.innerHTML = `
            ${image}
            <strong>${species.name}</strong>
            <small>${species.description}</small>
            <small class="reference-label">Imagen de referencia</small>
        `;

        card.addEventListener("click", () => {
            selectSpecies(species, card);
        });

        speciesContainer.appendChild(card);
    });
}


// SELECCIONAR ESPECIE
function selectSpecies(species, selectedCard) {
    selectedSpecies = species;
    selectedPersonality = null;

    document.querySelectorAll(".species-card").forEach(card => {
        card.classList.remove("selected");
    });

    selectedCard.classList.add("selected");

    personalitySelect.innerHTML = "";

    species.personalities.forEach(personality => {
        const option = document.createElement("option");

        option.value = personality.id;
        option.textContent = personality.name;

        personalitySelect.appendChild(option);
    });

    personalityContainer.hidden = false;
    nameContainer.hidden = false;

    nameInput.value = "";

    if (species.personalities.length === 0) {
        personalitySelect.innerHTML =
            '<option value="">Personalidades próximamente</option>';

        selectedPersonality = null;
        continueButton.disabled = true;

        creationMessage.textContent =
            "Esta especie todavía no tiene personalidades configuradas.";

        return;
    }

    personalitySelect.selectedIndex = 0;
    selectedPersonality = personalitySelect.value;

    creationMessage.textContent = "";

    updateContinueButton();
}


// ACTUALIZAR BOTÓN
function updateContinueButton() {
    selectedPersonality = personalitySelect.value;

    continueButton.disabled =
        isSaving ||
        !selectedSpecies ||
        !selectedPersonality ||
        !nameInput.value.trim();
}

personalitySelect.addEventListener("change", updateContinueButton);
nameInput.addEventListener("input", updateContinueButton);


// GENERAR APARIENCIA ALEATORIA DE BUNNY
function generateBunnyAppearance() {
    const colors = Object.keys(colorAssets);
    const color = randomItem(colors);

    const availableTypes = Object.entries(allowedEars[color] || {});

    if (!availableTypes.length) {
        throw new Error("No hay orejas disponibles para este color de Bunny.");
    }

    const [earType, allowedVariants] = randomItem(availableTypes);

    let variant;
    let earLayers;

    if (earType === "minilop") {
        const folder = allowedVariants[0];
        const variants = Object.keys(earAssets.minilop?.[folder] || {});

        variant = randomItem(variants);
        earLayers = earAssets.minilop[folder][variant];

    } else {
        variant = randomItem(allowedVariants);
        earLayers = earAssets[earType]?.[variant];
    }

    if (!earLayers) {
        throw new Error("No se pudo generar una combinación válida de orejas.");
    }

    return {
        color: color,
        personality: selectedPersonality,
        ears: {
            type: earType,
            variant: variant,
            color_asset: earLayers.color,
            lineart_asset: earLayers.lineart
        }
    };
}


// GENERAR APARIENCIA ALEATORIA DE KIWI
function generateKiwiAppearance() {
    const plumages = [
        "chimera",
        "choco",
        "frutilla",
        "menta",
        "vainilla"
    ];

    const flecos = [
        "cejas",
        "firulete",
        "fleco",
        "sonrojao"
    ];

    const beaks = [
        "enorme",
        "largo",
        "medio"
    ];

    return {
        plumage: randomItem(plumages),
        base_asset: "base/Capa 5.png",
        fleco: randomItem(flecos),
        personality: selectedPersonality,
        beak: randomItem(beaks)
    };
}


// GENERAR APARIENCIA SEGÚN ESPECIE
function generateAppearance() {
    if (selectedSpecies.id === "bunny") {
        return generateBunnyAppearance();
    }

    if (selectedSpecies.id === "kiwi") {
        return generateKiwiAppearance();
    }

    throw new Error("Esta especie todavía no tiene apariencia aleatoria configurada.");
}


// GUARDAR MASCOTA EN SUPABASE
async function savePet() {
    if (isSaving) return;

    const petName = nameInput.value.trim();

    if (!selectedSpecies) {
        creationMessage.textContent = "Primero elegí una especie.";
        return;
    }

    if (!selectedPersonality) {
        creationMessage.textContent = "Elegí una personalidad.";
        return;
    }

    if (!petName) {
        creationMessage.textContent = "¡Tu mascota necesita un nombre!";
        nameInput.focus();
        return;
    }

    if (petName.length > 20) {
        creationMessage.textContent = "El nombre no puede superar los 20 caracteres.";
        return;
    }

    isSaving = true;
    continueButton.disabled = true;

    creationMessage.textContent = "Preparando a tu nueva mascota...";

    try {
        if (!currentUser) {
            throw new Error("Tu sesión expiró. Volvé a iniciar sesión.");
        }

        // Generar apariencia
        const appearance = generateAppearance();

        // Preparar datos
        const now = new Date().toISOString();

        const newPet = {
            id: crypto.randomUUID(),
            owner_id: currentUser.id,
            name: petName,
            slot: selectedSpecies.id,
            species: selectedSpecies.id,
            personality: selectedPersonality,
            appearance: appearance,
            needs: {
                hunger: 100,
                satisfaction: 100
            },
            created_at: now,
            last_updated: now
        };

        creationMessage.textContent = "Guardando a " + petName + "...";

        // Insertar en Supabase
        console.log("Proyecto Supabase:", supabase.supabaseUrl);
console.log("Intentando guardar mascota:", newPet);

const { data: savedPet, error: insertError } = await supabase
    .from("pets")
    .insert(newPet)
    .select("id, owner_id, name, species")
    .single();

if (insertError) throw insertError;

console.log("¡Mascota guardada! Fila recibida:", savedPet);

        console.log("Mascota creada:", newPet);

        creationMessage.textContent =
            "¡" + petName + " ya forma parte de MeraPets!";

        continueButton.textContent = "¡Mascota adoptada!";

        window.dispatchEvent(
            new CustomEvent("pet-selection-ready", {
                detail: newPet
            })
        );

        setTimeout(() => {
            window.location.href = "field.html";
        }, 1500);

    } catch (error) {
        console.error("Error creando mascota:", error);

        creationMessage.textContent =
            "No se pudo guardar la mascota: " + error.message;

        isSaving = false;
        continueButton.disabled = false;
    }
}


// EVENTO DEL BOTÓN
continueButton.addEventListener("click", savePet);


// INICIAR
loadAccess().catch(error => {
    console.error("Error cargando selector de mascotas:", error);

    creationMessage.textContent =
        "No se pudieron cargar las mascotas disponibles: " + error.message;
});
