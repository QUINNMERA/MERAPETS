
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

// EVITAR CARGAS INFINITAS
function withTimeout(promise, description) {
    return Promise.race([
        promise,
        new Promise((_, reject) => {
            setTimeout(() => {
                reject(new Error(
                    "Tiempo agotado al " + description +
                    ". Revisá tu conexión con Supabase."
                ));
            }, 15000);
        })
    ]);
}

// MOSTRAR ERROR
function showError(error) {
    console.error("Error en MeraPets:", error);

    message.textContent = "No se pudieron cargar las mascotas: " +
        error.message;

    selector.innerHTML = "";

    const option = document.createElement("option");
    option.textContent = "Error al cargar";
    selector.appendChild(option);
}

// CARGAR MASCOTAS
async function loadPets() {
    try {
        console.log("MeraPets: iniciando carga...");

        message.textContent = "Conectando con Supabase...";
        selector.innerHTML =
            '<option value="">Conectando...</option>';

        // COMPROBAR USUARIO
        console.log("MeraPets: comprobando sesión...");

        const { data, error: userError } = await withTimeout(
            supabase.auth.getUser(),
            "comprobar la sesión"
        );

        if (userError) throw userError;

        const user = data.user;

        if (!user) {
            window.location.replace("index.html");
            return;
        }

        console.log("MeraPets: usuario encontrado:", user.id);

        // BUSCAR MASCOTAS
        message.textContent = "Buscando tus mascotas...";
        console.log("MeraPets: consultando mascotas...");

        const { data: pets, error } = await withTimeout(
            supabase
                .from("pets")
                .select("id, name, species, personality, appearance")
                .eq("owner_id", user.id),
            "buscar las mascotas"
        );

        if (error) throw error;

        playerPets = pets || [];

        console.log("MeraPets: mascotas encontradas:", playerPets);

        if (playerPets.length === 0) {
            window.location.replace("flan-creator.html");
            return;
        }

        // LLENAR MENÚ
        selector.innerHTML = "";

        playerPets.forEach((petData) => {
            const option = document.createElement("option");

            option.value = petData.id;
            option.textContent =
                petData.name || "Mascota sin nombre";

            selector.appendChild(option);
        });

        // MOSTRAR PRIMERA MASCOTA
        selector.value = playerPets[0].id;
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

        console.log("MeraPets: pradera cargada correctamente.");

    } catch (error) {
        showError(error);
    }
}

// MOSTRAR MASCOTA
function displayPet(flan) {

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
            Math.max(0, field.clientWidth - pet.offsetWidth);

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
