import { supabase } from "./supabase.js";
let foods = {};

const inventory = document.getElementById("food-inventory");
const petArt = document.getElementById("pet-art");

let draggedFood = null;
let foodGhost = null;

// Cargar comidas desde Supabase
async function loadFoodInventory() {
    const { data: { user }, error: authError } =
        await supabase.auth.getUser();

    if (authError || !user) {
        console.error("No se pudo obtener el usuario.");
        return;
    }

    console.log("USUARIO ACTUAL:", user.id);

    const { data, error } = await supabase
        .from("inventory")
        .select(`
            item_id,
            quantity,
            items (
                id,
                name,
                slug,
                category,
                metadata
            )
        `)
        .eq("owner_id", user.id);

    // DEBUG
    console.log("INVENTARIO RECIBIDO:", data);
    console.log("ERROR:", error);
    console.log("CANTIDAD DE OBJETOS:", data?.length);

    if (error) {
        console.error("Error cargando inventario:", error);
        return;
    }

    foods = {};

    data.forEach(row => {
        const item = row.items;

        if (!item || !["food", "dessert"].includes(item.category)) {
            return;
        }

        foods[item.slug] = {
            id: item.id,
            name: item.name,
            image: item.metadata?.image,
            amount: row.quantity,
            effects: item.metadata?.effects || {}
        };
    });

    console.log("COMIDAS CARGADAS:", foods);

    renderInventory();
}

// Dibujar inventario
function renderInventory() {
    if (!inventory) {
        console.error("No se encontró #food-inventory");
        return;
    }

    inventory.innerHTML = "";

    Object.entries(foods).forEach(([id, food]) => {
        const item = document.createElement("div");
        item.className = "food-item";

        item.innerHTML = `
            <img src="${food.image}" alt="${food.name}">
            <span class="food-amount">${food.amount}</span>
        `;

        item.title = food.name;

        if (food.amount <= 0) {
            item.classList.add("empty");
        }

        item.addEventListener("pointerdown", (event) => {
            if (food.amount <= 0) return;

            event.preventDefault();
            startDragging(id, event);
        });

        inventory.appendChild(item);
    });
}

// Empezar a arrastrar
function startDragging(foodId, event) {
    draggedFood = foodId;

    foodGhost = document.createElement("img");
    foodGhost.src = foods[foodId].image;
    foodGhost.className = "food-ghost";

    document.body.appendChild(foodGhost);

    moveGhost(event);

    document.addEventListener("pointermove", moveGhost);
    document.addEventListener("pointerup", stopDragging, { once: true });
}

// La comida sigue al cursor
function moveGhost(event) {
    if (!foodGhost) return;

    foodGhost.style.left = `${event.clientX}px`;
    foodGhost.style.top = `${event.clientY}px`;
}

// Soltar comida
function stopDragging(event) {
    document.removeEventListener("pointermove", moveGhost);

    if (!draggedFood || !foodGhost) return;

    const element = document.elementFromPoint(
        event.clientX,
        event.clientY
    );

    const droppedOnPet = element?.closest("#pet-art");

    if (droppedOnPet) {
        feedPet(draggedFood);
    }

    foodGhost.remove();
    foodGhost = null;
    draggedFood = null;
}

async function feedPet(foodId) {
    const food = foods[foodId];

    if (!food || food.amount <= 0 || food.isFeeding) return;

    // Evitar dobles clics mientras se procesa el consumo.
    food.isFeeding = true;

    try {
        const { data: newQuantity, error } = await supabase.rpc(
            "consume_inventory_item",
            {
                p_item_id: food.id
            }
        );

        if (error) {
            console.error("Error consumiendo alimento:", error);
            return;
        }

        // Actualizar cantidad con el valor devuelto por Supabase.
        food.amount = newQuantity;

        renderInventory();

        // Avisar al sistema de mascotas.
        document.dispatchEvent(
            new CustomEvent("merapets:feed", {
                detail: {
                    itemId: food.id,
                    foodId,
                    foodName: food.name,
                    effects: food.effects
                }
            })
        );

    } catch (error) {
        console.error("Error alimentando mascota:", error);

    } finally {
        food.isFeeding = false;
    }
}

// Inicializar
loadFoodInventory();
