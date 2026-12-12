import { personalityAssets } from "./bunny-attributes.js";

// CATÁLOGO DE MASCOTAS DE MERAPETS
// Para agregar una especie nueva, agregá otro objeto a PET_SPECIES.

export const PET_SPECIES = [
    {
        id: "bunny",
        name: "Bunny",
        description: "Un conejito lleno de personalidad.",
        icon: "🐰",

        // Imagen ilustrativa, NO es la mascota del jugador.
        preview: null,

        betaOnly: false,

        personalities: Object.keys(personalityAssets).map(key => ({
            id: key,
            name: key.charAt(0).toUpperCase() + key.slice(1)
        }))
    },

    {
        id: "kiwi",
        name: "Kiwi",
        description: "Un pequeño pájaro con mucho carácter.",
        icon: "🐤",

        preview: null,

        betaOnly: false,

        personalities: [
            { id: "chimera", name: "Quimera" },
            { id: "diva", name: "Diva" },
            { id: "flojo", name: "Flojo" },
            { id: "forro", name: "Forro" },
            { id: "sensible", name: "Sensible" },
            { id: "serio", name: "Serio" },
            { id: "silly", name: "Silly" }
        ]
    },

    {
        id: "raccoon",
        name: "Mapache",
        description: "Un pequeño mapache con una personalidad única.",
        icon: "🦝",

        preview: null,

        betaOnly: true,

        personalities: [
            { id: "silly", name: "Silly" },
            { id: "diva", name: "Diva" },
            { id: "sensible", name: "Sensible" },
            { id: "serio", name: "Serio" },
            { id: "flojo", name: "Flojo" },
            { id: "forro", name: "Forro" }
        ]
    },

    {
        id: "crocodile",
        name: "Cocodrilo",
        description: "Una criatura de aspecto imponente.",
        icon: "🐊",

        preview: null,

        betaOnly: true,

        // Agregar acá las personalidades exactas
        // disponibles en crocodile-creator.html.
        personalities: []
    }
];