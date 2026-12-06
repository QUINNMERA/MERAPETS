
import { supabase } from "./supabase.js";

// ELEMENTOS
const pet = document.getElementById("pet");
const petName = document.getElementById("pet-name");
const message = document.getElementById("field-message");
const selector = document.getElementById("pet-selector");

const bodyImage = document.getElementById("pet-body");
const personalityImage = document.getElementById("pet-personality");
const mouthImage = document.getElementById("pet-mouth");
const extraImage = document.getElementById("pet-extra");
const lineartImage = document.getElementById("pet-lineart");

const basePath = "assets/pets/flan/";

let playerPets = [];

// CARGAR MASCOTAS DEL JUGADOR
async function loadPets() {
    try {
        const { data: { user }, error: userError } =
            await supabase.auth.getUser();

        if (userError || !user) {
            window.location.replace("index.html");
            return;
        }

        const { data: pets, error } = await supabase
            .from("pets")
            .select("id, name, species, personality, appearance")
            .eq("owner_id", user.id);

        if (error) throw error;

        playerPets = pets || [];

        if (playerPets.length === 0) {
            window.location.replace("flan-creator.html");
            return;
        }

        // LLENAR SELECTOR
        selector.innerHTML = "";

        playerPets.forEach((petData) => {
            const option = document.createElement("option");

            option.value = petData.id;
            option.textContent =
                petData.name || "Mascota sin nombre";

            selector.appendChild(option);
        });

        // MOSTRAR PRIMERA MASCOTA
        displayPet(playerPets[0]);

        // CAMBIAR MASCOTA
        selector.addEventListener("change", () => {
            const selectedPet = playerPets.find(
                p => p.id === selector.value
            );

            if (selectedPet) {
                displayPet(selectedPet);
            }
        });

        message.textContent = "";

        startMovement();

    } catch (error) {
    console.error("Error cargando mascotas:", error);

    message.textContent =
        "Error: " + error.message;

    selector.innerHTML = "";

    const option = document.createElement("option");
    option.textContent = "Error al cargar mascotas";
    selector.appendChild(option);
}
}

// MOSTRAR MASCOTA
function displayPet(flan) {

    // Por ahora solamente tenemos configurado el aspecto del Flan.
    if (flan.species !== "flan") {
        message.textContent =
            "Esta especie todavía no está disponible en la pradera.";

        pet.style.display = "none";
        return;
    }

    pet.style.display = "block";
    message.textContent = "";

    petName.textContent = flan.name || "Mi Flan";

    const appearance = flan.appearance || {};

    bodyImage.src =
        basePath + "mainbody/sabor/" + appearance.flavor;

    personalityImage.src =
        basePath + "mainbody/personalidad/" +
        flan.personality + ".png";

    mouthImage.src =
        basePath + "mainbody/boca/" + appearance.mouth;

    extraImage.src =
        basePath + "extra/" + appearance.extra;

    lineartImage.src =
        basePath + "mainbody/base.png";
}

// MOVIMIENTO
function startMovement() {
    const positions = [0.08, 0.36, 0.68, 0.42, 0.08];

    let currentPosition = 0;

    function movePet() {
        if (pet.style.display === "none") {
            setTimeout(movePet, 6500);
            return;
        }

        const field = document.getElementById("field");

        const availableSpace =
            field.clientWidth - pet.offsetWidth;

        const nextPosition = positions[currentPosition];
        const nextLeft = availableSpace * nextPosition;

        const currentLeft = pet.offsetLeft;

        if (nextLeft < currentLeft) {
            pet.style.transform = "scaleX(-1)";
        } else if (nextLeft > currentLeft) {
            pet.style.transform = "scaleX(1)";
        }

        pet.style.left = nextLeft + "px";

        currentPosition++;

        if (currentPosition >= positions.length) {
            currentPosition = 0;
        }

        setTimeout(movePet, 6500);
    }

    setTimeout(movePet, 5000);
}

// INICIAR
loadPets();
