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

export const BINGO_SITUATIONS = [
    "Quelqu'un porte du rouge",
    "Quelqu'un prend une photo",
    "Quelqu'un trinque",
    "Un rire éclate à table",
    "Quelqu'un parle d'un cadeau",
    "Quelqu'un chante un air de Noël",
    "Quelqu'un demande le dessert",
    "Quelqu'un porte un pull festif",
    "Quelqu'un raconte une anecdote",
    "Quelqu'un dit « santé »",
    "Quelqu'un reprend une portion",
    "Quelqu'un cherche son téléphone",
    "Quelqu'un mentionne le Père Noël",
    "Quelqu'un fait un compliment",
    "Quelqu'un propose un jeu",
    "Quelqu'un fredonne une chanson",
    "Quelqu'un dit « j'ai trop mangé »",
    "Quelqu'un demande qui a préparé un plat",
    "Quelqu'un fait un selfie",
    "Quelqu'un parle de la météo",
    "Quelqu'un reçoit un cadeau",
    "Quelqu'un raconte un souvenir de Noël",
    "Quelqu'un demande de la musique",
    "Quelqu'un prononce le mot « sapin »",
    "Quelqu'un cherche une place",
    "Quelqu'un fait une blague",
    "Quelqu'un demande encore du pain",
    "Quelqu'un parle de ses vacances",
    "Quelqu'un aide à débarrasser",
    "Quelqu'un dit « joyeux Noël »",
    "Quelqu'un porte un accessoire brillant",
    "Quelqu'un partage un plat",
    "Quelqu'un demande l'heure",
    "Quelqu'un parle d'un film de Noël",
    "Quelqu'un applaudit",
    "Quelqu'un se lève de table",
    "Quelqu'un raconte une histoire drôle",
    "Quelqu'un demande une boisson",
    "Quelqu'un parle d'un animal",
    "Quelqu'un montre une photo",
    "Quelqu'un demande une recette",
    "Quelqu'un aide un autre invité",
    "Quelqu'un parle de son travail",
    "Quelqu'un dit « encore un petit morceau »",
    "Quelqu'un remercie la personne qui cuisine",
    "Quelqu'un mentionne un membre de la famille",
    "Quelqu'un propose de porter un toast",
    "Quelqu'un dit qu'il fait froid",
    "Quelqu'un cherche ses clés",
    "Quelqu'un lance une nouvelle conversation",
    "Quelqu'un parle d'un prochain voyage",
    "Quelqu'un demande à goûter un plat",
    "Quelqu'un porte du vert",
    "Quelqu'un rit à sa propre blague",
    "Quelqu'un parle d'une tradition familiale",
    "Quelqu'un demande une serviette",
    "Quelqu'un prend une deuxième part de dessert",
    "Quelqu'un remercie un invité",
    "Quelqu'un propose une photo de groupe",
    "Quelqu'un souhaite une bonne année"
];

export const SECRET_MISSIONS = [
    "Fais dire « joyeux Noël » à quelqu'un sans prononcer ces mots toi-même.",
    "Obtiens un compliment sur un plat sans demander directement un compliment.",
    "Fais trinquer trois personnes en même temps.",
    "Amène quelqu'un à raconter un souvenir de Noël.",
    "Fais rire deux personnes avec une histoire ou une blague.",
    "Fais parler quelqu'un de son film de Noël préféré.",
    "Convaincs quelqu'un de prendre une photo de groupe.",
    "Fais chanter quelques mots d'une chanson de Noël à quelqu'un.",
    "Amène quelqu'un à parler de son premier cadeau marquant.",
    "Fais proposer un jeu à quelqu'un d'autre que toi.",
    "Obtiens une recommandation de recette d'un invité.",
    "Fais raconter à quelqu'un une tradition de sa famille.",
    "Amène deux personnes à comparer leurs décorations de Noël.",
    "Fais dire « j'ai trop mangé » à quelqu'un.",
    "Fais découvrir à quelqu'un un détail décoratif dans la pièce.",
    "Obtiens un toast improvisé d'un invité.",
    "Amène quelqu'un à parler de son dessert préféré.",
    "Fais raconter une anecdote drôle à quelqu'un.",
    "Fais complimenter un autre invité par quelqu'un.",
    "Amène quelqu'un à fredonner un air de fête.",
    "Fais recommander un voyage ou une destination par un invité.",
    "Convaincs quelqu'un de goûter un plat qu'il n'a pas encore essayé.",
    "Fais raconter à quelqu'un son meilleur souvenir de l'année.",
    "Amène quelqu'un à parler d'un animal de compagnie.",
    "Fais proposer une photo souvenir à quelqu'un.",
    "Fais remercier la personne qui a préparé le repas.",
    "Amène quelqu'un à partager une astuce de cuisine.",
    "Fais parler deux personnes d'un souvenir qu'elles ont en commun.",
    "Convaincs quelqu'un de raconter une blague.",
    "Fais souhaiter une bonne année à quelqu'un avant la fin de la soirée.",
    "Amène quelqu'un à parler d'un cadeau qu'il aimerait recevoir.",
    "Fais applaudir un invité pour une raison amusante.",
    "Fais expliquer à quelqu'un pourquoi il aime une chanson.",
    "Amène quelqu'un à raconter une petite mésaventure de fête.",
    "Fais proposer un prochain rendez-vous familial à quelqu'un.",
    "Obtiens une recommandation de film d'un invité.",
    "Fais parler quelqu'un d'une tradition qu'il aimerait créer.",
    "Amène quelqu'un à raconter une histoire de son enfance.",
    "Fais partager à quelqu'un son plat favori du repas.",
    "Fais rire un invité sans utiliser ton téléphone."
];

export const IMPOSTEUR_WORDS = [
    "Sapin", "Bonhomme de neige", "Traîneau", "Renne", "Guirlande",
    "Chocolat chaud", "Bûche", "Étoile", "Luge", "Cheminée",
    "Patinoire", "Flocon", "Cadeau", "Père Noël", "Pull de Noël",
    "Marché de Noël", "Raclette", "Couronne", "Cloche", "Chaussette"
];

export const SECRET_WORD_CARDS = [
    { word: "Sapin", forbidden: ["arbre", "Noël", "décoration"] },
    { word: "Bonhomme de neige", forbidden: ["neige", "carotte", "hiver"] },
    { word: "Renne", forbidden: ["cerf", "Père Noël", "bois"] },
    { word: "Traîneau", forbidden: ["neige", "glisser", "Père Noël"] },
    { word: "Chocolat chaud", forbidden: ["boire", "lait", "cacao"] },
    { word: "Bûche", forbidden: ["dessert", "bois", "crème"] },
    { word: "Guirlande", forbidden: ["lumière", "décoration", "sapin"] },
    { word: "Luge", forbidden: ["neige", "descendre", "pente"] },
    { word: "Cheminée", forbidden: ["feu", "maison", "ramoneur"] },
    { word: "Patinoire", forbidden: ["glace", "patins", "hockey"] },
    { word: "Cadeau", forbidden: ["paquet", "offrir", "anniversaire"] },
    { word: "Étoile", forbidden: ["ciel", "sapin", "briller"] },
    { word: "Raclette", forbidden: ["fromage", "appareil", "pommes de terre"] },
    { word: "Marché de Noël", forbidden: ["chalets", "cadeaux", "vin chaud"] },
    { word: "Chaussette", forbidden: ["pied", "chaussure", "Noël"] },
    { word: "Cloche", forbidden: ["sonner", "église", "métal"] },
    { word: "Couronne", forbidden: ["tête", "roi", "porte"] },
    { word: "Flocon", forbidden: ["neige", "hiver", "froid"] },
    { word: "Pull de Noël", forbidden: ["vêtement", "laine", "moche"] },
    { word: "Père Noël", forbidden: ["cadeaux", "barbe", "rouge"] }
];
