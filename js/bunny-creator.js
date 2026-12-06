
import { supabase } from "./supabase.js";

import {
  colorAssets,
  personalityAssets,
  earAssets,
  earColorCompatibility
} from "./bunny-attributes.js";

const assetRoot = "assets/pets/bnuy/";

const saveButton = document.getElementById("save-bunny");
const randomButton = document.getElementById("random-button");
const nameInput = document.getElementById("bunny-name");
const saveMessage = document.getElementById("save-message");

const controls = {
  color: document.getElementById("color-select"),
  personality: document.getElementById("personality-select"),
  earType: document.getElementById("ear-type-select"),
  earVariant: document.getElementById("ear-variant-select")
};

const layers = {
  base: document.getElementById("bunny-base"),
  color: document.getElementById("bunny-color"),
  colorLineart: document.getElementById("bunny-color-lineart"),
  ears: document.getElementById("bunny-ears"),
  earsLineart: document.getElementById("bunny-ears-lineart"),
  personality: document.getElementById("bunny-personality")
};

let isSaving = false;

// Construye la ruta de cada imagen.
function assetPath(path) {
  return assetRoot + path
    .split("/")
    .map(encodeURIComponent)
    .join("/");
}

// Carga o esconde una capa.
function setLayer(image, path) {
  if (!image) return;

  if (!path) {
    image.removeAttribute("src");
    image.style.display = "none";
    return;
  }

  image.style.display = "block";

  image.onerror = () => {
    console.error("No se encontró el recurso:", path);
    image.style.display = "none";
  };

  image.src = assetPath(path);
}

// Obtiene la carpeta compatible con el color actual.
function getEarFolder() {
  return earColorCompatibility[
    controls.earType.value
  ]?.[controls.color.value] ?? null;
}

// Busca las variantes disponibles.
function getAvailableEarVariants() {
  const type = controls.earType.value;
  const folder = getEarFolder();

  const entries = earAssets[type]?.[folder];

  if (!entries) return [];

  if (type !== "minilop") {
    return [folder];
  }

  return Object.keys(entries);
}

// Actualiza el selector de orejas.
function updateEarOptions() {
  const select = controls.earVariant;
  const previous = select.value;
  const variants = getAvailableEarVariants();

  select.innerHTML = "";

  if (!variants.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "No disponible para este color";

    select.appendChild(option);
    select.disabled = true;

    updateBunny();
    return;
  }

  select.disabled = false;

  variants.forEach(value => {
    const option = document.createElement("option");

    option.value = value;
    option.textContent =
      value.charAt(0).toUpperCase() + value.slice(1);

    select.appendChild(option);
  });

  if (variants.includes(previous)) {
    select.value = previous;
  }

  updateBunny();
}

// Obtiene las capas de las orejas seleccionadas.
function getEarLayers() {
  const type = controls.earType.value;
  const folder = getEarFolder();
  const variant = controls.earVariant.value;

  if (!folder || !variant) {
    return { color: null, lineart: null };
  }

  const folderEntries = earAssets[type]?.[folder];

  if (!folderEntries) {
    return { color: null, lineart: null };
  }

  return (
    type === "minilop"
      ? folderEntries[variant]
      : folderEntries
  ) ?? { color: null, lineart: null };
}

// Actualiza toda la vista previa.
function updateBunny() {
  setLayer(layers.base, "base.png");

  const bodyFiles =
    colorAssets[controls.color.value]?.files ?? [];

  setLayer(layers.color, bodyFiles[0] ?? null);
  setLayer(layers.colorLineart, bodyFiles[1] ?? null);

  const ears = getEarLayers();

  setLayer(layers.ears, ears.color);
  setLayer(layers.earsLineart, ears.lineart);

  const personality =
    controls.personality.value.replace(".png", "");

  setLayer(
    layers.personality,
    personalityAssets[personality] ?? null
  );
}

// Datos que se guardarán en Supabase.
function getAppearance() {
  const ears = getEarLayers();

  return {
    color: controls.color.value,
    personality: controls.personality.value.replace(".png", ""),
    ears: {
      type: controls.earType.value,
      variant: controls.earVariant.value,
      color_asset: ears.color,
      lineart_asset: ears.lineart
    }
  };
}

// Aleatorización.
function randomizeSelect(select) {
  if (!select || select.disabled) return;

  const options = [...select.options].filter(
    option => !option.disabled && option.value
  );

  if (!options.length) return;

  select.value =
    options[Math.floor(Math.random() * options.length)].value;
}

function randomizeBunny() {
  randomizeSelect(controls.color);
  randomizeSelect(controls.personality);
  randomizeSelect(controls.earType);

  updateEarOptions();

  randomizeSelect(controls.earVariant);

  updateBunny();
}

// Eventos de los selectores.
controls.color.addEventListener("change", updateEarOptions);
controls.earType.addEventListener("change", updateEarOptions);
controls.earVariant.addEventListener("change", updateBunny);
controls.personality.addEventListener("change", updateBunny);

// Comprobación de acceso beta.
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

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("is_beta_tester")
    .eq("id", user.id)
    .single();

  if (error) throw error;

  if (!profile?.is_beta_tester) {
    saveMessage.textContent =
      "El Bunny Maker está disponible solamente para beta testers.";

    saveButton.disabled = true;
    randomButton.disabled = true;

    Object.values(controls).forEach(control => {
      control.disabled = true;
    });

    return false;
  }

  return true;
}

// Guardado del Bunny.
async function saveBunny() {
  if (isSaving) return;

  const name = nameInput.value.trim();

  if (!name) {
    saveMessage.textContent =
      "¡Tu Bunny necesita un nombre!";

    nameInput.focus();
    return;
  }

  if (controls.earVariant.disabled) {
    saveMessage.textContent =
      "No hay una variante de orejas disponible para este color.";

    return;
  }

  isSaving = true;
  saveButton.disabled = true;
  randomButton.disabled = true;

  saveMessage.textContent = "Guardando tu Bunny...";

  try {
    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser();

    if (authError) throw authError;
    if (!user) throw new Error("Tu sesión expiró.");

    const { data: profile, error: profileError } =
      await supabase
        .from("profiles")
        .select("is_beta_tester")
        .eq("id", user.id)
        .single();

    if (profileError) throw profileError;

    if (!profile?.is_beta_tester) {
      throw new Error(
        "El Bunny Maker está reservado para beta testers."
      );
    }

    const now = new Date().toISOString();

    const { error: insertError } = await supabase
      .from("pets")
      .insert({
        id: crypto.randomUUID(),
        owner_id: user.id,
        name,
        slot: "bunny",
        species: "bunny",
        personality: controls.personality.value.replace(".png", ""),
        appearance: getAppearance(),
        needs: {
          hunger: 100,
          satisfaction: 100
        },
        created_at: now,
        last_updated: now
      });

    if (insertError) throw insertError;

    saveMessage.textContent =
      "¡Tu Bunny ya forma parte de MeraPets!";

    saveButton.textContent = "Bunny guardado";

  } catch (error) {
    console.error("Error guardando Bunny:", error);

    saveMessage.textContent =
      "No se pudo guardar: " + error.message;

    saveButton.disabled = false;
    randomButton.disabled = false;

    isSaving = false;
  }
}

// Botones.
randomButton.addEventListener("click", randomizeBunny);
saveButton.addEventListener("click", saveBunny);

// Inicio.
async function initialize() {
  try {
    saveButton.disabled = true;
    randomButton.disabled = true;

    saveMessage.textContent = "Comprobando acceso beta...";

    const allowed = await checkBetaAccess();

    if (!allowed) return;

    saveButton.disabled = false;
    randomButton.disabled = false;

    saveMessage.textContent = "";

    updateEarOptions();
    updateBunny();

  } catch (error) {
    console.error("Error iniciando Bunny Maker:", error);

    saveMessage.textContent =
      "No se pudo abrir el creador: " + error.message;
  }
}

initialize();
