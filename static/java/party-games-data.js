export const QUIZ_QUESTIONS = [
    {
        q: "Dans « Maman, j'ai raté l'avion », où part la famille McCallister ?",
        options: ["Paris", "Rome", "Londres", "New York"],
        answerIndex: 0
    },
    {
        q: "Quel renne du Père Noël possède un nez rouge lumineux ?",
        options: ["Comète", "Éclair", "Rudolphe", "Tornade"],
        answerIndex: 2
    },
    {
        q: "En quelle année est sorti le tube « All I Want for Christmas Is You » ?",
        options: ["1989", "1994", "1999", "2003"],
        answerIndex: 1
    },
    {
        q: "Dans « Le Père Noël est une ordure », quelle association tient la permanence ?",
        options: ["SOS Noël", "SOS Détresse Amitié", "Les Lutins Solidaires", "Allô Réveillon"],
        answerIndex: 1
    },
    {
        q: "Quel pays déguste traditionnellement du poulet frit KFC le soir de Noël ?",
        options: ["Brésil", "Japon", "Australie", "Canada"],
        answerIndex: 1
    },
    {
        q: "Combien de rennes tirent le traîneau sans compter Rudolphe ?",
        options: ["6", "8", "10", "12"],
        answerIndex: 1
    },
    {
        q: "Comment s'appelle le village officiel du Père Noël en Laponie ?",
        options: ["Oslo", "Rovaniemi", "Reykjavik", "Tromsø"],
        answerIndex: 1
    },
    {
        q: "Dans « L'Étrange Noël de monsieur Jack », qui est le roi des citrouilles ?",
        options: ["Jack Skellington", "Oogie Boogie", "Zero", "Victor"],
        answerIndex: 0
    },
    {
        q: "Quelle boisson chaude épicée est typique des marchés de Noël d'Alsace ?",
        options: ["Vin chaud", "Cidre glacé", "Thé matcha", "Mojito d'hiver"],
        answerIndex: 0
    },
    {
        q: "Combien de jours séparent Noël (25 déc) de l'Épiphanie (6 janv) ?",
        options: ["8 jours", "10 jours", "12 jours", "15 jours"],
        answerIndex: 2
    },
    {
        q: "Dans « Le Grinch » (2000), quel acteur joue le rôle du Grinch ?",
        options: ["Will Ferrell", "Jim Carrey", "Robin Williams", "Steve Carell"],
        answerIndex: 1
    },
    {
        q: "Quel dessert français imite traditionnellement un morceau de bois ?",
        options: ["La galette", "La bûche de Noël", "Le panettone", "Le kouglof"],
        answerIndex: 1
    }
];

export const WHO_SAID_PROMPTS = [
    "Quel est le pire cadeau que tu aies jamais reçu (ou offert) ?",
    "Quelle est ta résolution 2027 que tu sais déjà que tu ne tiendras pas ?",
    "Quel plat de Noël pourrais-tu manger en secret à 3h du matin ?",
    "Si tu devais offrir un cadeau gag à quelqu'un ici, ce serait quoi ?",
    "Quel film de Noël as-tu regardé beaucoup trop de fois ?",
    "Quelle bêtise as-tu déjà faite un soir de réveillon ?",
    "Si tu étais un lutin du Père Noël, quelle serait ta spécialité ?",
    "Quel est ton talent caché totalement inutile ?",
    "Quelle chanson te fait immédiatement danser pendant les fêtes ?",
    "Décris ton réveillon idéal en 3 mots rigolos !"
];

export const PICTIONARY_WORDS = [
    "Sapin de Noel",
    "Bonhomme de neige",
    "Pere Noel",
    "Traineau",
    "Renne",
    "Cadeau",
    "Buche de Noel",
    "Raclette",
    "Chaussette",
    "Etoile",
    "Guirlande",
    "Lutin",
    "Boule de neige",
    "Cheminee",
    "Champagne",
    "Grinch",
    "Pain depices",
    "Bonnet rouge"
];

export const BLIND_TEST_TRACKS = [
    {
        title: "Vive le vent (Jingle Bells)",
        hint: "Grand classique des clochettes d'hiver",
        notes: [
            [659.25, 0.25], [659.25, 0.25], [659.25, 0.5],
            [659.25, 0.25], [659.25, 0.25], [659.25, 0.5],
            [659.25, 0.25], [783.99, 0.25], [523.25, 0.35], [587.33, 0.15], [659.25, 0.8]
        ]
    },
    {
        title: "Mon beau sapin",
        hint: "Ode au roi des forêts",
        notes: [
            [392.0, 0.35], [523.25, 0.25], [523.25, 0.2], [523.25, 0.45],
            [587.33, 0.3], [659.25, 0.25], [659.25, 0.2], [659.25, 0.5],
            [659.25, 0.25], [587.33, 0.25], [659.25, 0.25], [698.46, 0.45], [440.0, 0.45], [587.33, 0.45], [523.25, 0.6]
        ]
    },
    {
        title: "We Wish You a Merry Christmas",
        hint: "Chant anglais très entraînant",
        notes: [
            [392.0, 0.3], [523.25, 0.3], [523.25, 0.18], [587.33, 0.18], [523.25, 0.18], [493.88, 0.18],
            [440.0, 0.3], [440.0, 0.3], [440.0, 0.3],
            [587.33, 0.3], [587.33, 0.18], [659.25, 0.18], [587.33, 0.18], [523.25, 0.18], [493.88, 0.3], [392.0, 0.3]
        ]
    },
    {
        title: "Petit Papa Noël",
        hint: "Tino Rossi le soir du 24 décembre",
        notes: [
            [392.0, 0.3], [523.25, 0.3], [523.25, 0.3], [523.25, 0.3], [587.33, 0.3], [523.25, 0.6],
            [523.25, 0.25], [587.33, 0.25], [659.25, 0.4], [659.25, 0.4], [659.25, 0.4], [698.46, 0.3], [659.25, 0.6]
        ]
    },
    {
        title: "Douce nuit (Silent Night)",
        hint: "Berceuse paisible de Noël",
        notes: [
            [392.0, 0.55], [440.0, 0.22], [392.0, 0.35], [329.63, 0.85],
            [392.0, 0.55], [440.0, 0.22], [392.0, 0.35], [329.63, 0.85],
            [587.33, 0.6], [587.33, 0.3], [493.88, 0.85]
        ]
    },
    {
        title: "Deck the Halls",
        hint: "Fa la la la la, la la la la !",
        notes: [
            [783.99, 0.35], [698.46, 0.2], [659.25, 0.3], [587.33, 0.3],
            [523.25, 0.3], [587.33, 0.3], [659.25, 0.3], [523.25, 0.3],
            [587.33, 0.18], [659.25, 0.18], [698.46, 0.18], [587.33, 0.18], [659.25, 0.4], [587.33, 0.2], [523.25, 0.55]
        ]
    },
    {
        title: "Joyeux Anniversaire (Mode Surprise)",
        hint: "Ce n'est pas que pour Noël !",
        notes: [
            [392.0, 0.22], [392.0, 0.22], [440.0, 0.42], [392.0, 0.42], [523.25, 0.42], [493.88, 0.75],
            [392.0, 0.22], [392.0, 0.22], [440.0, 0.42], [392.0, 0.42], [587.33, 0.42], [523.25, 0.75]
        ]
    },
    {
        title: "Frère Jacques",
        hint: "Comptine bien connue en canon",
        notes: [
            [523.25, 0.3], [587.33, 0.3], [659.25, 0.3], [523.25, 0.3],
            [523.25, 0.3], [587.33, 0.3], [659.25, 0.3], [523.25, 0.3],
            [659.25, 0.3], [698.46, 0.3], [783.99, 0.6]
        ]
    }
];

export const AWARDS_CATEGORIES = [
    "🎄 Meilleur look / pull de Noël",
    "🕺 Roi ou Reine de la piste",
    "🍽️ Chef étoilé du festin",
    "😂 Prix du meilleur fou rire",
    "📸 Star du Mur Photo Live",
    "🎁 Roi / Reine des cadeaux",
    "🎅 Le plus grand enfant de la soirée",
    "🥂 Champion du toast festif"
];
