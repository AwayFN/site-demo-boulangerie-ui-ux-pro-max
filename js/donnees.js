/* Site démo boulangerie (UI UX Pro Max)
   Données : palettes, polices, packs d'animation, types de commerce et les 3 exemples.
   Les choix de style viennent du skill ui-ux-pro-max (voir design-system/). */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});

  SD.VERSION = "1.0.0";

  /* ---------- Palettes fermées : 6 couleurs (le texte sur l'accent est calculé) ---------- */
  SD.PALETTES = [
    { id: "fournil", nom: "Fournil", note: "conseillée par le skill", sombre: false, paire: "cacao",
      fond: "#FFFCF7", surface: "#F4EBDF", texte: "#2A1B12", accent: "#92400E", bordure: "#E5D5C2" },
    { id: "froment", nom: "Froment", sombre: false, paire: "cacao",
      fond: "#FAF8F4", surface: "#EFE7DC", texte: "#1C1714", accent: "#A63D2A", bordure: "#E2D7C9" },
    { id: "pistache", nom: "Pistache", sombre: false, paire: "nuit",
      fond: "#F8F8F3", surface: "#E9ECE0", texte: "#1F2619", accent: "#4F6B3A", bordure: "#D9DECF" },
    { id: "framboise", nom: "Framboise", sombre: false, paire: "cacao",
      fond: "#FCF9F8", surface: "#F0E7E4", texte: "#251517", accent: "#7A1F2B", bordure: "#E3D6D2" },
    { id: "ardoise", nom: "Ardoise", sombre: false, paire: "nuit",
      fond: "#F6F6F3", surface: "#E8E8E3", texte: "#1C1F22", accent: "#34495A", bordure: "#D6D7D1" },
    { id: "cacao", nom: "Cacao", note: "sombre", sombre: true, paire: "fournil",
      fond: "#1B1310", surface: "#291D18", texte: "#F4ECE3", accent: "#E3C4A0", bordure: "#3C2C24" },
    { id: "nuit", nom: "Nuit", note: "sombre", sombre: true, paire: "pistache",
      fond: "#1E2420", surface: "#2A312B", texte: "#F4F1E8", accent: "#C9D6B8", bordure: "#3A433B" }
  ];

  /* ---------- Polices (servies par Bunny Fonts quand Internet est là, sinon une police proche) ---------- */
  SD.POLICES = {
    "Playfair Display": { slug: "playfair-display:400,400i,600,600i,700", pile: "Georgia, 'Times New Roman', serif", sc: "Playfair Display SC" },
    "Playfair Display SC": { slug: "playfair-display-sc:400,700", pile: "Georgia, 'Times New Roman', serif", cachee: true },
    "Karla": { slug: "karla:400,500,600,700", pile: "'Segoe UI', Roboto, system-ui, sans-serif" },
    "Inter": { slug: "inter:400,500,600,700", pile: "'Segoe UI', Roboto, system-ui, sans-serif" },
    "Bodoni Moda": { slug: "bodoni-moda:400,400i,600,700", pile: "Didot, Georgia, serif" },
    "Jost": { slug: "jost:400,500,600", pile: "'Segoe UI', Roboto, system-ui, sans-serif" },
    "Cormorant": { slug: "cormorant:400,400i,600,700", pile: "Garamond, Georgia, serif" },
    "Montserrat": { slug: "montserrat:400,500,600,700", pile: "'Segoe UI', Roboto, system-ui, sans-serif" },
    "Cormorant Garamond": { slug: "cormorant-garamond:400,400i,600,700", pile: "Garamond, Georgia, serif" },
    "Libre Baskerville": { slug: "libre-baskerville:400,400i,700", pile: "Baskerville, Georgia, serif" },
    "Amatic SC": { slug: "amatic-sc:400,700", pile: "'Segoe Print', 'Comic Sans MS', cursive" },
    "Cabin": { slug: "cabin:400,500,600,700", pile: "'Segoe UI', Roboto, system-ui, sans-serif" },
    "Caveat": { slug: "caveat:400,600,700", pile: "'Segoe Print', cursive" },
    "Quicksand": { slug: "quicksand:400,500,600,700", pile: "'Segoe UI', Roboto, system-ui, sans-serif" },
    "Poppins": { slug: "poppins:400,500,600,700", pile: "'Segoe UI', Roboto, system-ui, sans-serif" },
    "Open Sans": { slug: "open-sans:400,500,600,700", pile: "'Segoe UI', Roboto, system-ui, sans-serif" },
    "Outfit": { slug: "outfit:400,500,600,700", pile: "'Segoe UI', Roboto, system-ui, sans-serif" },
    "Rubik": { slug: "rubik:400,500,600,700", pile: "'Segoe UI', Roboto, system-ui, sans-serif" },
    "Fredoka": { slug: "fredoka:400,500,600,700", pile: "'Segoe UI', Roboto, system-ui, sans-serif" },
    "Nunito": { slug: "nunito:400,500,600,700", pile: "'Segoe UI', Roboto, system-ui, sans-serif" }
  };

  /* Paires conseillées par le skill (domaine « typography ») */
  SD.PAIRES = [
    { nom: "Carte de restaurant", note: "conseillée par le skill", titres: "Playfair Display", textes: "Karla" },
    { nom: "Classique élégant", titres: "Playfair Display", textes: "Inter" },
    { nom: "Luxe minimaliste", titres: "Bodoni Moda", textes: "Jost" },
    { nom: "Luxe serif", titres: "Cormorant", textes: "Montserrat" },
    { nom: "Éditorial classique", titres: "Cormorant Garamond", textes: "Libre Baskerville" },
    { nom: "Artisan fait main", titres: "Amatic SC", textes: "Cabin" },
    { nom: "Écriture à la main", titres: "Caveat", textes: "Quicksand" },
    { nom: "Moderne pro", titres: "Poppins", textes: "Open Sans" },
    { nom: "Moderne affirmé", titres: "Outfit", textes: "Rubik" },
    { nom: "Gourmand joyeux", titres: "Fredoka", textes: "Nunito" }
  ];

  /* ---------- Packs d'animation (niveaux du skill : Subtle, Standard, Stagger List, Complex) ---------- */
  SD.PACKS = [
    { id: "artisanal", nom: "Artisanal doux", texte: "Tout monte doucement, comme une pâte qui lève." },
    { id: "luxe", nom: "Luxe pâtisserie", texte: "Les photos se dévoilent comme un rideau, les titres arrivent lentement." },
    { id: "energique", nom: "Énergique moderne", texte: "Les cartes rebondissent, rythme rapide, style réseaux sociaux." },
    { id: "minimal", nom: "Minimal premium", texte: "Des fondus discrets et précis, rien de trop." }
  ];

  SD.TYPES = [
    "Boulangerie", "Boulangerie-pâtisserie", "Pâtisserie", "Viennoiserie", "Pâtisserie fine",
    "Cake design", "Biscuiterie", "Cookies, donuts et cupcakes", "Chocolaterie", "Confiserie",
    "Glacier artisanal", "Salon de thé", "Crêperie et gaufres", "Sandwicherie de boulangerie", "Briocherie"
  ];

  SD.SECTIONS = [
    { id: "accueil", nom: "Accueil" },
    { id: "specialites", nom: "Spécialités" },
    { id: "categories", nom: "Catégories" },
    { id: "produits", nom: "Produits (la carte)" },
    { id: "histoire", nom: "Histoire" },
    { id: "galerie", nom: "Galerie" },
    { id: "services", nom: "Services" },
    { id: "avis", nom: "Avis" },
    { id: "infos", nom: "Infos pratiques" },
    { id: "contact", nom: "Contact et réseaux" }
  ];

  SD.BADGES = ["Nouveau", "Spécialité", "Fait maison", "Populaire", "Promotion", "Rupture de stock"];

  SD.ICONES_SERVICES = [
    { id: "gateau", nom: "Gâteau" }, { id: "groupe", nom: "Buffet, groupe" }, { id: "couverts", nom: "Repas, snacking" },
    { id: "tasse", nom: "Salon de thé" }, { id: "camion", nom: "Livraison" }, { id: "sac", nom: "Click and collect" },
    { id: "cadeau", nom: "Cadeau" }, { id: "etincelle", nom: "Autre" }
  ];

  SD.SERVICES_COURANTS = [
    { nom: "Gâteaux personnalisés", texte: "Dites-nous l'occasion, on imagine le gâteau avec vous.", icone: "gateau" },
    { nom: "Gâteaux de mariage et d'anniversaire", texte: "Pièces montées, layer cakes, gâteaux à étages.", icone: "gateau" },
    { nom: "Plateaux et buffets", texte: "Mini-viennoiseries et pains surprise pour vos réunions.", icone: "groupe" },
    { nom: "Snacking et formules déjeuner", texte: "Sandwich, boisson et dessert à emporter.", icone: "couverts" },
    { nom: "Salon de thé", texte: "Quelques tables pour déguster sur place.", icone: "tasse" },
    { nom: "Livraison", texte: "Livraison dans le quartier, sur commande.", icone: "camion" },
    { nom: "Click and collect", texte: "Commandez la veille, retirez sans attendre.", icone: "sac" }
  ];

  SD.JOURS = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"];

  /* Photos livrées avec le site (licence Pexels). « detouree » = produit sans fond. */
  SD.BIBLIOTHEQUE = [
    { src: "images/demo/four.webp", nom: "Four à bois" },
    { src: "images/demo/croissants-comptoir.webp", nom: "Croissants au comptoir" },
    { src: "images/demo/petrin.webp", nom: "Pétrin" },
    { src: "images/demo/farine.webp", nom: "Farine" },
    { src: "images/demo/devanture.webp", nom: "Devanture" },
    { src: "images/demo/baguette.webp", nom: "Baguettes" },
    { src: "images/demo/boule.webp", nom: "Pain au levain" },
    { src: "images/demo/brioche.webp", nom: "Brioche" },
    { src: "images/demo/croissant.webp", nom: "Croissant" },
    { src: "images/demo/pain-chocolat.webp", nom: "Pain au chocolat" },
    { src: "images/demo/sandwich.webp", nom: "Sandwich" },
    { src: "images/demo/buche.webp", nom: "Bûche" },
    { src: "images/produits/baguette.webp", nom: "Baguette sans fond", detouree: true },
    { src: "images/produits/croissant.webp", nom: "Croissant sans fond", detouree: true },
    { src: "images/produits/croissant-amande.webp", nom: "Croissant aux amandes sans fond", detouree: true },
    { src: "images/produits/pain-chocolat.webp", nom: "Pain au chocolat sans fond", detouree: true },
    { src: "images/produits/tartelette.webp", nom: "Tartelette sans fond", detouree: true },
    { src: "images/produits/macarons-trio.webp", nom: "Macarons sans fond", detouree: true },
    { src: "images/produits/macarons-flottants.webp", nom: "Macarons en pile sans fond", detouree: true },
    { src: "images/produits/cookie.webp", nom: "Cookie sans fond", detouree: true },
    { src: "images/produits/donut-choco-noix.webp", nom: "Donut sans fond", detouree: true }
  ];

  /* ---------- Outils de construction ---------- */
  var n = 0;
  SD.nouvelId = function (prefixe) {
    n += 1;
    return (prefixe || "id") + "-" + Date.now().toString(36) + "-" + n + Math.random().toString(36).slice(2, 6);
  };
  function photo(src, x, y, zoom, legende) {
    return {
      src: src || "", x: x == null ? 50 : x, y: y == null ? 50 : y, zoom: zoom || 1, legende: legende || "",
      detouree: /images\/produits\//.test(src || "")
    };
  }
  SD.photo = photo;
  function jour(ferme, plages) { return { ferme: !!ferme, plages: plages || [] }; }
  function horaires(h) {
    var o = {};
    SD.JOURS.forEach(function (j, i) { o[j] = h[i]; });
    return o;
  }
  function cat(id, nom, texte, src) { return { id: id, nom: nom, texte: texte || "", photo: photo(src), visible: true }; }
  function prod(categorie, nom, texte, prix, opts) {
    opts = opts || {};
    return {
      id: SD.nouvelId("p"), categorie: categorie, nom: nom, texte: texte || "", photo: photo(opts.photo, 50, 50, 1),
      prix: prix || "", ancienPrix: opts.ancien || "", format: opts.format || "", allergenes: opts.allergenes || "",
      badges: opts.badges || [], enAvant: !!opts.avant, visible: opts.visible !== false
    };
  }
  function serv(nom, texte, icone) { return { id: SD.nouvelId("s"), nom: nom, texte: texte, icone: icone, visible: true }; }
  function avis(nom, texte, etoiles) { return { id: SD.nouvelId("a"), nom: nom, texte: texte, etoiles: etoiles, visible: true }; }
  function sections(cachees) {
    return SD.SECTIONS.map(function (s) { return { id: s.id, visible: (cachees || []).indexOf(s.id) === -1 }; });
  }
  function textesVides() {
    return {
      accueilTitre: "", accueilTexte: "", boutonCarte: "Voir la carte", boutonAppeler: "Appeler", boutonItineraire: "Itinéraire",
      specialitesTitre: "Nos spécialités", specialitesTexte: "",
      categoriesTitre: "Nos rayons", categoriesTexte: "",
      produitsTitre: "La carte", produitsTexte: "", carteAppel: "Pour commander ou mettre de côté, appelez-nous.",
      histoireTitre: "Notre histoire", histoireTexte: "", histoireSignature: "",
      galerieTitre: "En images", galerieTexte: "",
      servicesTitre: "Nos services", servicesTexte: "",
      avisTitre: "Ce qu'en disent nos clients", avisTexte: "",
      appelTitre: "", appelTexte: "",
      infosTitre: "Venir nous voir",
      contactTitre: "Nous suivre", contactTexte: ""
    };
  }

  /* Un commerce vide mais propre : seul le nom est rempli */
  SD.commerceVide = function (nom) {
    return {
      v: 1, id: SD.nouvelId("c"), fictif: true,
      identite: { type: "Boulangerie", nom: nom || "Nouveau commerce", slogan: "", accroche: "", specialite: "", logo: photo(""), titreOnglet: "" },
      style: { palette: "fournil", couleurs: copieCouleurs("fournil"), titres: "Playfair Display", textes: "Karla", tailleTitre: 1, arrondi: 6, accueil: "photo" },
      animations: { pack: "artisanal", intensite: "normale", vitesse: 1, accueil: true, titres: true, produits: true, galerie: true, boutons: true },
      photos: { accueil: photo(""), devanture: photo(""), interieur: [], equipe: [], galerie: [], video: { src: "", place: "galerie" } },
      textes: textesVides(),
      annonces: [],
      categories: [],
      produits: [],
      services: [],
      avis: { note: "", nombre: "", lien: "", liste: [] },
      infos: {
        adresse: "", lienMaps: "", telephone: "", email: "",
        horaires: horaires([jour(true), jour(true), jour(true), jour(true), jour(true), jour(true), jour(true)]),
        conges: [], livraison: "", retrait: ""
      },
      reseaux: {
        instagram: { url: "", visible: true }, facebook: { url: "", visible: true }, tiktok: { url: "", visible: true },
        commander: { url: "", texte: "Commander en ligne", visible: true }, reserver: { url: "", texte: "Réserver une table", visible: true }
      },
      sections: sections(["categories"])
    };
  };

  function copieCouleurs(id) {
    var p = SD.PALETTES.filter(function (x) { return x.id === id; })[0] || SD.PALETTES[0];
    return { fond: p.fond, surface: p.surface, texte: p.texte, accent: p.accent, bordure: p.bordure };
  }
  SD.copieCouleurs = copieCouleurs;

  /* ---------- Les 3 exemples (commerces fictifs, numéros réservés aux fictions par l'Arcep) ---------- */
  SD.exemples = function () {
    var a = SD.commerceVide("Le Fournil d'Albane");
    a.id = "exemple-fournil";
    a.identite = {
      type: "Boulangerie-pâtisserie", nom: "Le Fournil d'Albane", slogan: "Pains au levain et douceurs du matin",
      accroche: "Boulangerie artisanale à Tours", specialite: "le pain au levain cuit au feu de bois",
      logo: photo(""), titreOnglet: "Le Fournil d'Albane · Boulangerie à Tours"
    };
    a.photos.accueil = photo("images/demo/four.webp", 64, 50, 1);
    a.photos.devanture = photo("images/demo/devanture.webp", 50, 40, 1, "Notre vitrine, rue du Fournil");
    a.photos.interieur = [photo("images/demo/farine.webp", 55, 40, 1, "Farines de la Beauce")];
    a.photos.equipe = [photo("images/demo/petrin.webp", 55, 50, 1, "Le pétrin, 5 h du matin")];
    a.photos.galerie = [
      photo("images/demo/croissants-comptoir.webp", 50, 50, 1, "Croissants pur beurre"),
      photo("images/demo/boule.webp", 50, 50, 1, "Pain au levain"),
      photo("images/demo/brioche.webp", 50, 50, 1, "Brioche du dimanche"),
      photo("images/demo/pain-chocolat.webp", 50, 50, 1, "Pains au chocolat"),
      photo("images/demo/baguette.webp", 50, 50, 1, "Baguettes de tradition")
    ];
    a.textes = textesVides();
    a.textes.accueilTitre = "Du levain, du feu et *du temps*.";
    a.textes.accueilTexte = "Farines de la Beauce, levain maison et cuisson au feu de bois, tous les matins dès 7 h.";
    a.textes.specialitesTexte = "Ce que nos habitués demandent en premier.";
    a.textes.produitsTexte = "Prix à l'unité. La carte change un peu avec les saisons.";
    a.textes.histoireTitre = "Une histoire de feu de bois";
    a.textes.histoireTexte = "Albane a repris le fournil de la rue en 2016. Elle a gardé le vieux four à bois et changé tout le reste : farines locales, levain nourri deux fois par jour, et des fournées plus petites pour que le pain soit toujours chaud.\n\nAujourd'hui, l'équipe compte cinq personnes, et la première fournée sort à 6 h 30.";
    a.textes.histoireSignature = "Albane, boulangère";
    a.textes.galerieTitre = "Au fournil";
    a.textes.servicesTitre = "Pour vos commandes";
    a.textes.servicesTexte = "Prévenez-nous la veille avant 17 h.";
    a.textes.appelTitre = "Une envie pour demain matin ?";
    a.textes.appelTexte = "Appelez-nous, on vous le met de côté.";
    a.annonces = [{ id: SD.nouvelId("n"), texte: "Nouveau : le croissant aux amandes, tous les week-ends.", visible: true }];
    a.categories = [
      cat("pains", "Pains", "Pétris à la main, cuits au feu de bois.", "images/demo/boule.webp"),
      cat("viennoiseries", "Viennoiseries", "Beurre AOP, feuilletage maison.", "images/demo/croissant.webp"),
      cat("patisseries", "Pâtisseries", "Selon la saison et l'humeur du jour.", "images/produits/tartelette.webp"),
      cat("snacking", "Snacking", "Pour le midi, à emporter.", "images/demo/sandwich.webp")
    ];
    a.produits = [
      prod("pains", "Baguette de tradition", "Farine Label Rouge, 24 h de fermentation, croûte qui chante.", "1,30 €", { photo: "images/produits/baguette.webp", format: "250 g", badges: ["Populaire"], avant: true }),
      prod("pains", "Pain au levain", "Grosse miche au levain naturel, mie dense et parfumée.", "4,90 €", { photo: "images/demo/boule.webp", format: "800 g", badges: ["Fait maison"] }),
      prod("pains", "Pain aux céréales", "Lin, tournesol, sésame et épeautre.", "3,20 €", { format: "400 g", allergenes: "Gluten, sésame" }),
      prod("viennoiseries", "Croissant pur beurre", "Beurre AOP Charentes-Poitou, feuilletage en 27 couches.", "1,20 €", { photo: "images/produits/croissant.webp", badges: ["Spécialité"], avant: true, allergenes: "Gluten, lait, œuf" }),
      prod("viennoiseries", "Pain au chocolat", "Deux barres de chocolat noir à 64 %.", "1,30 €", { photo: "images/produits/pain-chocolat.webp" }),
      prod("viennoiseries", "Croissant aux amandes", "Crème d'amande maison et amandes effilées grillées.", "2,10 €", { photo: "images/produits/croissant-amande.webp", badges: ["Nouveau"], avant: true }),
      prod("viennoiseries", "Brioche tressée", "Brioche au beurre, à partager le dimanche.", "6,50 €", { photo: "images/demo/brioche.webp", format: "500 g" }),
      prod("patisseries", "Tartelette aux fraises", "Pâte sablée, crème vanille, fraises du jour.", "4,20 €", { photo: "images/produits/tartelette.webp", badges: ["Fait maison"], avant: true }),
      prod("patisseries", "Macarons", "Framboise, pistache, chocolat, vanille.", "9,50 €", { photo: "images/produits/macarons-trio.webp", format: "Boîte de 6" }),
      prod("patisseries", "Bûche de saison", "Sur commande, à partir de 4 parts.", "28,00 €", { photo: "images/demo/buche.webp", format: "6 parts" }),
      prod("snacking", "Sandwich du fournil", "Baguette tradition, jambon blanc, beurre demi-sel.", "4,90 €", { photo: "images/demo/sandwich.webp", ancien: "5,50 €", badges: ["Promotion"] }),
      prod("snacking", "Cookie noisette", "Chocolat au lait et noisettes torréfiées.", "2,50 €", { photo: "images/produits/cookie.webp", badges: ["Rupture de stock"] })
    ];
    a.services = [
      serv("Gâteaux sur commande", "Anniversaires, baptêmes, mariages : on imagine le gâteau avec vous.", "gateau"),
      serv("Plateaux et buffets", "Mini-viennoiseries et pains surprise pour vos réunions.", "groupe"),
      serv("Formule déjeuner", "Sandwich, boisson et dessert : 8,90 €.", "couverts"),
      serv("Click and collect", "Commandez la veille, retirez sans attendre.", "sac")
    ];
    a.avis = {
      note: "4,8", nombre: "312",
      liste: [
        avis("Camille R.", "Le meilleur pain au levain du quartier. La croûte est incroyable et il se garde trois jours.", 5),
        avis("Julien M.", "Les croissants du dimanche sont devenus une tradition à la maison.", 5),
        avis("Sophie L.", "Toujours un sourire, même à 7 h. Il y a parfois la queue, mais ça vaut le coup.", 4),
        avis("Nadia B.", "Gâteau d'anniversaire commandé pour mes 30 ans : magnifique et délicieux.", 5)
      ]
    };
    a.infos = {
      adresse: "18 rue du Fournil\n37000 Tours", lienMaps: "", telephone: "02 61 91 24 18", email: "",
      horaires: horaires([
        jour(true),
        jour(false, [["07:00", "13:30"], ["15:30", "19:30"]]),
        jour(false, [["07:00", "13:30"], ["15:30", "19:30"]]),
        jour(false, [["07:00", "13:30"], ["15:30", "19:30"]]),
        jour(false, [["07:00", "13:30"], ["15:30", "19:30"]]),
        jour(false, [["07:00", "19:30"]]),
        jour(false, [["07:00", "13:00"]])
      ]),
      conges: [{ id: SD.nouvelId("f"), du: "2026-12-25", au: "2026-12-26", message: "Fermé pour Noël, réouverture le 27 décembre." }],
      livraison: "", retrait: "Commandes à retirer en boutique dès 7 h."
    };
    a.reseaux.instagram.url = "https://www.instagram.com/";
    a.reseaux.facebook.url = "https://www.facebook.com/";
    a.sections = sections(["categories"]);

    var b = SD.commerceVide("Atelier Praliné");
    b.id = "exemple-praline";
    b.identite = {
      type: "Pâtisserie fine", nom: "Atelier Praliné", slogan: "Pâtisserie fine et chocolats",
      accroche: "Pâtisserie et chocolaterie à Tours", specialite: "le praliné à l'ancienne, noisettes du Piémont",
      logo: photo(""), titreOnglet: "Atelier Praliné · Pâtisserie fine"
    };
    b.style = { palette: "cacao", couleurs: copieCouleurs("cacao"), titres: "Bodoni Moda", textes: "Jost", tailleTitre: 1, arrondi: 2, accueil: "affiche" };
    b.animations = { pack: "luxe", intensite: "normale", vitesse: 1, accueil: true, titres: true, produits: true, galerie: true, boutons: true };
    b.photos.accueil = photo("images/demo/buche.webp", 62, 55, 1);
    b.photos.galerie = [
      photo("images/produits/macarons-trio.webp", 50, 50, 1, "Macarons"),
      photo("images/produits/tartelette.webp", 50, 50, 1, "Tartelette"),
      photo("images/demo/buche.webp", 50, 50, 1, "Bûche de Noël")
    ];
    b.textes = textesVides();
    b.textes.accueilTitre = "La pâtisserie, *en grand*.";
    b.textes.accueilTexte = "Macarons, entremets et chocolats faits à la main, dans notre atelier au cœur de Tours.";
    b.textes.specialitesTitre = "Les incontournables";
    b.textes.produitsTitre = "La vitrine";
    b.textes.histoireTitre = "L'atelier";
    b.textes.histoireTexte = "Tout est fabriqué sur place, la veille ou le matin même. Nos noisettes viennent du Piémont, notre vanille de Madagascar, et le reste du marché de la place.";
    b.textes.galerieTitre = "Dans la vitrine";
    b.textes.servicesTitre = "Pour vos fêtes";
    b.textes.appelTitre = "Un gâteau pour samedi ?";
    b.textes.appelTexte = "Commandez au moins 48 h à l'avance.";
    b.categories = [
      cat("macarons", "Macarons", "", "images/produits/macarons-trio.webp"),
      cat("entremets", "Pâtisseries", "", "images/produits/tartelette.webp"),
      cat("gourmandises", "Gourmandises", "", "images/produits/cookie.webp")
    ];
    b.produits = [
      prod("macarons", "Macarons de saison", "Praliné, framboise, vanille, chocolat noir.", "14,00 €", { photo: "images/produits/macarons-trio.webp", format: "Boîte de 8", badges: ["Spécialité"], avant: true }),
      prod("macarons", "Macaron à l'unité", "Pour goûter sans hésiter.", "1,90 €", { format: "1 pièce" }),
      prod("entremets", "Tartelette fraises et vanille", "Sablé breton, crème diplomate, fraises.", "5,20 €", { photo: "images/produits/tartelette.webp", avant: true }),
      prod("entremets", "Bûche praliné", "Biscuit noisette, mousse praliné, croustillant.", "36,00 €", { photo: "images/demo/buche.webp", format: "6 parts", badges: ["Nouveau"] }),
      prod("gourmandises", "Donut chocolat noisette", "Glaçage chocolat et éclats de noisettes.", "3,20 €", { photo: "images/produits/donut-choco-noix.webp", avant: true }),
      prod("gourmandises", "Cookie praliné", "Cœur coulant au praliné maison.", "3,00 €", { photo: "images/produits/cookie.webp", badges: ["Populaire"], avant: true })
    ];
    b.services = [
      serv("Pièces montées et mariages", "Rendez-vous de dégustation sur réservation.", "gateau"),
      serv("Coffrets cadeaux", "Macarons et chocolats, emballés à vos couleurs.", "cadeau"),
      serv("Salon de thé", "Six tables, thés en vrac et chocolat chaud maison.", "tasse")
    ];
    b.avis = {
      note: "4,9", nombre: "128",
      liste: [
        avis("Élodie P.", "Les macarons au praliné sont une merveille. Boîte offerte, boîte vidée.", 5),
        avis("Marc D.", "Bûche commandée pour Noël, tout le monde en parle encore.", 5),
        avis("Inès K.", "Un salon de thé calme, parfait le dimanche après-midi.", 5)
      ]
    };
    b.infos = {
      adresse: "5 passage des Confiseurs\n37000 Tours", lienMaps: "", telephone: "02 61 91 57 30", email: "",
      horaires: horaires([
        jour(true), jour(false, [["10:00", "19:00"]]), jour(false, [["10:00", "19:00"]]), jour(false, [["10:00", "19:00"]]),
        jour(false, [["10:00", "19:00"]]), jour(false, [["09:30", "19:30"]]), jour(false, [["09:30", "13:00"]])
      ]),
      conges: [], livraison: "", retrait: "Retrait des commandes en boutique."
    };
    b.reseaux.instagram.url = "https://www.instagram.com/";
    b.reseaux.tiktok.url = "https://www.tiktok.com/";
    b.sections = sections(["categories"]);

    var c = SD.commerceVide("Boulangerie du Marché");
    c.id = "exemple-marche";
    c.identite.type = "Boulangerie";
    c.identite.accroche = "Boulangerie de quartier";
    c.style = { palette: "ardoise", couleurs: copieCouleurs("ardoise"), titres: "Poppins", textes: "Open Sans", tailleTitre: 1, arrondi: 8, accueil: "photo" };
    c.animations = { pack: "minimal", intensite: "normale", vitesse: 1, accueil: true, titres: true, produits: true, galerie: true, boutons: true };
    c.photos.accueil = photo("images/demo/baguette.webp", 50, 50, 1);
    c.textes.accueilTitre = "Boulangerie du Marché";
    c.produits = [
      prod("", "Baguette", "", "1,10 €"),
      prod("", "Croissant", "", "1,05 €"),
      prod("", "Pain de campagne", "", "2,80 €")
    ];
    c.infos = {
      adresse: "2 place du Marché\n37100 Tours", lienMaps: "", telephone: "02 61 91 08 52", email: "",
      horaires: horaires([
        jour(false, [["06:30", "19:30"]]), jour(false, [["06:30", "19:30"]]), jour(true), jour(false, [["06:30", "19:30"]]),
        jour(false, [["06:30", "19:30"]]), jour(false, [["06:30", "19:30"]]), jour(false, [["07:00", "12:30"]])
      ]),
      conges: [], livraison: "", retrait: ""
    };
    c.sections = sections(["categories"]);

    return [a, b, c];
  };

  /* ---------- Remet d'aplomb un commerce (ancien, importé ou incomplet) ---------- */
  function cloner(x) { return JSON.parse(JSON.stringify(x)); }
  SD.cloner = cloner;
  function estObjet(x) { return !!x && typeof x === "object" && !Array.isArray(x); }
  function completer(cible, modele) {
    Object.keys(modele).forEach(function (k) {
      if (cible[k] === undefined || cible[k] === null) { cible[k] = cloner(modele[k]); return; }
      if (estObjet(modele[k]) && estObjet(cible[k])) completer(cible[k], modele[k]);
    });
  }
  function normPhoto(ph) {
    if (typeof ph === "string") ph = photo(ph);
    if (!estObjet(ph)) ph = photo("");
    var base = photo(ph.src || "");
    completer(ph, base);
    ph.src = String(ph.src || "");
    ["x", "y"].forEach(function (k) { var v = Number(ph[k]); ph[k] = isFinite(v) ? Math.max(0, Math.min(100, v)) : 50; });
    var z = Number(ph.zoom); ph.zoom = isFinite(z) ? Math.max(1, Math.min(3, z)) : 1;
    ph.detouree = !!ph.detouree;
    return ph;
  }
  SD.normPhoto = normPhoto;
  function liste(x) { return Array.isArray(x) ? x.filter(estObjet) : []; }

  SD.normaliser = function (c) {
    if (!estObjet(c)) c = {};
    var base = SD.commerceVide(c.identite && c.identite.nom);
    completer(c, base);
    if (!c.id) c.id = SD.nouvelId("c");
    c.fictif = c.fictif !== false;
    c.identite.logo = normPhoto(c.identite.logo);
    if (SD.TYPES.indexOf(c.identite.type) === -1 && !c.identite.type) c.identite.type = "Boulangerie";
    if (!estObjet(c.style.couleurs)) c.style.couleurs = copieCouleurs(c.style.palette);
    completer(c.style.couleurs, copieCouleurs(c.style.palette));
    if (["photo", "affiche"].indexOf(c.style.accueil) === -1) c.style.accueil = "photo";
    if (!SD.PACKS.some(function (p) { return p.id === c.animations.pack; })) c.animations.pack = "artisanal";
    if (["faible", "normale", "forte"].indexOf(c.animations.intensite) === -1) c.animations.intensite = "normale";
    var v = Number(c.animations.vitesse); c.animations.vitesse = isFinite(v) && v > 0 ? v : 1;
    var ph = c.photos;
    ph.accueil = normPhoto(ph.accueil);
    ph.devanture = normPhoto(ph.devanture);
    ["interieur", "equipe", "galerie"].forEach(function (k) {
      ph[k] = (Array.isArray(ph[k]) ? ph[k] : []).map(normPhoto);
    });
    if (!estObjet(ph.video)) ph.video = { src: "", place: "galerie" };
    if (ph.video.place !== "accueil") ph.video.place = "galerie";
    c.annonces = liste(c.annonces).map(function (a) {
      return { id: a.id || SD.nouvelId("n"), texte: String(a.texte || ""), jusquau: String(a.jusquau || ""), visible: a.visible !== false };
    });
    c.categories = liste(c.categories).map(function (k) {
      return { id: String(k.id || SD.nouvelId("k")), nom: String(k.nom || ""), texte: String(k.texte || ""), photo: normPhoto(k.photo), visible: k.visible !== false };
    });
    c.produits = liste(c.produits).map(function (p) {
      return {
        id: p.id || SD.nouvelId("p"), categorie: String(p.categorie || ""), nom: String(p.nom || ""), texte: String(p.texte || ""),
        photo: normPhoto(p.photo), prix: String(p.prix || ""), ancienPrix: String(p.ancienPrix || ""), format: String(p.format || ""),
        allergenes: String(p.allergenes || ""), badges: Array.isArray(p.badges) ? p.badges.filter(function (b) { return SD.BADGES.indexOf(b) !== -1; }) : [],
        enAvant: !!p.enAvant, visible: p.visible !== false
      };
    });
    c.services = liste(c.services).map(function (s) {
      return { id: s.id || SD.nouvelId("s"), nom: String(s.nom || ""), texte: String(s.texte || ""), icone: s.icone || "etincelle", visible: s.visible !== false };
    });
    c.avis.liste = liste(c.avis.liste).map(function (a) {
      var e = Math.round(Number(a.etoiles)); 
      return { id: a.id || SD.nouvelId("a"), nom: String(a.nom || ""), texte: String(a.texte || ""), etoiles: e >= 1 && e <= 5 ? e : 5, visible: a.visible !== false };
    });
    SD.JOURS.forEach(function (j) {
      var d = c.infos.horaires[j];
      if (!estObjet(d)) d = c.infos.horaires[j] = { ferme: true, plages: [] };
      d.ferme = !!d.ferme;
      d.plages = (Array.isArray(d.plages) ? d.plages : []).filter(function (pl) { return Array.isArray(pl) && pl.length === 2; }).slice(0, 3);
    });
    c.infos.conges = liste(c.infos.conges).map(function (f) {
      return { id: f.id || SD.nouvelId("f"), du: String(f.du || ""), au: String(f.au || ""), message: String(f.message || "") };
    });
    ["instagram", "facebook", "tiktok", "commander", "reserver"].forEach(function (k) {
      if (!estObjet(c.reseaux[k])) c.reseaux[k] = cloner(base.reseaux[k]);
      c.reseaux[k].visible = c.reseaux[k].visible !== false;
    });
    var connues = SD.SECTIONS.map(function (s) { return s.id; });
    var vues = {};
    c.sections = liste(c.sections).filter(function (s) {
      if (connues.indexOf(s.id) === -1 || vues[s.id]) return false;
      vues[s.id] = true; s.visible = s.visible !== false; return true;
    });
    connues.forEach(function (id) { if (!vues[id]) c.sections.push({ id: id, visible: id !== "categories" }); });
    return c;
  };
})();
