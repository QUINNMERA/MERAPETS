import { supabase } from "./supabase.js";
import { colorAssets, personalityAssets, earAssets, allowedEars } from "./bunny-attributes.js";

console.log("MeraPets: Bunny Maker cargado");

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
let isBetaTester = false;

function assetPath(path) {
  return assetRoot + path.split("/").map(encodeURIComponent).join("/");
}

function setLayer(image, path) {
  if (!image) return;
  if (!path) {
    image.removeAttribute("src");
    image.style.display = "none";
    return;
  }
  image.onerror = () => {
    console.error("No se encontró el recurso:", path);
    image.style.display = "none";
  };
  image.style.display = "block";
  image.src = assetPath(path);
}

function getAllowedTypes(color = controls.color.value) {
  return allowedEars[color] || {};
}

function updateEarTypeAvailability() {
  const allowedTypes = getAllowedTypes();
  Array.from(controls.earType.options).forEach(option => {
    option.disabled = !allowedTypes[option.value];
  });

  if (!allowedTypes[controls.earType.value]) {
    const firstValidType = Object.keys(allowedTypes)[0];
    if (firstValidType) controls.earType.value = firstValidType;
  }
}

function getEarOptions() {
  const type = controls.earType.value;
  const allowedVariants = getAllowedTypes()[type] || [];
  const available = earAssets[type] || {};

  // Para minilop, las variantes viven dentro de una subcarpeta de color.
  if (type === "minilop") {
    const folder = allowedVariants[0];
    return folder && available[folder] ? Object.keys(available[folder]) : [];
  }

  return allowedVariants.filter(key => Boolean(available[key]));
}

function updateEarOptions() {
  updateEarTypeAvailability();
  const options = getEarOptions();
  const previousValue = controls.earVariant.value;
  controls.earVariant.innerHTML = "";

  options.forEach(value => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value.charAt(0).toUpperCase() + value.slice(1);
    controls.earVariant.appendChild(option);
  });

  controls.earVariant.disabled = options.length === 0;
  if (options.length) {
    controls.earVariant.value = options.includes(previousValue) ? previousValue : options[0];
  }
  updateBunny();
}

function getEarLayers() {
  const type = controls.earType.value;
  const variant = controls.earVariant.value;
  const allowed = getAllowedTypes()[type] || [];
  if (!allowed.includes(type === "minilop" ? allowed[0] : variant)) return null;

  if (type === "minilop") {
    const folder = allowed[0];
    return earAssets.minilop[folder]?.[variant] || null;
  }
  return earAssets[type]?.[variant] || null;
}

function updateBunny() {
  const color = controls.color.value;
  const colorFiles = colorAssets[color]?.files || [];
  const earLayers = getEarLayers();

  setLayer(layers.base, "base.png");

  // Los colores con dos capas conservan ambas; caramelo/Capa 5 y Capa 6
  // son variantes separadas y por eso cada una aparece como una opción propia.
  setLayer(layers.color, colorFiles[0] || null);
  setLayer(layers.colorLineart, colorFiles[1] || null);

  // Si algo inválido llegara desde el HTML o desde un estado viejo,
  // no se borra la imagen: se conserva la última combinación válida.
  if (earLayers) {
    setLayer(layers.ears, earLayers.color);
    setLayer(layers.earsLineart, earLayers.lineart);
  }

  const personality = controls.personality.value.replace(".png", "");
  setLayer(layers.personality, personalityAssets[personality] || null);
}

function getAppearance() {
  const selectedEarLayers = getEarLayers();
  if (!selectedEarLayers) throw new Error("La combinación de orejas no está permitida.");

  return {
    color: controls.color.value,
    personality: controls.personality.value.replace(".png", ""),
    ears: {
      type: controls.earType.value,
      variant: controls.earVariant.value,
      color_asset: selectedEarLayers.color,
      lineart_asset: selectedEarLayers.lineart
    }
  };
}

function randomizeSelect(select) {
  if (!select || select.disabled) return;
  const options = Array.from(select.options).filter(option => !option.disabled && option.value);
  if (!options.length) return;
  select.value = options[Math.floor(Math.random() * options.length)].value;
}

function randomizeBunny() {
  randomizeSelect(controls.color);
  randomizeSelect(controls.personality);
  updateEarOptions();
  randomizeSelect(controls.earType);
  updateEarOptions();
  randomizeSelect(controls.earVariant);
  updateBunny();
}

controls.color.addEventListener("change", updateEarOptions);
controls.earType.addEventListener("change", updateEarOptions);
controls.earVariant.addEventListener("change", updateBunny);
controls.personality.addEventListener("change", updateBunny);

async function checkBetaAccess() {
  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) throw authError;
  if (!user) {
    window.location.replace("index.html");
    return false;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("is_beta_tester")
    .eq("id", user.id)
    .single();
  if (profileError) throw profileError;

  isBetaTester = Boolean(profile?.is_beta_tester);
  if (!isBetaTester) {
    saveMessage.textContent = "El Bunny Maker está disponible solamente para beta testers.";
    saveButton.disabled = true;
    randomButton.disabled = true;
    Object.values(controls).forEach(control => { control.disabled = true; });
    return false;
  }
  return true;
}

async function saveBunny() {
  if (isSaving) return;
  const name = nameInput.value.trim();
  if (!name) {
    saveMessage.textContent = "¡Tu Bunny necesita un nombre!";
    nameInput.focus();
    return;
  }

  let appearance;
  try {
    appearance = getAppearance();
  } catch (error) {
    saveMessage.textContent = error.message;
    return;
  }

  isSaving = true;
  saveButton.disabled = true;
  randomButton.disabled = true;
  saveMessage.textContent = "Guardando tu Bunny...";

  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError) throw authError;
    if (!user) throw new Error("Tu sesión expiró.");

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("is_beta_tester")
      .eq("id", user.id)
      .single();
    if (profileError) throw profileError;
    if (!profile?.is_beta_tester) throw new Error("El Bunny Maker está reservado para beta testers.");

    const now = new Date().toISOString();
    const { error: insertError } = await supabase.from("pets").insert({
      id: crypto.randomUUID(),
      owner_id: user.id,
      name,
      slot: "bunny",
      species: "bunny",
      personality: controls.personality.value.replace(".png", ""),
      appearance,
      needs: { hunger: 100, satisfaction: 100 },
      created_at: now,
      last_updated: now
    });
    if (insertError) throw insertError;

    saveMessage.textContent = "¡Tu Bunny ya forma parte de MeraPets!";
    saveButton.textContent = "Bunny guardado";
  } catch (error) {
    console.error("Error guardando Bunny:", error);
    saveMessage.textContent = "No se pudo guardar: " + error.message;
    saveButton.disabled = false;
    randomButton.disabled = false;
    isSaving = false;
  }
}

randomButton.addEventListener("click", randomizeBunny);
saveButton.addEventListener("click", saveBunny);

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
  } catch (error) {
    console.error("Error iniciando Bunny Maker:", error);
    saveMessage.textContent = "No se pudo abrir el creador: " + error.message;
  }
}

initialize();
