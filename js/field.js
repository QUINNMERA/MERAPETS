import { supabase } from "./supabase.js";

// ELEMENTOS
const pet = document.getElementById("pet");
const petName = document.getElementById("pet-name");

const bodyImage = document.getElementById("pet-body");
const personalityImage = document.getElementById("pet-personality");
const mouthImage = document.getElementById("pet-mouth");
const extraImage = document.getElementById("pet-extra");

const message = document.getElementById("field-message");

const basePath = "assets/pets/flan/";

// CARGAR MASCOTA
async function loadPet() {
    try {
        const { data: { user }, error: userError } =
            await supabase.auth.getUser();

        if (userError || !user) {
            window.location.replace("index.html");
            return;
        }

        const { data: flan, error } = await supabase
            .from("pets")
            .select("id, name, species, personality, appearance")
            .eq("owner_id", user.id)
            .eq("species", "flan")
            .maybeSingle();

        if (error) throw error;

        if (!flan) {
            window.location.replace("flan-creator.html");
            return;
        }

        // NOMBRE
        petName.textContent = flan.name || "Mi Flan";

        // APARIENCIA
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

        // LINEART
        document.getElementById("pet-lineart").src =
            basePath + "mainbody/base.png";

        message.textContent = "";

        startMovement();

    } catch (error) {
        console.error("Error cargando mascota:", error);
        message.textContent =
            "No se pudo cargar tu mascota: " + error.message;
    }
}

// MOVIMIENTO
function startMovement() {
    const positions = [0.08, 0.36, 0.68, 0.42, 0.08];

    let currentPosition = 0;

    function movePet() {
        const field = document.getElementById("field");

        const availableSpace =
            field.clientWidth - pet.offsetWidth;

        const nextPosition = positions[currentPosition];

        const currentLeft = parseFloat(pet.style.left) || pet.offsetLeft;
const nextLeft = availableSpace * nextPosition;

// Si va hacia la izquierda, mira hacia la izquierda.
// Si va hacia la derecha, mira hacia la derecha.
if (nextLeft < currentLeft) {
    pet.style.transform = "scaleX(-1)";
} else if (nextLeft > currentLeft) {
    pet.style.transform = "scaleX(1)";
}

pet.style.left = nextLeft + "px";
        pet.style.left =
            (availableSpace * nextPosition) + "px";
            

        currentPosition++;

        if (currentPosition >= positions.length) {
            currentPosition = 0;
        }

        // Esperar antes del siguiente movimiento
        setTimeout(movePet, 6500);
    }

    // Primera pausa antes de moverse
    setTimeout(movePet, 5000);
}

// INICIAR
loadPet();