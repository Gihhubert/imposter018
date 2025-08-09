export const CATEGORIES = {
    de: [
        "Geographie",
        "Gegenstände",
        "Berufe",
        "Dies und Das",
        "Prominente",
        "Filme und Serien"
    ],
    en: [
        "Geography",
        "Objects",
        "Professions",
        "This and That",
        "Celebrities",
        "Movies & TV Shows"
    ]
};

// This map helps to always send the German category to the AI, as the prompt is in German.
export const CATEGORY_MAP: { [key: string]: string } = {
    "Geography": "Geographie",
    "Objects": "Gegenstände",
    "Professions": "Berufe",
    "This and That": "Dies und Das",
    "Celebrities": "Prominente",
    "Movies & TV Shows": "Filme und Serien",
    // Add german keys as well to have a 1:1 mapping
    "Geographie": "Geographie",
    "Gegenstände": "Gegenstände",
    "Berufe": "Berufe",
    "Dies und Das": "Dies und Das",
    "Prominente": "Prominente",
    "Filme und Serien": "Filme und Serien"
};

export const ROLES: { [key in 'Innocent' | 'Imposter' | 'Jester' | 'Accomplice' | 'Blank' | 'Spy']: { de: { name: string, description: string }, en: { name: string, description: string } } } = {
    Innocent: {
        de: { name: 'Unschuldig', description: 'Finde die Imposter!' },
        en: { name: 'Innocent', description: 'Find the imposters!' }
    },
    Imposter: {
        de: { name: 'Imposter', description: 'Täusche die anderen und werde nicht erwischt.' },
        en: { name: 'Imposter', description: 'Deceive the others and don\'t get caught.' }
    },
    Jester: {
        de: { name: 'Jester', description: 'Dein Ziel ist es, rausgewählt zu werden. Du gewinnst allein, wenn das passiert.' },
        en: { name: 'Jester', description: 'Your goal is to be voted out. You win alone if that happens.' }
    },
    Accomplice: {
        de: { name: 'Komplize', description: 'Du bist unschuldig, aber kennst einen Imposter und musst ihm helfen zu gewinnen.' },
        en: { name: 'Accomplice', description: 'You are innocent, but you know an imposter and must help them win.' }
    },
    Blank: {
        de: { name: 'Ahnungslos', description: 'Du bist unschuldig, hast aber kein Wort erhalten. Finde heraus, was es ist, um zu überleben!' },
        en: { name: 'Blank', description: 'You are innocent but received no word. Figure out what it is to survive!' }
    },
    Spy: {
        de: { name: 'Spion', description: 'Du bist unschuldig. Du kannst dir einmalig die Rolle eines zufälligen Mitspielers ansehen.' },
        en: { name: 'Spy', description: 'You are innocent. You can look at the role of one random player once.' }
    }
};