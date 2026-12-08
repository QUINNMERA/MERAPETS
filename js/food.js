//MOVER CONST FOOD DESPUÈS A OTRO ARCHIVO W
const foods = {
    pancho: {
        name: "Pancho",
        image: "assets/food/pancho.png",
        amount: 3,
        effects: {
            hunger: 30,
            energy: 0,
            happiness: 5,
            hygiene: 0
        }
    },

    bebida: {
        name: "Bebida energética",
        image: "assets/food/bebida.png",
        amount: 3,
        effects: {
            hunger: 5,
            energy: 30,
            happiness: 5,
            hygiene: 0
        }
    },

    torta: {
        name: "Torta de frutilla",
        image: "assets/food/torta.png",
        amount: 3,
        effects: {
            hunger: 20,
            energy: 0,
            happiness: 25,
            hygiene: 0
        }
    },

    empanada: {
        name: "Empanada",
        image: "assets/food/empanada.png",
        amount: 3,
        effects: {
            hunger: 35,
            energy: 0,
            happiness: 5,
            hygiene: 0
        }
    }
};

const inventory = document.getElementById("food-inventory");
const petArt = document.getElementById("pet-art");

let draggedFood = null;
let foodGhost = null;

// Crear inventario
function renderInventory() {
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

// Alimentar mascota
function feedPet(foodId) {
    const food = foods[foodId];

    if (!food || food.amount <= 0) return;

    food.amount--;

    // Avisar al sistema de mascotas qué alimento se utilizó.
    document.dispatchEvent(
        new CustomEvent("merapets:feed", {
            detail: {
                foodId,
                foodName: food.name,
                effects: food.effects
            }
        })
    );

    renderInventory();
}

renderInventory();
