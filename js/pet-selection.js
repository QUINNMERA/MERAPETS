
import { supabase } from "./supabase.js";
import { PET_SPECIES } from "./pet-species.js";

const speciesContainer = document.getElementById("species-options");
const personalityContainer = document.getElementById("personality-container");
const personalitySelect = document.getElementById("new-pet-personality");
const nameContainer = document.getElementById("name-container");
const nameInput = document.getElementById("new-pet-name");
const continueButton = document.getElementById("continue-pet-creation");
const creationMessage = document.getElementById("creation-message");

let selectedSpecies = null;
let selectedPersonality = null;
let isBetaTester = false;

// COMPROBAR USUARIO
async function loadAccess() {
    const { data: { user }, error: authError } =
        await supabase.auth.getUser();

    if (authError) throw authError;

    if (!user) {
        window.location.replace("index.html");
        return;
    }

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

    // Marcar tarjeta seleccionada
    document.querySelectorAll(".species-card").forEach(card => {
        card.classList.remove("selected");
    });

    selectedCard.classList.add("selected");

    // Reiniciar personalidad
    personalitySelect.innerHTML = "";

    species.personalities.forEach(personality => {
        const option = document.createElement("option");

        option.value = personality.id;
        option.textContent = personality.name;

        personalitySelect.appendChild(option);
    });

    // Mostrar campos
    personalityContainer.hidden = false;
    nameContainer.hidden = false;

    // Reiniciar nombre al cambiar de especie
    nameInput.value = "";

    // Comprobar si tiene personalidades disponibles
    if (species.personalities.length === 0) {
        personalitySelect.innerHTML =
            '<option value="">Personalidades próximamente</option>';

        selectedPersonality = null;
        continueButton.disabled = true;

        creationMessage.textContent =
            "Esta especie todavía no tiene personalidades configuradas.";

        return;
    }

    // Seleccionar primera personalidad
    personalitySelect.selectedIndex = 0;
    selectedPersonality = personalitySelect.value;

    creationMessage.textContent = "";

    updateContinueButton();
}

// ACTUALIZAR BOTÓN
function updateContinueButton() {
    selectedPersonality = personalitySelect.value;

    const hasName = nameInput.value.trim().length > 0;

    continueButton.disabled =
        !selectedSpecies ||
        !selectedPersonality ||
        !hasName;
}

// ESCUCHAR CAMBIOS
personalitySelect.addEventListener("change", updateContinueButton);

nameInput.addEventListener("input", updateContinueButton);

// CONTINUAR
continueButton.addEventListener("click", () => {
    const petName = nameInput.value.trim();

    if (!selectedSpecies) {
        creationMessage.textContent = "¡Primero elegí una especie!";
        return;
    }

    if (!selectedPersonality) {
        creationMessage.textContent = "¡Elegí una personalidad!";
        return;
    }

    if (!petName) {
        creationMessage.textContent = "¡Tu mascota necesita un nombre!";
        nameInput.focus();
        return;
    }

    const selection = {
        name: petName,
        species: selectedSpecies.id,
        personality: selectedPersonality
    };

    console.log("Selección de mascota:", selection);

    creationMessage.textContent =
        `¡${petName} está listo para encontrar su hogar!`;

    window.dispatchEvent(
        new CustomEvent("pet-selection-ready", {
            detail: selection
        })
    );
});

// INICIAR
loadAccess().catch(error => {
    console.error("Error cargando selector de mascotas:", error);

    creationMessage.textContent =
        "No se pudieron cargar las mascotas disponibles.";
});
