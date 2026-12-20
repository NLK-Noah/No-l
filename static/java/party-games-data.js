const BASE_QUIZ_QUESTIONS = [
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

const EXTRA_QUIZ_QUESTIONS = [
  { category: "Culture G", q: "Quelle est la capitale du Canada ?", options: ["Ottawa", "Toronto", "Montréal", "Vancouver"], answerIndex: 0 },
  { category: "Culture G", q: "Quelle planète est célèbre pour ses anneaux ?", options: ["Mars", "Saturne", "Vénus", "Mercure"], answerIndex: 1 },
  { category: "Culture G", q: "Quel est le plus grand océan de la Terre ?", options: ["Atlantique", "Indien", "Pacifique", "Arctique"], answerIndex: 2 },
  { category: "Culture G", q: "Quelle formule chimique correspond à l'eau ?", options: ["O₂", "NaCl", "H₂O", "CO₂"], answerIndex: 2 },
  { category: "Culture G", q: "Quelle monnaie utilise le Japon ?", options: ["Yen", "Won", "Yuan", "Baht"], answerIndex: 0 },
  { category: "Culture G", q: "Quel est le plus haut sommet du monde ?", options: ["K2", "Everest", "Mont Blanc", "Kilimandjaro"], answerIndex: 1 },
  { category: "Culture G", q: "Dans quel pays se trouvent les pyramides de Gizeh ?", options: ["Pérou", "Inde", "Égypte", "Mexique"], answerIndex: 2 },
  { category: "Culture G", q: "Combien de touches possède généralement un piano moderne ?", options: ["76", "80", "88", "92"], answerIndex: 2 },
  { category: "Culture G", q: "Qui a peint La Joconde ?", options: ["Michel-Ange", "Léonard de Vinci", "Raphaël", "Claude Monet"], answerIndex: 1 },
  { category: "Culture G", q: "À quelle date la France célèbre-t-elle sa fête nationale ?", options: ["1er mai", "8 mai", "11 novembre", "14 juillet"], answerIndex: 3 },
  { category: "Culture G", q: "Combien de côtés possède un hexagone ?", options: ["6", "5", "7", "8"], answerIndex: 0 },
  { category: "Culture G", q: "Quelle est la langue officielle du Brésil ?", options: ["Espagnol", "Portugais", "Français", "Anglais"], answerIndex: 1 },
  { category: "Culture G", q: "Quel insecte fabrique le miel ?", options: ["La guêpe", "L'abeille", "La fourmi", "Le papillon"], answerIndex: 1 },
  { category: "Culture G", q: "Quel est le plus grand animal vivant connu ?", options: ["L'éléphant d'Afrique", "Le requin-baleine", "La girafe", "La baleine bleue"], answerIndex: 3 },
  { category: "Culture G", q: "Quel gaz les plantes absorbent-elles principalement pour la photosynthèse ?", options: ["Oxygène", "Azote", "Dioxyde de carbone", "Hélium"], answerIndex: 2 },
  { category: "Culture G", q: "Quel est le plus petit nombre premier ?", options: ["1", "2", "3", "0"], answerIndex: 1 },
  { category: "Culture G", q: "Quel est le symbole chimique du sodium ?", options: ["Na", "So", "S", "N"], answerIndex: 0 },
  { category: "Culture G", q: "À quelle température l'eau bout-elle au niveau de la mer ?", options: ["90 °C", "100 °C", "110 °C", "120 °C"], answerIndex: 1 },
  { category: "Culture G", q: "Combien de cavités possède le cœur humain ?", options: ["2", "3", "4", "5"], answerIndex: 2 },
  { category: "Culture G", q: "Dans quelle ville se trouve la tour Eiffel ?", options: ["Paris", "Lyon", "Lille", "Bordeaux"], answerIndex: 0 },
  { category: "Culture G", q: "Sur quel continent se trouve le désert du Sahara ?", options: ["Asie", "Afrique", "Europe", "Océanie"], answerIndex: 1 },
  { category: "Culture G", q: "Dans quel pays se trouve la Grande Muraille ?", options: ["Inde", "Japon", "Chine", "Thaïlande"], answerIndex: 2 },
  { category: "Culture G", q: "Combien de pièces chaque joueur possède-t-il au début d'une partie d'échecs ?", options: ["12", "14", "16", "18"], answerIndex: 2 },
  { category: "Culture G", q: "Quelle est la plus grande planète du système solaire ?", options: ["Terre", "Saturne", "Neptune", "Jupiter"], answerIndex: 3 },
  { category: "Culture G", q: "Quelle est la monnaie du Royaume-Uni ?", options: ["Euro", "Livre sterling", "Franc", "Couronne"], answerIndex: 1 },
  { category: "Culture G", q: "Combien de bras possède une pieuvre ?", options: ["6", "7", "8", "10"], answerIndex: 2 },
  { category: "Culture G", q: "Quelle unité utilise-t-on couramment pour mesurer la température en France ?", options: ["Le degré Celsius", "Le degré Fahrenheit", "Le kelvin uniquement", "Le watt"], answerIndex: 0 },
  { category: "Culture G", q: "Quel pays a souvent la forme d'une botte sur une carte ?", options: ["Grèce", "Italie", "Portugal", "Norvège"], answerIndex: 1 },
  { category: "Culture G", q: "Quelle est la capitale de la Grèce ?", options: ["Athènes", "Sparte", "Patras", "Thessalonique"], answerIndex: 0 },
  { category: "Culture G", q: "Quelle est la première lettre de l'alphabet grec ?", options: ["Bêta", "Delta", "Alpha", "Oméga"], answerIndex: 2 },
  { category: "Culture G", q: "Sur quel continent se trouve l'Argentine ?", options: ["Amérique du Sud", "Afrique", "Europe", "Asie"], answerIndex: 0 },
  { category: "Culture G", q: "À environ quelle vitesse la lumière se déplace-t-elle dans le vide ?", options: ["30 000 km/s", "150 000 km/s", "300 000 km/s", "3 000 km/s"], answerIndex: 2 },
  { category: "Culture G", q: "Combien de degrés mesure un cercle complet ?", options: ["180", "360", "90", "270"], answerIndex: 1 },
  { category: "Culture G", q: "Quel artiste a peint le plafond de la chapelle Sixtine ?", options: ["Léonard de Vinci", "Raphaël", "Donatello", "Michel-Ange"], answerIndex: 3 },
  { category: "Culture G", q: "Quelles sont les trois couleurs primaires de la lumière ?", options: ["Rouge, vert et bleu", "Rouge, jaune et bleu", "Cyan, magenta et jaune", "Noir, blanc et gris"], answerIndex: 0 },

  { category: "Pop culture", q: "En quelle année Apollo 11 a-t-il aluni ?", options: ["1965", "1969", "1972", "1980"], answerIndex: 1 },
  { category: "Pop culture", q: "De quel type est Pikachu dans Pokémon ?", options: ["Électrik", "Eau", "Feu", "Plante"], answerIndex: 0 },
  { category: "Pop culture", q: "Quelle société a créé le personnage de Mario ?", options: ["Sega", "Sony", "Nintendo", "Atari"], answerIndex: 2 },
  { category: "Pop culture", q: "À quoi sert principalement Spotify ?", options: ["Écouter de la musique en streaming", "Commander un taxi", "Créer des cartes", "Regarder la météo"], answerIndex: 0 },
  { category: "Pop culture", q: "Quel film d'animation est sorti en 1995 comme premier long métrage Pixar ?", options: ["Cars", "Toy Story", "Ratatouille", "Là-haut"], answerIndex: 1 },
  { category: "Pop culture", q: "Qui a créé le détective Sherlock Holmes ?", options: ["Arthur Conan Doyle", "Agatha Christie", "Jules Verne", "Victor Hugo"], answerIndex: 0 },
  { category: "Pop culture", q: "Comment s'appelle le chien de Tintin en français ?", options: ["Idéfix", "Rantanplan", "Milou", "Snoopy"], answerIndex: 2 },
  { category: "Pop culture", q: "Comment s'appelle la région des premiers jeux Pokémon ?", options: ["Johto", "Kanto", "Hoenn", "Sinnoh"], answerIndex: 1 },
  { category: "Pop culture", q: "Dans quel pays Nintendo a-t-elle été fondée ?", options: ["États-Unis", "France", "Japon", "Suède"], answerIndex: 2 },
  { category: "Pop culture", q: "Quel droïde accompagne souvent Luke Skywalker dans Star Wars ?", options: ["R2-D2", "WALL-E", "Data", "Bender"], answerIndex: 0 },
  { category: "Pop culture", q: "Dans quelle ville fictive vit la famille des Simpsons ?", options: ["Gotham", "Springfield", "Metropolis", "Hill Valley"], answerIndex: 1 },
  { category: "Pop culture", q: "Qui a créé le jeu vidéo Tetris ?", options: ["Shigeru Miyamoto", "Alexeï Pajitnov", "Hideo Kojima", "Markus Persson"], answerIndex: 1 },
  { category: "Pop culture", q: "Quel était le premier modèle économique de Netflix ?", options: ["DVD envoyés par courrier", "Vente de téléphones", "Jeux d'arcade", "Livraison de repas"], answerIndex: 0 },
  { category: "Pop culture", q: "De quel pays vient la société LEGO ?", options: ["Danemark", "Allemagne", "Canada", "Japon"], answerIndex: 0 },
  { category: "Pop culture", q: "Quel est le célèbre matricule de James Bond ?", options: ["004", "007", "101", "911"], answerIndex: 1 },
  { category: "Pop culture", q: "Qui a réalisé le film Avatar sorti en 2009 ?", options: ["Steven Spielberg", "James Cameron", "Peter Jackson", "Christopher Nolan"], answerIndex: 1 },
  { category: "Pop culture", q: "Comment s'appelle le jeune lion héros du Roi Lion ?", options: ["Simba", "Mufasa", "Scar", "Timon"], answerIndex: 0 },
  { category: "Pop culture", q: "Quel est le prénom du rat cuisinier dans Ratatouille ?", options: ["Émile", "Linguini", "Rémy", "Alfredo"], answerIndex: 2 },
  { category: "Pop culture", q: "Qui a écrit le manga One Piece ?", options: ["Akira Toriyama", "Masashi Kishimoto", "Naoko Takeuchi", "Eiichiro Oda"], answerIndex: 3 },
  { category: "Pop culture", q: "Mercredi Addams appartient à quelle famille fictive ?", options: ["La famille Addams", "La famille Simpson", "La famille Banks", "La famille Griffin"], answerIndex: 0 },
  { category: "Pop culture", q: "Quel jeu vidéo célèbre permet de construire avec des blocs ?", options: ["Minecraft", "Tetris", "The Sims", "Pac-Man"], answerIndex: 0 },
  { category: "Pop culture", q: "Quel animal est Sonic, le personnage de jeu vidéo ?", options: ["Un renard", "Un hérisson", "Un chat", "Un lapin"], answerIndex: 1 },
  { category: "Pop culture", q: "Quel est le prénom du héros principal de The Legend of Zelda ?", options: ["Zelda", "Link", "Ganon", "Epona"], answerIndex: 1 },
  { category: "Pop culture", q: "Quel studio développe principalement Fortnite ?", options: ["Epic Games", "Mojang", "Valve", "Nintendo"], answerIndex: 0 },
  { category: "Pop culture", q: "Qui a réalisé le film Barbie sorti en 2023 ?", options: ["Greta Gerwig", "Sofia Coppola", "Patty Jenkins", "Ava DuVernay"], answerIndex: 0 },
  { category: "Pop culture", q: "Comment s'appelle le café fréquenté par les héros de Friends ?", options: ["MacLaren's", "Central Perk", "Monk's Café", "Café Nervosa"], answerIndex: 1 },
  { category: "Pop culture", q: "Dans quel pays le groupe BTS a-t-il été formé ?", options: ["Japon", "Corée du Sud", "Chine", "Thaïlande"], answerIndex: 1 },
  { category: "Pop culture", q: "Quel est le nom civil de Spider-Man dans la plupart des histoires ?", options: ["Clark Kent", "Bruce Wayne", "Peter Parker", "Tony Stark"], answerIndex: 2 },
  { category: "Pop culture", q: "Quel est le meilleur ami d'Astérix ?", options: ["Obélix", "Panoramix", "Abraracourcix", "Idéfix"], answerIndex: 0 },
  { category: "Pop culture", q: "Dans quelle ville les Beatles se sont-ils formés ?", options: ["Londres", "Manchester", "Liverpool", "Bristol"], answerIndex: 2 },
  { category: "Pop culture", q: "Quel était le chanteur principal du groupe Queen ?", options: ["David Bowie", "Freddie Mercury", "Elton John", "Mick Jagger"], answerIndex: 1 },
  { category: "Pop culture", q: "Quel type de personnage est Shrek ?", options: ["Un ogre", "Un dragon", "Un troll", "Un géant"], answerIndex: 0 },
  { category: "Pop culture", q: "Comment s'appelle le bonhomme de neige dans La Reine des neiges ?", options: ["Sven", "Olaf", "Kristoff", "Hans"], answerIndex: 1 },
  { category: "Pop culture", q: "Quel nom porte le héros de Matrix ?", options: ["Morpheus", "Trinity", "Neo", "Cypher"], answerIndex: 2 },
  { category: "Pop culture", q: "Quel visiteur venu d'ailleurs est au centre du film E.T. ?", options: ["Un extraterrestre", "Un robot", "Un dinosaure", "Un super-héros"], answerIndex: 0 },

  { category: "Noël", q: "À quelle date célèbre-t-on Noël dans la tradition occidentale ?", options: ["24 décembre", "25 décembre", "31 décembre", "6 janvier"], answerIndex: 1 },
  { category: "Noël", q: "Combien de cases comporte généralement un calendrier de l'Avent classique ?", options: ["24", "12", "30", "31"], answerIndex: 0 },
  { category: "Noël", q: "Quelle tradition est associée au gui ?", options: ["S'embrasser dessous", "Cacher ses chaussures", "Allumer une lanterne", "Offrir une couronne"], answerIndex: 0 },
  { category: "Noël", q: "Quel arbre est le plus souvent décoré pour Noël ?", options: ["Un palmier", "Un olivier", "Un chêne", "Un sapin"], answerIndex: 3 },
  { category: "Noël", q: "Quelle particularité est attribuée au nez de Rudolphe ?", options: ["Il est bleu", "Il est rouge et lumineux", "Il est doré", "Il est tacheté de vert"], answerIndex: 1 },
  { category: "Noël", q: "Quelle étoile est associée au récit de la Nativité ?", options: ["L'étoile de Bethléem", "L'étoile Polaire", "Sirius", "Véga"], answerIndex: 0 },
  { category: "Noël", q: "Où le Père Noël est-il généralement censé habiter ?", options: ["Au Sahara", "À l'équateur", "Au pôle Nord", "Dans les Alpes"], answerIndex: 2 },
  { category: "Noël", q: "À quelle date a lieu le réveillon de Noël ?", options: ["23 décembre", "25 décembre", "26 décembre", "24 décembre"], answerIndex: 3 },
  { category: "Noël", q: "À quelle date tombe le Boxing Day au Royaume-Uni ?", options: ["24 décembre", "26 décembre", "31 décembre", "1er janvier"], answerIndex: 1 },
  { category: "Noël", q: "Quel gâteau italien est souvent dégusté pendant les fêtes ?", options: ["Le tiramisu", "Le cannoli", "Le panettone", "La panna cotta"], answerIndex: 2 },
  { category: "Noël", q: "Quelle confiserie espagnole est populaire à Noël ?", options: ["Le nougat de Montélimar", "Le baklava", "Le loukoum", "Le turrón"], answerIndex: 3 },
  { category: "Noël", q: "Quelle plante aux feuilles souvent rouges est associée à Noël ?", options: ["Le poinsettia", "La lavande", "Le tournesol", "Le mimosa"], answerIndex: 0 },
  { category: "Noël", q: "Combien de bougies porte généralement une couronne de l'Avent ?", options: ["2", "4", "6", "8"], answerIndex: 1 },
  { category: "Noël", q: "Quel personnage apporte des cadeaux en Italie autour de l'Épiphanie ?", options: ["La Befana", "Krampus", "Le Lapin de Pâques", "Jack Frost"], answerIndex: 0 },
  { category: "Noël", q: "Quelle fête chrétienne est célébrée le 6 janvier ?", options: ["La Pentecôte", "L'Épiphanie", "L'Assomption", "La Toussaint"], answerIndex: 1 },
  { category: "Noël", q: "Quel animal tire traditionnellement le traîneau du Père Noël ?", options: ["Des chevaux", "Des chiens", "Des rennes", "Des chèvres"], answerIndex: 2 },
  { category: "Noël", q: "Que suspend-on souvent près de la cheminée dans les histoires de Noël ?", options: ["Des chaussettes", "Des parapluies", "Des assiettes", "Des chapeaux"], answerIndex: 0 },
  { category: "Noël", q: "Comment dit-on « Merry Christmas » en français ?", options: ["Bonne année", "Joyeux Noël", "Bon anniversaire", "Bon réveillon"], answerIndex: 1 },
  { category: "Noël", q: "Dans quelle langue « Feliz Navidad » signifie-t-il « Joyeux Noël » ?", options: ["Italien", "Allemand", "Espagnol", "Portugais"], answerIndex: 2 },
  { category: "Noël", q: "Quelle saison est-ce en Australie à Noël ?", options: ["L'été", "L'hiver", "L'automne", "Le printemps"], answerIndex: 0 },
  { category: "Noël", q: "Quelles couleurs sont souvent associées aux décorations de Noël ?", options: ["Rouge et vert", "Violet et orange", "Bleu et noir", "Rose et gris"], answerIndex: 0 },
  { category: "Noël", q: "Quelles couleurs retrouve-t-on souvent sur une canne en sucre de Noël ?", options: ["Bleu et blanc", "Rouge et blanc", "Vert et noir", "Jaune et violet"], answerIndex: 1 },
  { category: "Noël", q: "Quel saint est fêté le 6 décembre dans plusieurs régions d'Europe ?", options: ["Saint Patrick", "Saint Valentin", "Saint Nicolas", "Saint Georges"], answerIndex: 2 },
  { category: "Noël", q: "Quelle décoration ronde accroche-t-on souvent à une porte à Noël ?", options: ["Une couronne", "Un cerf-volant", "Un éventail", "Un moulinet"], answerIndex: 0 },
  { category: "Noël", q: "Quel plat de poisson est traditionnellement servi à Noël dans certaines régions du Portugal ?", options: ["Le saumon fumé", "La morue", "La sardine grillée", "Le thon cru"], answerIndex: 1 },
  { category: "Noël", q: "Quel dessert français est traditionnellement dégusté à l'Épiphanie ?", options: ["La tarte Tatin", "Le clafoutis", "La galette des rois", "Le far breton"], answerIndex: 2 },
  { category: "Noël", q: "Que représente une crèche de Noël ?", options: ["La Nativité", "La fonte des neiges", "Un marché médiéval", "Le voyage des Rois mages uniquement"], answerIndex: 0 },
  { category: "Noël", q: "Comment appelle-t-on les chansons traditionnelles chantées pendant les fêtes ?", options: ["Des berceuses", "Des comptines", "Des chants de Noël", "Des hymnes sportifs"], answerIndex: 2 },
  { category: "Noël", q: "Quel vin chaud épicé est connu sous le nom de Glühwein en allemand ?", options: ["Le cidre", "Le chocolat chaud", "Le jus de pomme", "Le vin chaud"], answerIndex: 3 },
  { category: "Noël", q: "Quelle surprise trouve-t-on souvent dans un Christmas cracker britannique ?", options: ["Un petit objet et une blague", "Une boule de neige", "Une carte postale", "Une bougie parfumée"], answerIndex: 0 },
  { category: "Cinéma", q: "Dans « Maman, j'ai raté l'avion », où part la famille de Kevin pour Noël ?", options: ["À Londres", "À Paris", "À Rome", "À New York"], answerIndex: 1 },
  { category: "Noël", q: "Combien de rennes tirent le traîneau du Père Noël (avec Rudolphe) ?", options: ["6", "7", "8", "9"], answerIndex: 3 },
  { category: "Gastronomie", q: "Quel fruit sec est l'un des 13 desserts de Noël en Provence ?", options: ["La mangue", "La figue sèche", "Le kiwi", "La fraise"], answerIndex: 1 },
  { category: "Culture", q: "Quel pays offre chaque année le grand sapin de Trafalgar Square à Londres ?", options: ["La Suède", "La Finlande", "La Norvège", "Le Canada"], answerIndex: 2 },
  { category: "Musique", q: "Qui chante le tube de Noël « All I Want for Christmas Is You » ?", options: ["Céline Dion", "Mariah Carey", "Whitney Houston", "Ariana Grande"], answerIndex: 1 },
  { category: "Noël", q: "De quelle couleur était le costume du Père Noël avant d'être popularisé en rouge ?", options: ["Vert", "Bleu", "Jaune", "Violet"], answerIndex: 0 },
  { category: "Cinéma", q: "Quel personnage vert déteste Noël et tente de le voler ?", options: ["Shrek", "Hulk", "Le Grinch", "Yoda"], answerIndex: 2 },
  { category: "Tradition", q: "Quelle plante porte-bonheur accroche-t-on pour s'embrasser dessous à Noël ?", options: ["Le gui", "La fougère", "Le lierre", "La lavande"], answerIndex: 0 },
  { category: "Culture", q: "Quel jour fête-t-on la Saint-Sylvestre ?", options: ["Le 24 décembre", "Le 25 décembre", "Le 31 décembre", "Le 1er janvier"], answerIndex: 2 }
];

export const QUIZ_QUESTIONS = [...BASE_QUIZ_QUESTIONS, ...EXTRA_QUIZ_QUESTIONS];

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
    "Bonnet rouge",
    "Sapin de Noel", "Etoile", "Guirlande", "Bougie", "Chaussette", "Renne", "Traineau", "Flocon",
    "Bonhomme de neige", "Gant", "Echarpe", "Moufles", "Ski", "Luge", "Patin a glace", "Chalet",
    "Montagne", "Igloo", "Pingouin", "Ours polaire", "Phoque", "Baleine", "Dauphin", "Requin",
    "Pieuvre", "Crabe", "Tortue", "Grenouille", "Serpent", "Crocodile", "Elephant", "Girafe",
    "Lion", "Tigre", "Singe", "Kangourou", "Panda", "Koala", "Cheval", "Vache", "Cochon",
    "Mouton", "Poule", "Canard", "Hibou", "Aigle", "Perroquet", "Papillon", "Abeille", "Araignee",
    "Escargot", "Chat", "Chien", "Lapin", "Souris", "Herisson", "Renard", "Loup", "Cerf",
    "Pizza", "Burger", "Frites", "Sushi", "Tacos", "Croissant", "Baguette", "Fromage", "Gateau",
    "Glace", "Chocolat", "Bonbon", "Sucette", "Donut", "Crepe", "Gaufre", "Pomme", "Banane",
    "Fraise", "Cerise", "Pasteque", "Ananas", "Citron", "Raisin", "Carotte", "Tomate", "Citrouille",
    "Champignon", "Cafe", "The", "Jus dorange", "Bouteille", "Verre", "Tasse", "Fourchette", "Couteau",
    "Cuillere", "Assiette", "Casserole", "Poile", "Four", "Frigo", "Tele", "Telephone", "Ordinateur",
    "Appareil photo", "Casque audio", "Micro", "Guitare", "Piano", "Batterie", "Trompette", "Violon",
    "Voiture", "Moto", "Velo", "Trottinette", "Bus", "Train", "Avion", "Helicoptere", "Fusee",
    "Bateau", "Sous-marin", "Montgolfiere", "Parapluie", "Soleil", "Lune", "Nuage", "Arc-en-ciel",
    "Eclair", "Tornade", "Volcan", "Ile", "Palmier", "Cactus", "Fleur", "Rose", "Arbre",
    "Maison", "Chateau", "Tour Eiffel", "Pyramide", "Pont", "Phare", "Tente", "Lit", "Chaise",
    "Table", "Canape", "Lampe", "Horloge", "Cle", "Cadenas", "Lunettes", "Chapeau", "Couronne",
    "Robe", "Pantalon", "Chaussure", "Sac a dos", "Valise", "Ballon", "Football", "Basket", "Tennis",
    "Raquette", "Medaille", "Coupe", "Epee", "Bouclier", "Baguette magique", "Fantome", "Sorciere",
    "Vampire", "Zombie", "Robot", "Extraterrestre", "Pirate", "Chevalier", "Astronaute", "Pompier",
    "Medecin", "Cuisinier", "Livre", "Crayon", "Ciseaux", "Peinture", "Coeur", "Cadeau"
];

const BASE_BLIND_TEST_TRACKS = [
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

const PUBLIC_DOMAIN_BLIND_TESTS = [
  { title: "Ode à la joie — Beethoven", hint: "Thème célèbre d'une symphonie en ré majeur", notes: [[62, 0.24], [62, 0.24], [64, 0.24], [65, 0.24], [65, 0.24], [64, 0.24], [62, 0.24], [60, 0.24], [59, 0.24], [59, 0.24], [60, 0.24], [62, 0.24], [62, 0.36], [60, 0.12], [60, 0.48]] },
  { title: "Lettre à Élise — Beethoven", hint: "Une pièce pour piano qui commence par trois notes répétées en alternance", notes: [[76, 0.18], [75, 0.18], [76, 0.18], [75, 0.18], [76, 0.18], [71, 0.18], [74, 0.18], [72, 0.18], [69, 0.36]] },
  { title: "Au clair de la lune — traditionnel", hint: "Une comptine française associée à la lune", notes: [[60, 0.3], [60, 0.3], [60, 0.3], [62, 0.3], [64, 0.6], [62, 0.6], [60, 0.3], [64, 0.3], [62, 0.3], [62, 0.3], [60, 0.6]] },
  { title: "Sur le pont d'Avignon — traditionnel", hint: "Une ronde populaire chantée autour d'un pont du sud de la France", notes: [[60, 0.25], [60, 0.25], [60, 0.25], [62, 0.25], [64, 0.5], [64, 0.25], [64, 0.25], [65, 0.25], [67, 0.5], [67, 0.25], [65, 0.25], [64, 0.25], [62, 0.5]] },
  { title: "Ah ! vous dirai-je, maman — Mozart", hint: "Le thème est aussi connu dans une comptine anglaise", notes: [[60, 0.28], [60, 0.28], [67, 0.28], [67, 0.28], [69, 0.28], [69, 0.28], [67, 0.56], [65, 0.28], [65, 0.28], [64, 0.28], [64, 0.28], [62, 0.28], [62, 0.28], [60, 0.56]] },
  { title: "La Marseillaise — Rouget de Lisle", hint: "L'hymne national français", notes: [[67, 0.22], [67, 0.22], [67, 0.22], [72, 0.42], [72, 0.22], [72, 0.42], [74, 0.22], [74, 0.22], [71, 0.22], [69, 0.22], [67, 0.22], [69, 0.22], [71, 0.42]] },
  { title: "Greensleeves — traditionnel", hint: "Une vieille mélodie traditionnelle anglaise", notes: [[69, 0.34], [72, 0.5], [74, 0.17], [76, 0.34], [77, 0.5], [76, 0.34], [74, 0.5], [71, 0.34], [67, 0.5], [69, 0.7]] },
  { title: "Amazing Grace — traditionnel", hint: "Un hymne traditionnel souvent joué à la cornemuse", notes: [[67, 0.42], [72, 0.66], [76, 0.42], [72, 0.42], [76, 0.66], [74, 0.42], [72, 0.66], [69, 0.42], [67, 0.8]] },
  { title: "When the Saints Go Marching In — traditionnel", hint: "Un standard souvent entendu dans le jazz de La Nouvelle-Orléans", notes: [[60, 0.25], [64, 0.25], [65, 0.25], [67, 0.5], [60, 0.25], [64, 0.25], [65, 0.25], [67, 0.5], [60, 0.25], [64, 0.25], [65, 0.25], [67, 0.25], [65, 0.25], [64, 0.25], [60, 0.5]] },
  { title: "Yankee Doodle — traditionnel", hint: "Un air traditionnel associé à l'histoire des États-Unis", notes: [[60, 0.25], [60, 0.25], [62, 0.25], [64, 0.25], [60, 0.25], [64, 0.25], [62, 0.5], [60, 0.25], [60, 0.25], [62, 0.25], [64, 0.25], [60, 0.25], [64, 0.25], [62, 0.5]] },
  { title: "Oh! Susanna — Stephen Foster", hint: "Une chanson populaire américaine du XIXe siècle", notes: [[60, 0.25], [62, 0.25], [64, 0.5], [67, 0.25], [67, 0.25], [69, 0.25], [67, 0.25], [64, 0.5], [60, 0.25], [62, 0.25], [64, 0.5]] },
  { title: "The Entertainer — Scott Joplin", hint: "Un ragtime de piano du début du XXe siècle", notes: [[74, 0.18], [75, 0.18], [76, 0.18], [72, 0.36], [76, 0.18], [72, 0.18], [76, 0.18], [72, 0.36], [71, 0.18], [72, 0.18], [74, 0.18], [71, 0.36]] },
  { title: "Ouverture de Guillaume Tell — Rossini", hint: "Une ouverture d'opéra célèbre pour son final très énergique", notes: [[76, 0.18], [76, 0.18], [76, 0.18], [76, 0.18], [76, 0.18], [76, 0.18], [76, 0.18], [79, 0.18], [72, 0.18], [76, 0.18], [79, 0.18], [84, 0.5]] },
  { title: "Marche turque — Mozart", hint: "Un mouvement pour piano au rythme très reconnaissable", notes: [[83, 0.2], [81, 0.2], [80, 0.2], [81, 0.2], [88, 0.2], [81, 0.2], [80, 0.2], [81, 0.2], [83, 0.2], [81, 0.2], [80, 0.2], [81, 0.2], [88, 0.4]] },
  { title: "Petite musique de nuit — Mozart", hint: "Une sérénade orchestrale composée à Salzbourg", notes: [[62, 0.2], [67, 0.2], [62, 0.2], [67, 0.2], [71, 0.2], [74, 0.4], [79, 0.2], [78, 0.2], [79, 0.2], [74, 0.2], [71, 0.2], [67, 0.4]] },
  { title: "Le Printemps — Vivaldi", hint: "Le premier concerto d'un célèbre cycle consacré aux saisons", notes: [[76, 0.2], [76, 0.2], [76, 0.2], [76, 0.2], [75, 0.2], [76, 0.2], [79, 0.2], [79, 0.4], [76, 0.2], [74, 0.2], [72, 0.2], [71, 0.4]] },
  { title: "Canon en ré — Pachelbel", hint: "Une progression classique souvent jouée lors des cérémonies", notes: [[66, 0.35], [69, 0.35], [62, 0.35], [61, 0.35], [59, 0.35], [57, 0.35], [59, 0.35], [61, 0.35], [66, 0.35], [64, 0.35], [62, 0.35], [61, 0.35]] },
  { title: "Habanera — Bizet", hint: "Un air d'opéra au rythme dansant, venu de Carmen", notes: [[60, 0.3], [63, 0.3], [66, 0.3], [69, 0.5], [68, 0.3], [66, 0.3], [63, 0.3], [60, 0.5], [63, 0.3], [66, 0.3], [69, 0.5]] },
  { title: "Air du Toréador — Bizet", hint: "Un air d'opéra qui évoque une entrée dans l'arène", notes: [[60, 0.25], [65, 0.25], [65, 0.25], [65, 0.25], [67, 0.25], [69, 0.5], [69, 0.25], [67, 0.25], [65, 0.25], [64, 0.25], [62, 0.5]] },
  { title: "Le Lac des cygnes — Tchaïkovski", hint: "Un ballet célèbre avec des cygnes sur un lac", notes: [[71, 0.3], [69, 0.3], [67, 0.3], [66, 0.3], [67, 0.5], [64, 0.3], [62, 0.3], [64, 0.3], [66, 0.5], [71, 0.3], [69, 0.3], [67, 0.5]] },
  { title: "Le Beau Danube bleu — Johann Strauss II", hint: "Une valse viennoise dont le titre évoque un grand fleuve", notes: [[66, 0.3], [69, 0.3], [66, 0.3], [62, 0.6], [62, 0.3], [64, 0.3], [66, 0.6], [66, 0.3], [69, 0.3], [71, 0.3], [74, 0.6]] },
  { title: "Toccata et fugue — Bach", hint: "Une pièce d'orgue dramatique souvent associée aux films fantastiques", notes: [[74, 0.2], [73, 0.2], [74, 0.2], [73, 0.2], [74, 0.2], [69, 0.2], [72, 0.2], [71, 0.2], [67, 0.45], [74, 0.2], [73, 0.2], [74, 0.4]] },
  { title: "Menuet en sol — Bach", hint: "Une danse de cour écrite pour le clavecin", notes: [[67, 0.25], [62, 0.25], [64, 0.25], [66, 0.25], [67, 0.25], [62, 0.25], [62, 0.5], [69, 0.25], [66, 0.25], [67, 0.25], [69, 0.25], [71, 0.25], [67, 0.25], [67, 0.5]] },
  { title: "Clair de lune — Debussy", hint: "Une pièce pour piano dont le titre évoque la lumière nocturne", notes: [[63, 0.45], [66, 0.45], [71, 0.6], [70, 0.35], [66, 0.45], [63, 0.5], [59, 0.45], [63, 0.45], [66, 0.6]] },
  { title: "Gymnopédie n° 1 — Erik Satie", hint: "Une pièce lente pour piano composée par un musicien français", notes: [[62, 0.5], [69, 0.5], [65, 0.5], [71, 0.5], [69, 0.5], [65, 0.5], [60, 0.5], [67, 0.5], [64, 0.5]] },
  { title: "Marche de Radetzky — Johann Strauss père", hint: "Une marche célèbre souvent reprise par un orchestre viennois", notes: [[67, 0.22], [67, 0.22], [67, 0.22], [67, 0.22], [67, 0.22], [69, 0.22], [71, 0.44], [67, 0.22], [67, 0.22], [67, 0.22], [67, 0.22], [67, 0.22], [69, 0.22], [71, 0.44]] },
  { title: "Auld Lang Syne — traditionnel écossais", hint: "Un chant traditionnel repris lors des changements d'année", notes: [[67, 0.35], [72, 0.35], [71, 0.35], [72, 0.35], [69, 0.7], [69, 0.35], [72, 0.35], [71, 0.35], [72, 0.35], [74, 0.7]] },
  { title: "Scarborough Fair — traditionnel", hint: "Une ballade traditionnelle anglaise liée à une ancienne foire", notes: [[69, 0.45], [74, 0.45], [76, 0.45], [69, 0.45], [67, 0.45], [69, 0.45], [66, 0.7], [64, 0.45], [66, 0.45], [69, 0.7]] },
  { title: "Alouette — traditionnel", hint: "Une chanson à répondre connue dans la francophonie", notes: [[67, 0.25], [69, 0.25], [71, 0.25], [72, 0.25], [71, 0.25], [69, 0.25], [67, 0.5], [67, 0.25], [69, 0.25], [71, 0.25], [72, 0.5]] },
  { title: "J'ai du bon tabac — traditionnel", hint: "Une vieille chanson populaire française", notes: [[60, 0.25], [64, 0.25], [67, 0.5], [67, 0.25], [69, 0.25], [67, 0.25], [64, 0.25], [62, 0.5], [60, 0.25], [62, 0.25], [64, 0.5]] },
  { title: "Mon beau sapin (O Tannenbaum)", hint: "Un grand classique de Noël autour de l'arbre décoré", notes: [[60, 0.3], [65, 0.45], [65, 0.2], [65, 0.45], [67, 0.3], [69, 0.45], [69, 0.2], [69, 0.5], [69, 0.25], [67, 0.25], [69, 0.25], [70, 0.45], [64, 0.45], [67, 0.45], [65, 0.6]] },
  { title: "We Wish You a Merry Christmas", hint: "Un chant de Noël joyeux pour souhaiter de bonnes fêtes", notes: [[62, 0.3], [67, 0.3], [67, 0.18], [69, 0.18], [67, 0.18], [66, 0.18], [64, 0.3], [64, 0.3], [64, 0.3], [69, 0.3], [69, 0.18], [71, 0.18], [69, 0.18], [67, 0.18], [66, 0.3], [62, 0.3]] },
  { title: "Douce nuit (Silent Night)", hint: "Une berceuse de Noël très calme", notes: [[67, 0.45], [69, 0.2], [67, 0.3], [64, 0.7], [67, 0.45], [69, 0.2], [67, 0.3], [64, 0.7], [74, 0.5], [74, 0.25], [71, 0.7]] },
  { title: "Bella Ciao — traditionnel italien", hint: "Un chant italien très connu repris dans une série célèbre", notes: [[64, 0.22], [69, 0.22], [71, 0.22], [72, 0.22], [69, 0.45], [64, 0.22], [69, 0.22], [71, 0.22], [72, 0.22], [69, 0.45], [64, 0.22], [69, 0.22], [71, 0.22], [72, 0.35], [71, 0.22], [69, 0.22], [72, 0.35], [71, 0.22], [69, 0.22], [76, 0.45], [76, 0.45], [76, 0.45]] },
  { title: "Frère Jacques — traditionnel", hint: "Un canon français connu dans le monde entier", notes: [[60, 0.3], [62, 0.3], [64, 0.3], [60, 0.3], [60, 0.3], [62, 0.3], [64, 0.3], [60, 0.3], [64, 0.3], [65, 0.3], [67, 0.6]] },
  { title: "Il est né le divin enfant", hint: "Un chant traditionnel de Noël français très rythmé", notes: [[67, 0.3], [67, 0.3], [72, 0.45], [72, 0.25], [71, 0.25], [69, 0.25], [67, 0.45], [67, 0.25], [69, 0.25], [71, 0.25], [72, 0.45], [69, 0.25], [67, 0.45]] }
].map(track => ({
  title: track.title,
  hint: track.hint,
  notes: track.notes.map(([midiNote, duration]) => [
    440 * (2 ** ((midiNote - 69) / 12)),
    duration
  ])
}));

export const BLIND_TEST_TRACKS = [...BASE_BLIND_TEST_TRACKS, ...PUBLIC_DOMAIN_BLIND_TESTS];

export const FILM_EMOJI_QUIZ = [
  { title: "Titanic", emojis: ["🚢", "🧊", "💔"], options: ["Titanic", "Avatar", "Les Dents de la mer", "Pearl Harbor"], answerIndex: 0 },
  { title: "Harry Potter", emojis: ["⚡", "🧙", "🏰"], options: ["Le Seigneur des anneaux", "Harry Potter", "Merlin", "Narnia"], answerIndex: 1 },
  { title: "Jurassic Park", emojis: ["🦖", "🧬", "🌴"], options: ["King Kong", "Godzilla", "Jurassic Park", "Jumanji"], answerIndex: 2 },
  { title: "Le Monde de Nemo", emojis: ["🐠", "🌊", "🔎"], options: ["La Petite Sirène", "Ponyo", "Luca", "Le Monde de Nemo"], answerIndex: 3 },
  { title: "Le Roi Lion", emojis: ["🦁", "👑", "🌅"], options: ["Le Roi Lion", "Madagascar", "Tarzan", "Bambi"], answerIndex: 0 },
  { title: "Star Wars", emojis: ["🚀", "🌌", "⚔️"], options: ["Star Trek", "Dune", "Star Wars", "Avatar"], answerIndex: 2 },
  { title: "Maman, j'ai raté l'avion", emojis: ["🏠", "🧒", "🎄"], options: ["Beethoven", "Maman, j'ai raté l'avion", "Le Grinch", "Un fauteuil pour deux"], answerIndex: 1 },
  { title: "La Reine des neiges", emojis: ["❄️", "👭", "⛄"], options: ["La Reine des neiges", "Rebelle", "Vaiana", "Anastasia"], answerIndex: 0 },
  { title: "Spider-Man", emojis: ["🕷️", "🕸️", "🏙️"], options: ["Batman", "Ant-Man", "Spider-Man", "Superman"], answerIndex: 2 },
  { title: "Retour vers le futur", emojis: ["⏰", "🚗", "⚡"], options: ["Tron", "Men in Black", "Terminator", "Retour vers le futur"], answerIndex: 3 },
  { title: "Ratatouille", emojis: ["🐀", "👨‍🍳", "🍲"], options: ["Ratatouille", "Garfield", "Le Festin de Babette", "Les Aristochats"], answerIndex: 0 },
  { title: "Matrix", emojis: ["💊", "🕶️", "💻"], options: ["Tron", "Matrix", "Inception", "Ready Player One"], answerIndex: 1 },
  { title: "Avatar", emojis: ["🔵", "🌿", "🌙"], options: ["Les Schtroumpfs", "Le Cinquième Élément", "Avatar", "Valérian"], answerIndex: 2 },
  { title: "E.T. l'extra-terrestre", emojis: ["👽", "🚲", "🌕"], options: ["Rencontres du troisième type", "Super 8", "Lilo & Stitch", "E.T. l'extra-terrestre"], answerIndex: 3 },
  { title: "Shrek", emojis: ["🟢", "🧅", "🏰"], options: ["Shrek", "Monstres & Cie", "Hôtel Transylvanie", "Dragons"], answerIndex: 0 },
  { title: "Coco", emojis: ["🎸", "💀", "🌼"], options: ["Encanto", "Coco", "Ferdinand", "Vivo"], answerIndex: 1 },
  { title: "Là-haut", emojis: ["🎈", "🏠", "🎒"], options: ["WALL-E", "Le Voyage de Chihiro", "Là-haut", "Le Château ambulant"], answerIndex: 2 },
  { title: "Toy Story", emojis: ["🤠", "🚀", "🧸"], options: ["Les Indestructibles", "Monstres & Cie", "Cars", "Toy Story"], answerIndex: 3 },
  { title: "Pirates des Caraïbes", emojis: ["🏴‍☠️", "⚓", "🦜"], options: ["Pirates des Caraïbes", "L'Île au trésor", "Peter Pan", "Hook"], answerIndex: 0 },
  { title: "Le Fabuleux Destin d'Amélie Poulain", emojis: ["🥄", "🎠", "🇫🇷"], options: ["Bienvenue chez les Ch'tis", "Le Fabuleux Destin d'Amélie Poulain", "La La Land", "Intouchables"], answerIndex: 1 },
  { title: "Le Grinch", emojis: ["💚", "🎄", "🎁"], options: ["Le Grinch", "Elf", "Maman, j'ai raté l'avion", "L'Étrange Noël de monsieur Jack"], answerIndex: 0 },
  { title: "Le Pôle express", emojis: ["🚂", "🎅", "🔔"], options: ["Le Pôle express", "Les Chroniques de Noël", "La Reine des neiges", "Miracle sur la 34e rue"], answerIndex: 0 },
  { title: "Mary Poppins", emojis: ["☂️", "👜", "🏠"], options: ["Chitty Chitty Bang Bang", "Matilda", "Mary Poppins", "La Mélodie du bonheur"], answerIndex: 2 },
  { title: "Les Gardiens de la Galaxie", emojis: ["🌌", "🚀", "🦝"], options: ["Star Wars", "Les Gardiens de la Galaxie", "Avengers", "Dune"], answerIndex: 1 },
  { title: "Le Petit Prince", emojis: ["👦", "🦊", "🌹"], options: ["Le Petit Prince", "Le Renard et l'enfant", "Pinocchio", "Le Voyage de Chihiro"], answerIndex: 0 },
  { title: "Le Monde de Narnia", emojis: ["🦁", "🧥", "❄️"], options: ["Harry Potter", "Le Monde de Narnia", "La Boussole d'or", "Le Seigneur des anneaux"], answerIndex: 1 },
  { title: "Indiana Jones", emojis: ["🤠", "🪢", "🏺"], options: ["La Momie", "Jumanji", "Indiana Jones", "Jurassic Park"], answerIndex: 2 },
  { title: "Le Livre de la jungle", emojis: ["🐻", "🐍", "🌴"], options: ["Tarzan", "Le Livre de la jungle", "Le Roi Lion", "Madagascar"], answerIndex: 1 },
  { title: "Aladdin", emojis: ["🧞", "🪔", "🏜️"], options: ["Aladdin", "Hercule", "Sinbad", "La Petite Sirène"], answerIndex: 0 },
  { title: "La Belle et la Bête", emojis: ["🌹", "🕯️", "🏰"], options: ["Cendrillon", "La Belle et la Bête", "Blanche-Neige", "La Belle au bois dormant"], answerIndex: 1 },
  { title: "Les 101 Dalmatiens", emojis: ["🐶", "⚫", "🚗"], options: ["Beethoven", "Les Aristochats", "Les 101 Dalmatiens", "Comme chiens et chats"], answerIndex: 2 },
  { title: "Madagascar", emojis: ["🦁", "🦓", "🦒"], options: ["Madagascar", "Le Roi Lion", "L'Âge de glace", "Zootopie"], answerIndex: 0 },
  { title: "Kung Fu Panda", emojis: ["🐼", "🥋", "🐉"], options: ["Mulan", "Kung Fu Panda", "Ratatouille", "Dragons"], answerIndex: 1 },
  { title: "Les Minions", emojis: ["💛", "👓", "🍌"], options: ["Moi, moche et méchant", "Les Minions", "Les Simpson, le film", "Bob l'éponge, le film"], answerIndex: 1 },
  { title: "Mission impossible", emojis: ["🕵️", "🧗", "💣"], options: ["James Bond", "Jason Bourne", "Mission impossible", "Kingsman"], answerIndex: 2 },
  { title: "Charlie et la chocolaterie", emojis: ["🍫", "🏭", "🎩"], options: ["Matilda", "Charlie et la chocolaterie", "Ratatouille", "Wonka"], answerIndex: 1 },
  { title: "Forrest Gump", emojis: ["🏃", "🏓", "🍫"], options: ["Rocky", "Seul au monde", "Forrest Gump", "Le Terminal"], answerIndex: 2 },
  { title: "Les Visiteurs", emojis: ["🏰", "🛡️", "⏳"], options: ["Astérix et Obélix", "Les Visiteurs", "Kaamelott : Premier Volet", "La Folie des grandeurs"], answerIndex: 1 },
  { title: "Le Grand Bleu", emojis: ["🐬", "🌊", "🤿"], options: ["Le Grand Bleu", "Les Dents de la mer", "La Plage", "Océans"], answerIndex: 0 },
  { title: "Le Cinquième Élément", emojis: ["👽", "🟠", "🚕"], options: ["Star Wars", "Valérian", "Le Cinquième Élément", "Men in Black"], answerIndex: 2 },
  { title: "Intouchables", emojis: ["🧑‍🦽", "🤝", "🎶"], options: ["Intouchables", "Bienvenue chez les Ch'tis", "La Famille Bélier", "Nos jours heureux"], answerIndex: 0 },
  { title: "Astérix & Obélix : Mission Cléopâtre", emojis: ["🏛️", "🏺", "🧪"], options: ["Les Visiteurs", "Astérix & Obélix : Mission Cléopâtre", "Gladiator", "Ben-Hur"], answerIndex: 1 },
  { title: "Bienvenue chez les Ch'tis", emojis: ["🌧️", "🚲", "🍺"], options: ["Intouchables", "Bienvenue chez les Ch'tis", "Camping", "Les Bronzés"], answerIndex: 1 },
  { title: "Interstellar", emojis: ["🚀", "🕳️", "⏳"], options: ["Gravity", "Seul sur Mars", "Interstellar", "2001 : L'Odyssée de l'espace"], answerIndex: 2 },
  { title: "Le Seigneur des anneaux", emojis: ["💍", "🌋", "🧙"], options: ["Le Seigneur des anneaux", "Le Hobbit", "Narnia", "Willow"], answerIndex: 0 },
  { title: "Inception", emojis: ["🌀", "🛌", "🏙️"], options: ["Matrix", "Shutter Island", "Inception", "Tenet"], answerIndex: 2 },
  { title: "Gladiator", emojis: ["⚔️", "🏟️", "👑"], options: ["Gladiator", "Troie", "300", "Spartacus"], answerIndex: 0 },
  { title: "La La Land", emojis: ["🎹", "💃", "🌟"], options: ["Singin' in the Rain", "La La Land", "Mamma Mia", "A Star Is Born"], answerIndex: 1 },
  { title: "Vice-Versa", emojis: ["😊", "😢", "😡"], options: ["Soul", "Élémentaire", "Vice-Versa", "Zootopie"], answerIndex: 2 },
  { title: "Skyfall (James Bond)", emojis: ["🍸", "🔫", "🇬🇧"], options: ["Skyfall (James Bond)", "Kingsman", "Mission impossible", "Jason Bourne"], answerIndex: 0 }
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
