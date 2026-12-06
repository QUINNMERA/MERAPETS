
import { supabase } from "./supabase.js";

console.log("1. FLAN CREATOR CARGADO");

// COMPROBAR SESIÓN
const { data: { user }, error: userError } =
    await supabase.auth.getUser();

if (userError || !user) {
    window.location.replace("index.html");
    throw new Error("No hay una sesión iniciada.");
}

// COMPROBAR SI YA EXISTE UN FLAN
const { data: existingFlan, error: checkError } =
    await supabase
        .from("pets")
        .select("id")
        .eq("owner_id", user.id)
        .eq("species", "flan")
        .maybeSingle();

if (checkError) {
    console.error("Error comprobando Flan:", checkError);
    throw checkError;
}

if (existingFlan) {
    window.location.replace("field.html");
    throw new Error("Ya existe un Flan para esta cuenta.");
}

// RUTAS
const basePath = "assets/pets/flan/";

// ELEMENTOS
const flavorSelect = document.getElementById("flavor-select");
const personalitySelect = document.getElementById("personality-select");
const mouthSelect = document.getElementById("mouth-select");
const extraSelect = document.getElementById("extra-select");
const flanNameInput = document.getElementById("flan-name");

const bodyImage = document.getElementById("flan-body");
const personalityImage = document.getElementById("flan-personality");
const mouthImage = document.getElementById("flan-mouth");
const extraImage = document.getElementById("flan-extra");

const randomButton = document.getElementById("random-button");
const saveButton = document.getElementById("save-flan");
const saveMessage = document.getElementById("save-message");

// ACTUALIZAR VISTA PREVIA
function updateFlan() {
    bodyImage.src =
        basePath + "mainbody/sabor/" + flavorSelect.value;

    personalityImage.src =
        basePath + "mainbody/personalidad/" + personalitySelect.value;

    mouthImage.src =
        basePath + "mainbody/boca/" + mouthSelect.value;

    extraImage.src =
        basePath + "extra/" + extraSelect.value;
}

// ACTUALIZAR AL CAMBIAR OPCIONES
flavorSelect.addEventListener("change", updateFlan);
personalitySelect.addEventListener("change", updateFlan);
mouthSelect.addEventListener("change", updateFlan);
extraSelect.addEventListener("change", updateFlan);

// GENERAR COMBINACIÓN ALEATORIA
function randomizeSelect(select) {
    const options = Array.from(select.options);

    select.selectedIndex =
        Math.floor(Math.random() * options.length);
}

randomButton.addEventListener("click", () => {
    randomizeSelect(flavorSelect);
    randomizeSelect(personalitySelect);
    randomizeSelect(mouthSelect);
    randomizeSelect(extraSelect);

    updateFlan();
});

// GUARDAR FLAN
async function saveFlan() {
    saveButton.disabled = true;
    saveMessage.textContent = "Guardando tu Flan...";

    try {
        const { data: { user }, error: userError } =
            await supabase.auth.getUser();

        if (userError || !user) {
            throw new Error("Primero tenés que iniciar sesión.");
        }

        // COMPROBAR FLAN EXISTENTE
        const { data: existingFlan, error: checkError } =
            await supabase
                .from("pets")
                .select("id")
                .eq("owner_id", user.id)
                .eq("species", "flan")
                .maybeSingle();

        if (checkError) throw checkError;

        if (existingFlan) {
            throw new Error("¡Ya tenés tu Flan!");
        }

        // PERSONALIZACIÓN
        const appearance = {
            flavor: flavorSelect.value,
            mouth: mouthSelect.value,
            extra: extraSelect.value
        };

        const personalityKey =
            personalitySelect.value.replace(/\.png$/i, "");

        const petName = flanNameInput.value.trim();

            if (!petName) {
                throw new Error("¡Tu Flan necesita un nombre!");
}
        const now = new Date().toISOString();

        // INSERTAR EN SUPABASE
        const { error: insertError } = await supabase
            .from("pets")
            .insert({
    id: crypto.randomUUID(),
    owner_id: user.id,
    name: petName,
    slot: "flan",
    species: "flan",
    personality: personalityKey,
    appearance: appearance,
    needs: {
        hunger: 100,
        satisfaction: 100
    },
    created_at: now,
    last_updated: now
});
        if (insertError) throw insertError;

        saveMessage.textContent =
            "¡Tu Flan fue creado! Ya es parte de Paradise Online.";

        saveButton.textContent = "Flan guardado";

        console.log("¡FLAN GUARDADO CORRECTAMENTE!");

        window.location.href = "field.html";

    } catch (error) {
        console.error("Error guardando Flan:", error);

        saveMessage.textContent =
            "No se pudo guardar tu Flan: " + error.message;

        saveButton.disabled = false;
    }
}

// CONECTAR BOTÓN DE GUARDADO
console.log("2. BOTÓN ENCONTRADO:", saveButton);

saveButton.addEventListener("click", () => {
    console.log("3. BOTÓN PRESIONADO");
    saveFlan();
});

// PRIMERA APARICIÓN
updateFlan();
