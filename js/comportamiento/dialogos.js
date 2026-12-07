
export const dialogues = {

    kiwi: {
        silly: [
            "twin, tengo hambre.",
            "¿Soy yo o el suelo está muy suelo?",
            "bruh.",
            "Necesito hacer algo. No sé qué, pero algo.",
            "Tengo hardware de mamífero pero software de ave. ¿Qué hago?"
        ],

        diva: [
            "¿Y mi comida? La estoy esperando.",
            "No pienso moverme hasta que me atiendan.",
            "Espero que hayas venido con algo interesante.",
            "Arreglame las plumas, por favor. No me gusta cómo se ven hoy."
        ],

        sensible: [
            "¿Podrías quedarte un ratito conmigo?",
            "Hoy necesito un poquito de cariño.",
            "Me gusta cuando venís a visitarme.",
            "¿Me haces cariñito en la cabeza?"
        ],

        serio: [
            "Hola.",
            "Todo está en orden.",
            "¿Necesitabas algo?",
            "Estoy ocupado, pero puedo escucharte."
        ],

        chimera: [
            "A veces siento que soy muchas cosas a la vez.",
            "Cuando me miro al espejo, veo un reflejo diferente cada vez.",
            "Me gusta ser único, aunque a veces me confunda."
        ]
    },

    bunny: {
        silly: [
            "¡Hop hop!",
            "¿Tenés una zanahoria?",
            "¡Mirá lo que puedo hacer!"
        ],

        sensible: [
            "¿Te quedás conmigo?",
            "Me pone feliz verte.",
            "me rascas la cabezita?"
        ],

        diva: [
            "Espero que hayas traído algo para mí.",
            "Mi pelaje merece admiración.",
            "No me gusta que me toquen, pero puedo hacer una excepción."
        ]
    },

    flan: {
        silly: [
            "¡Pudin pudin!",
            "¿Me das un abrazo?",
            "Estoy temblando de emoción."
        ],

        serio: [
            "Hola.",
            "Qué día tranquilo."
        ],

        sensible: [
            "No te vayas todavía.",
            "Me gusta estar con vos."
        ]
    },

    crocodile: {
        "hembra.png": [
            "ÑAM.",
            "Voy a morderte.",
            "¡Mirá mis dientes!"
        ],

        "macho.png": [
            "BLEH",
            "Te voy a morder.",
            "¡Mirá mis dientes!"
        ],

    }

};

export function getDialogue(species, personality, needs = {}) {
    const speciesDialogues = dialogues[species] || {};
    const personalityDialogues = speciesDialogues[personality] || [];

    if (needs.hunger <= 25) {
        return "Tengo muchísima hambre...";
    }

    if (needs.energy <= 25) {
        return "Estoy agotado. Necesito descansar.";
    }

    if (needs.happiness <= 25) {
        return "Hoy no me siento muy feliz...";
    }

    if (personalityDialogues.length === 0) {
        return "¡Hola! Me alegra que hayas venido.";
    }

    return personalityDialogues[
        Math.floor(Math.random() * personalityDialogues.length)
    ];
}
