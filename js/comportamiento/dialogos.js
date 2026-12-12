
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

    },


    raccoon: {
     
        silly: [
        "¿Sabías que puedo abrir cosas? No sé cerrarlas, pero puedo abrirlas.",
        "Encontré una piedrita. Ahora es mi piedrita.",
        "¿Qué pasa si me meto ahí?",
        "Tengo un plan. No es un buen plan, pero es un plan.",
        "¡MIRÁ! ¡Una cosa!",
        "¿Vos también sentís que hoy es un día para hacer pavadas?",
        "Me comí algo del suelo. No preguntes.",
        "¿Y si corremos en círculos?",
        "Tengo una idea brillante. Se me olvidó.",
        "Jejeje. No hice nada. Todavía."
    ],

    diva: [
        "¿Así pensás recibirme? Esperaba algo mejor.",
        "Mi pelaje está impecable. Podés admirarlo.",
        "No estoy de mal humor. Simplemente no estás a mi altura.",
        "Necesito atención. Mucha.",
        "¿Dónde está mi comida? No pienso esperar toda la tarde.",
        "Podés acariciarme. Pero hacelo bien.",
        "Hoy estoy particularmente precioso.",
        "No cualquiera tiene el privilegio de cuidarme.",
        "¿Podrías acomodarme un poquito las orejas?",
        "Acepto cumplidos, gracias."
    ],

    sensible: [
        "Me gusta cuando venís a verme.",
        "¿Podrías quedarte un ratito más?",
        "A veces me siento solito cuando no estás.",
        "Me hace feliz que te acuerdes de mí.",
        "¿Me das un abracito?",
        "Tu compañía me tranquiliza.",
        "Hoy necesito un poquito de cariño.",
        "Me gusta dormir sabiendo que estás cerca.",
        "¿Puedo apoyarme en vos?",
        "Gracias por cuidarme."
    ],

    serio: [
        "Hola. Todo está tranquilo.",
        "Estuve observando el entorno.",
        "No tengo nada que reportar.",
        "¿Necesitabas algo?",
        "He terminado de descansar.",
        "Todo está bajo control.",
        "Prefiero mantenerme ocupado.",
        "No veo motivos para preocuparme.",
        "Es un buen día para estar tranquilo.",
        "Estoy escuchando."
    ],

    flojo: [
        "Cinco minutitos más...",
        "¿Es obligatorio levantarse?",
        "Tengo sueño. Siempre tengo sueño.",
        "Podría hacer eso... mañana.",
        "Qué cansancio existir.",
        "Me acomodé acá. Ya no me muevo.",
        "¿No podés traerme la comida hasta acá?",
        "Estoy ocupado descansando.",
        "Mi actividad favorita es no hacer nada.",
        "Despertame cuando haya algo interesante."
    ],

    forro: [
        "¿Qué mirás?",
        "No necesito tu ayuda. Bueno, quizás sí.",
        "Tardaste bastante en venir, ¿no?",
        "Qué criatura tan peculiar sos.",
        "No me toques la cola.",
        "¿Eso era todo? Qué decepción.",
        "Te estaba esperando. No te emociones.",
        "No estoy de mal humor. Vos me ponés de mal humor.",
        "Si me caigo, no te rías.",
        "Andá a buscarme algo rico. Dale."
    ]
},


};

export function getDialogue(species, personality, needs = {}, petId = "default") {

    const speciesDialogues = dialogues[species] || {};
    const personalityDialogues = speciesDialogues[personality] || [];

    const storageKey = `merapets_dialogues_${petId}`;

    let history = {};

    try {
        history = JSON.parse(localStorage.getItem(storageKey)) || {};
    } catch {
        history = {};
    }

    // ==========================================
    // DIÁLOGOS ESPECIALES
    // ==========================================

    let specialDialogue = null;

    if (needs.hunger <= 25) {
        specialDialogue = "Tengo muchísima hambre...";
    } else if (needs.energy <= 25) {
        specialDialogue = "Estoy agotado. Necesito descansar.";
    } else if (needs.happiness <= 25) {
        specialDialogue = "Hoy no me siento muy feliz...";
    }

    if (specialDialogue) {
        const specialKey = "special";
        const specialHistory = history[specialKey] || [];

        if (!specialHistory.includes(specialDialogue)) {
            specialHistory.push(specialDialogue);
            history[specialKey] = specialHistory;

            localStorage.setItem(storageKey, JSON.stringify(history));

            return specialDialogue;
        }
    }

    // ==========================================
    // DIÁLOGOS NORMALES
    // ==========================================

    if (personalityDialogues.length === 0) {
        return null;
    }

    const personalityKey = `${species}_${personality}`;

    let usedDialogues = history[personalityKey] || [];

    // Reiniciar el ciclo cuando se hayan dicho todos
    if (usedDialogues.length >= personalityDialogues.length) {
        usedDialogues = [];
    }

    // Buscar diálogos todavía no utilizados
    const availableDialogues = personalityDialogues.filter(
        dialogue => !usedDialogues.includes(dialogue)
    );

    // Elegir uno aleatorio
    const selectedDialogue = availableDialogues[
        Math.floor(Math.random() * availableDialogues.length)
    ];

    usedDialogues.push(selectedDialogue);

    history[personalityKey] = usedDialogues;

    localStorage.setItem(storageKey, JSON.stringify(history));

    return selectedDialogue;
}
