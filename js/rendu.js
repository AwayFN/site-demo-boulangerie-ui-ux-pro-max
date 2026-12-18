/* Fabrique le site à partir des réglages du commerce.
   Règle d'or : une information vide ne laisse aucun trou (pas de titre seul, pas d'icône vide, pas de prix vide). */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});
  var R = (SD.rendu = {});

  /* ---------------- Petits outils ---------------- */
  var ECH = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return ECH[c]; }); }
  function vide(s) { return s == null || !String(s).trim(); }
  function ic(nom, cls) { return SD.icone(nom, cls); }
  R.esc = esc;
  R.vide = vide;

  function telLien(t) {
    var d = String(t || "").replace(/[^\d+]/g, "");
    if (/^0\d{9}$/.test(d)) d = "+33" + d.slice(1);
    return "tel:" + d;
  }
  function urlExterne(u) {
    u = String(u || "").trim();
    if (!u) return "";
    if (/^(https?:|mailto:|tel:)/i.test(u)) return u;
    return "https://" + u.replace(/^\/+/, "");
  }
  function itineraire(infos) {
    if (!vide(infos.lienMaps)) return urlExterne(infos.lienMaps);
    if (vide(infos.adresse)) return "";
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(infos.adresse.replace(/\s*\n\s*/g, ", "));
  }
  R.telLien = telLien;
  R.urlExterne = urlExterne;
  R.itineraire = itineraire;

  function lignes(s) { return esc(String(s || "").trim()).replace(/\n/g, "<br>"); }
  function paragraphes(s) {
    return String(s || "").trim().split(/\n\s*\n/).filter(function (p) { return p.trim(); })
      .map(function (p) { return "<p>" + lignes(p) + "</p>"; }).join("");
  }

  /* Découpe un titre en mots (pour les animations). *mot* = mot mis en valeur (italique). */
  function jetons(s) {
    var res = [], em = false, cur = null;
    s = String(s || "");
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (ch === "*") { em = !em; continue; }
      if (/\s/.test(ch)) { cur = null; continue; }
      if (!cur) { cur = []; res.push(cur); }
      var der = cur[cur.length - 1];
      if (der && der.em === em) der.t += ch; else cur.push({ em: em, t: ch });
    }
    // La ponctuation seule (« ? », « ! », « : ») reste collée au mot d'avant.
    var fus = [];
    res.forEach(function (j) {
      var txt = j.map(function (m) { return m.t; }).join("");
      if (fus.length && /^[?!:;»%€]+$/.test(txt)) {
        var prec = fus[fus.length - 1];
        prec.push({ em: false, t: "\u00a0" });
        j.forEach(function (m) { prec.push(m); });
      } else fus.push(j);
    });
    return fus;
  }
  function morceaux(j) {
    return j.map(function (m) { return m.em ? "<em>" + esc(m.t) + "</em>" : esc(m.t); }).join("");
  }
  function titreMots(s) {
    return jetons(s).map(function (j, i) {
      return '<span class="mot"><span class="mot-in" style="--m:' + i + '">' + morceaux(j) + "</span></span>";
    }).join(" ");
  }
  function motsRemplir(s) {
    return jetons(s).map(function (j) { return '<span class="mf">' + morceaux(j) + "</span>"; }).join(" ");
  }
  R.titreTexte = function (s) { return String(s || "").replace(/\*/g, ""); };

  /* ---------------- Couleurs ---------------- */
  function rvb(hex) {
    var h = String(hex || "").replace("#", "").trim();
    if (h.length === 3) h = h.split("").map(function (x) { return x + x; }).join("");
    if (!/^[0-9a-f]{6}$/i.test(h)) return [0, 0, 0];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  function lum(hex) {
    var c = rvb(hex).map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contraste(a, b) {
    var x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  function surAccent(col) {
    var cands = [col.fond, col.texte].sort(function (a, b) { return contraste(b, col.accent) - contraste(a, col.accent); });
    if (contraste(cands[0], col.accent) >= 4.5) return cands[0];
    return contraste("#FFFFFF", col.accent) >= contraste("#000000", col.accent) ? "#FFFFFF" : "#000000";
  }
  SD.couleurs = { lum: lum, contraste: contraste, surAccent: surAccent, valide: function (h) { return /^#[0-9a-f]{6}$/i.test(String(h || "")); } };

  /* ---------------- Polices (Bunny Fonts, respectueux de la vie privée) ---------------- */
  var dernieresPolices = "";
  function chargerPolices(noms) {
    var familles = [];
    noms.forEach(function (n) {
      var p = SD.POLICES[n];
      if (p && familles.indexOf(p.slug) === -1) familles.push(p.slug);
      if (p && p.sc && SD.POLICES[p.sc] && familles.indexOf(SD.POLICES[p.sc].slug) === -1) familles.push(SD.POLICES[p.sc].slug);
    });
    var href = "https://fonts.bunny.net/css?family=" + familles.join("|") + "&display=swap";
    if (href === dernieresPolices) return;
    dernieresPolices = href;
    var l = document.getElementById("polices");
    if (!l) { l = document.createElement("link"); l.id = "polices"; l.rel = "stylesheet"; document.head.appendChild(l); }
    l.href = href;
  }
  function pile(nom) {
    var p = SD.POLICES[nom];
    return '"' + nom + '", ' + (p ? p.pile : "system-ui, sans-serif");
  }

  R.appliquerStyle = function (c) {
    var st = c.style, col = st.couleurs, root = document.documentElement;
    var sa = surAccent(col);
    var clair = lum(col.fond) >= lum(col.texte) ? col.fond : col.texte;
    var sombre = clair === col.fond ? col.texte : col.fond;
    var v = {
      "--fond": col.fond, "--surface": col.surface, "--texte": col.texte, "--accent": col.accent, "--bordure": col.bordure,
      "--sur-accent": sa, "--clair": clair, "--sombre": sombre,
      "--police-titres": pile(st.titres), "--police-textes": pile(st.textes),
      "--police-sc": SD.POLICES[st.titres] && SD.POLICES[st.titres].sc ? pile(SD.POLICES[st.titres].sc) + ", " + pile(st.titres) : pile(st.titres),
      "--taille-titre": String(Math.max(0.7, Math.min(1.4, Number(st.tailleTitre) || 1))),
      "--arrondi": Math.max(0, Math.min(28, Number(st.arrondi) || 0)) + "px"
    };
    Object.keys(v).forEach(function (k) { root.style.setProperty(k, v[k]); });
    root.classList.toggle("theme-sombre", lum(col.fond) < lum(col.texte));
    root.classList.toggle("polices-sc", !!(SD.POLICES[st.titres] && SD.POLICES[st.titres].sc));
    chargerPolices([st.titres, st.textes]);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", col.fond);
    var id = c.identite;
    document.title = vide(id.titreOnglet) ? (id.nom + (vide(id.type) ? "" : " · " + id.type)) : id.titreOnglet;
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", id.slogan || id.accroche || id.nom);
    var lien = document.getElementById("favicon");
    if (lien) {
      var logo = id.logo && id.logo.src ? SD.images.resoudre(id.logo.src) : "";
      if (logo) lien.href = logo;
      else {
        var lettre = esc((String(id.nom || "?").trim().charAt(0) || "?").toUpperCase());
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="' + Math.min(32, (Number(st.arrondi) || 0) * 2) +
          '" fill="' + col.accent + '"/><text x="32" y="45" font-family="Georgia,serif" font-size="38" text-anchor="middle" fill="' + sa + '">' + lettre + "</text></svg>";
        lien.href = "data:image/svg+xml," + encodeURIComponent(svg);
      }
    }
  };

  /* ---------------- Horaires et état Ouvert / Fermé / Congés ---------------- */
  var MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  var JOURS_NOMS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
  function deux(n) { return (n < 10 ? "0" : "") + n; }
  function isoJour(d) { return d.getFullYear() + "-" + deux(d.getMonth() + 1) + "-" + deux(d.getDate()); }
  function dateDe(iso) { var p = String(iso).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function minutes(hhmm) {
    var m = /^(\d{1,2}):(\d{2})/.exec(String(hhmm || ""));
    return m ? (+m[1]) * 60 + (+m[2]) : NaN;
  }
  function heure(hhmm) {
    var t = minutes(hhmm);
    if (isNaN(t)) return "";
    var h = Math.floor(t / 60) % 24, m = t % 60;
    return h + " h" + (m ? " " + deux(m) : "");
  }
  function indexJour(d) { return (d.getDay() + 6) % 7; }
  function plagesValides(j) {
    if (!j || j.ferme) return [];
    return (j.plages || []).filter(function (p) {
      var a = minutes(p[0]), b = minutes(p[1]);
      return !isNaN(a) && !isNaN(b) && b > a;
    }).sort(function (x, y) { return minutes(x[0]) - minutes(y[0]); });
  }
  function enConges(infos, iso) {
    return (infos.conges || []).filter(function (f) {
      if (!f.du) return false;
      var fin = f.au && f.au >= f.du ? f.au : f.du;
      return iso >= f.du && iso <= fin;
    })[0] || null;
  }
  function dateLongue(d) { return d.getDate() + (d.getDate() === 1 ? "er" : "") + " " + MOIS[d.getMonth()]; }
  function prochaineOuverture(infos, depart, apresMinutes) {
    for (var k = 0; k < 60; k++) {
      var d = new Date(depart.getFullYear(), depart.getMonth(), depart.getDate() + k);
      if (enConges(infos, isoJour(d))) continue;
      var pl = plagesValides(infos.horaires[SD.JOURS[indexJour(d)]]);
      for (var i = 0; i < pl.length; i++) {
        if (k > 0 || minutes(pl[i][0]) > apresMinutes) return { date: d, ecart: k, debut: pl[i][0] };
      }
    }
    return null;
  }
  function quand(p, maintenant) {
    var ecart = Math.round((new Date(p.date.getFullYear(), p.date.getMonth(), p.date.getDate()) -
      new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate())) / 86400000);
    if (ecart === 0) return "à " + heure(p.debut);
    if (ecart === 1) return "demain à " + heure(p.debut);
    if (ecart < 7) return JOURS_NOMS[indexJour(p.date)].toLowerCase() + " à " + heure(p.debut);
    return "le " + dateLongue(p.date) + " à " + heure(p.debut);
  }
  function aDesHoraires(infos) {
    return SD.JOURS.some(function (j) { return plagesValides(infos.horaires[j]).length > 0; });
  }
  var H = (SD.horaires = {
    maintenant: function () { return SD.dateForcee ? new Date(SD.dateForcee) : new Date(); },
    statut: function (infos) {
      if (!aDesHoraires(infos)) return null;
      var n = H.maintenant();
      var iso = isoJour(n), m = n.getHours() * 60 + n.getMinutes();
      var conge = enConges(infos, iso);
      if (conge) {
        var fin = dateDe(conge.au && conge.au >= conge.du ? conge.au : conge.du);
        var reouv = prochaineOuverture(infos, new Date(fin.getFullYear(), fin.getMonth(), fin.getDate() + 1), -1);
        return { etat: "conges", titre: "Fermé exceptionnellement", texte: reouv ? "réouverture " + quand(reouv, n).replace(/^à /, "aujourd'hui à ") : "" };
      }
      var pl = plagesValides(infos.horaires[SD.JOURS[indexJour(n)]]);
      for (var i = 0; i < pl.length; i++) {
        if (m >= minutes(pl[i][0]) && m < minutes(pl[i][1])) return { etat: "ouvert", titre: "Ouvert", texte: "jusqu'à " + heure(pl[i][1]) };
      }
      var p = prochaineOuverture(infos, n, m);
      return { etat: "ferme", titre: "Fermé", texte: p ? "ouvre " + quand(p, n) : "" };
    },
    texteJour: function (j) {
      var pl = plagesValides(j);
      if (!pl.length) return "";
      return pl.map(function (p) { return heure(p[0]) + "\u2009–\u2009" + heure(p[1]); }).join(" · ");
    },
    plagesValides: plagesValides,
    aDesHoraires: aDesHoraires,
    isoJour: isoJour,
    dateLongue: dateLongue,
    periode: function (f) {
      var a = dateDe(f.du), b = dateDe(f.au && f.au >= f.du ? f.au : f.du);
      if (isoJour(a) === isoJour(b)) return "Le " + dateLongue(a);
      if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) return "Du " + a.getDate() + (a.getDate() === 1 ? "er" : "") + " au " + dateLongue(b);
      return "Du " + dateLongue(a) + " au " + dateLongue(b);
    }
  });

  /* ---------------- Quelles parties montrer ---------------- */
  function produitsVisibles(c) {
    var cachees = c.categories.filter(function (k) { return k.visible === false; }).map(function (k) { return k.id; });
    return c.produits.filter(function (p) { return p.visible !== false && !vide(p.nom) && cachees.indexOf(p.categorie) === -1; });
  }
  function categoriesVisibles(c) { return c.categories.filter(function (k) { return k.visible !== false && !vide(k.nom); }); }
  function photosGalerie(c) { return (c.photos.galerie || []).filter(function (p) { return p && p.src && SD.images.resoudre(p.src); }); }
  function videoSrc(c) {
    var v = c.photos.video;
    return v && v.src ? SD.images.resoudre(v.src) : "";
  }
  function avisVisibles(c) { return c.avis.liste.filter(function (a) { return a.visible !== false && !vide(a.texte); }); }
  function reseauxVisibles(c) {
    return ["instagram", "facebook", "tiktok"].filter(function (k) { return c.reseaux[k].visible !== false && !vide(c.reseaux[k].url); });
  }
  function liensAction(c) {
    return ["commander", "reserver"].filter(function (k) { return c.reseaux[k].visible !== false && !vide(c.reseaux[k].url); });
  }
  function annoncesVisibles(c) {
    var auj = isoJour(H.maintenant());
    return c.annonces.filter(function (a) { return a.visible !== false && !vide(a.texte) && (!a.jusquau || auj <= a.jusquau); });
  }
  var contenu = {
    accueil: function () { return true; },
    specialites: function (c) { return produitsVisibles(c).some(function (p) { return p.enAvant; }); },
    categories: function (c) { return categoriesVisibles(c).length > 0; },
    produits: function (c) { return produitsVisibles(c).length > 0; },
    histoire: function (c) { return !vide(c.textes.histoireTexte); },
    galerie: function (c) { return photosGalerie(c).length > 0 || (!!videoSrc(c) && c.photos.video.place !== "accueil"); },
    services: function (c) { return c.services.some(function (s) { return s.visible !== false && !vide(s.nom); }); },
    avis: function (c) { return !vide(c.avis.note) || avisVisibles(c).length > 0; },
    infos: function (c) { var i = c.infos; return !vide(i.adresse) || !vide(i.telephone) || !vide(i.email) || aDesHoraires(i); },
    contact: function (c) { return reseauxVisibles(c).length > 0 || liensAction(c).length > 0; }
  };
  R.aContenu = function (c, id) { return contenu[id] ? contenu[id](c) : false; };
  R.sectionsVisibles = function (c) {
    return c.sections.filter(function (s) { return s.visible !== false && R.aContenu(c, s.id); }).map(function (s) { return s.id; });
  };
  R.produitsVisibles = produitsVisibles;

  var LIBELLES = { specialites: "Spécialités", categories: "Nos rayons", produits: "La carte", histoire: "Histoire", galerie: "Galerie", services: "Services", avis: "Avis", infos: "Infos pratiques", contact: "Nous suivre" };
  function libelle(c, id) {
    if (id === "produits" && !vide(c.textes.produitsTitre) && c.textes.produitsTitre.length <= 18) return R.titreTexte(c.textes.produitsTitre);
    if (id === "categories" && !vide(c.textes.categoriesTitre) && c.textes.categoriesTitre.length <= 18) return R.titreTexte(c.textes.categoriesTitre);
    return LIBELLES[id] || id;
  }
  R.libelle = libelle;
  function cibleCarte(vis) { return vis.indexOf("produits") !== -1 ? "produits" : vis.indexOf("specialites") !== -1 ? "specialites" : vis.indexOf("categories") !== -1 ? "categories" : ""; }

  /* ---------------- Morceaux réutilisés ---------------- */
  function num(v, d) { v = Number(v); return isFinite(v) ? v : d; }
  function img(ph, o) {
    o = o || {};
    var src = SD.images.resoudre(ph && ph.src);
    if (!src) return "";
    var x = num(ph.x, 50), y = num(ph.y, 50), z = Math.max(1, num(ph.zoom, 1));
    return '<img src="' + esc(src) + '" alt="' + esc(o.alt || "") + '"' + (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') +
      ' decoding="async" style="object-position:' + x + "% " + y + "%;transform-origin:" + x + "% " + y + "%;--z:" + z + '">';
  }
  R.img = img;
  function marque(c) {
    var id = c.identite;
    if (id.logo && id.logo.src && SD.images.resoudre(id.logo.src)) {
      return '<img class="marque-logo" src="' + esc(SD.images.resoudre(id.logo.src)) + '" alt="' + esc(id.nom) + '">';
    }
    return '<span class="marque-nom">' + esc(id.nom) + "</span>";
  }
  function statutHTML(c, variante) {
    var s = H.statut(c.infos);
    if (!s) return "";
    return '<p class="statut statut--' + s.etat + (variante ? " statut--" + variante : "") + '">' + ic(s.etat === "conges" ? "calendrier" : "horloge") +
      "<span><strong>" + esc(s.titre) + "</strong>" + (s.texte ? '<span class="statut-sep"> · </span>' + esc(s.texte) : "") + "</span></p>";
  }
  R.statutHTML = statutHTML;
  function btnAppeler(c, cls) {
    if (vide(c.infos.telephone)) return "";
    return '<a class="btn btn-accent' + (cls ? " " + cls : "") + '" href="' + telLien(c.infos.telephone) + '">' + ic("telephone") + "<span>" + esc(c.textes.boutonAppeler || "Appeler") + "</span></a>";
  }
  function btnItineraire(c, cls) {
    var u = itineraire(c.infos);
    if (!u) return "";
    return '<a class="btn btn-neutre' + (cls ? " " + cls : "") + '" href="' + esc(u) + '" target="_blank" rel="noopener">' + ic("itineraire") + "<span>" + esc(c.textes.boutonItineraire || "Itinéraire") + "</span></a>";
  }
  function badges(p) {
    var b = (p.badges || []).filter(Boolean);
    if (!b.length) return "";
    return '<ul class="badges" aria-label="Étiquettes">' + b.map(function (x) {
      return '<li class="badge' + (x === "Rupture de stock" ? " badge--epuise" : "") + (x === "Nouveau" || x === "Promotion" ? " badge--fort" : "") + '">' + esc(x) + "</li>";
    }).join("") + "</ul>";
  }
  function epuise(p) { return (p.badges || []).indexOf("Rupture de stock") !== -1; }
  function prixBloc(p) {
    var parts = [];
    if (!vide(p.prix)) parts.push('<span class="prix-actuel">' + esc(p.prix) + "</span>");
    if (!vide(p.prix) && !vide(p.ancienPrix)) parts.push('<s class="prix-ancien"><span class="visuellement-cache">au lieu de </span>' + esc(p.ancienPrix) + "</s>");
    if (!vide(p.format)) parts.push('<span class="prix-format">' + esc(p.format) + "</span>");
    return parts.length ? '<p class="prix">' + parts.join(" ") + "</p>" : "";
  }
  function etoiles(n, petit) {
    n = Math.max(0, Math.min(5, Number(String(n).replace(",", ".")) || 0));
    var e = "";
    for (var i = 0; i < 5; i++) e += ic("etoile");
    return '<span class="etoiles' + (petit ? " etoiles--petit" : "") + '" role="img" aria-label="' + String(n).replace(".", ",") + ' sur 5">' +
      '<span class="etoiles-fond">' + e + '</span><span class="etoiles-plein" style="width:' + (n / 5 * 100) + '%">' + e + "</span></span>";
  }
  function tete(id, n, titre, chapo) {
    if (vide(titre) && vide(chapo)) return '<div class="tete tete--seule"><p class="tete-num" aria-hidden="true">' + n + "</p></div>";
    return '<header class="tete"><p class="tete-num" aria-hidden="true">' + n + "</p>" +
      (vide(titre) ? "" : '<h2 class="tete-titre" id="t-' + id + '" data-reveal="titre">' + titreMots(titre) + "</h2>") +
      (vide(chapo) ? "" : '<p class="tete-chapo" data-reveal="monte" style="--i:2">' + esc(chapo) + "</p>") + "</header>";
  }

  /* ---------------- En-tête, menu, pied, barre du bas ---------------- */
  function entete(c, vis) {
    var liens = vis.filter(function (id) { return id !== "accueil"; }).slice(0, 5).map(function (id) {
      return '<a class="nav-lien" href="#' + id + '">' + esc(libelle(c, id)) + "</a>";
    }).join("");
    return '<header class="entete" id="entete"><div class="conteneur entete-ligne">' +
      '<a class="marque" href="#haut">' + marque(c) + "</a>" +
      (liens ? '<nav class="nav" aria-label="Parties du site">' + liens + "</nav>" : "") +
      (vide(c.infos.telephone) ? "" : btnAppeler(c, "btn-petit entete-appeler")) +
      (vis.length > 1 ? '<button class="entete-menu" type="button" aria-expanded="false" aria-controls="menu">' + ic("menu") + "<span>Menu</span></button>" : "") +
      "</div></header>";
  }
  function menu(c, vis) {
    var ids = vis.filter(function (id) { return id !== "accueil"; });
    if (!ids.length) return "";
    var liens = ids.map(function (id, i) {
      return '<li><a class="menu-lien" href="#' + id + '" style="--i:' + i + '"><span class="menu-num">' + deux(i + 1) + "</span>" + esc(libelle(c, id)) + "</a></li>";
    }).join("");
    return '<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" hidden>' +
      '<div class="conteneur menu-haut"><span class="marque">' + marque(c) + '</span><button class="menu-fermer" type="button">' + ic("fermer") + "<span>Fermer</span></button></div>" +
      '<nav class="conteneur menu-nav" aria-label="Parties du site"><ul class="menu-liste">' + liens + "</ul></nav>" +
      '<div class="conteneur menu-bas">' + statutHTML(c, "menu") + "</div></div>";
  }
  function pied(c) {
    return '<footer class="pied"><div class="conteneur pied-ligne">' +
      '<p class="copyright">© ' + H.maintenant().getFullYear() + " " + esc(c.identite.nom) + "</p>" +
      (c.fictif ? '<p class="pied-fictif">Site de démonstration · commerce fictif</p>' : "") +
      '<a class="pied-haut" href="#haut">Haut de page' + ic("haut") + "</a></div></footer>";
  }
  function barre(c, vis) {
    var b = [];
    if (!vide(c.infos.telephone)) b.push('<a class="barre-btn barre-btn--accent" href="' + telLien(c.infos.telephone) + '">' + ic("telephone") + "<span>" + esc(c.textes.boutonAppeler || "Appeler") + "</span></a>");
    var cible = cibleCarte(vis);
    if (cible) b.push('<a class="barre-btn" href="#' + cible + '">' + ic("liste") + "<span>" + esc(libelle(c, cible === "specialites" ? "produits" : cible)) + "</span></a>");
    var u = itineraire(c.infos);
    if (u) b.push('<a class="barre-btn" href="' + esc(u) + '" target="_blank" rel="noopener">' + ic("itineraire") + "<span>" + esc(c.textes.boutonItineraire || "Itinéraire") + "</span></a>");
    if (!b.length) return "";
    return '<nav class="barre" id="barre" aria-label="Actions rapides">' + b.join("") + "</nav>";
  }

  /* ---------------- Les parties du site ---------------- */
  var S = {};

  S.accueil = function (c, n, vis) {
    var t = c.textes, id = c.identite;
    var ph = c.photos.accueil && c.photos.accueil.src && SD.images.resoudre(c.photos.accueil.src) ? c.photos.accueil : null;
    var vsrc = c.photos.video && c.photos.video.place === "accueil" ? videoSrc(c) : "";
    var mise = c.style.accueil === "affiche" || (!ph && !vsrc) ? "affiche" : "photo";
    var titre = vide(t.accueilTitre) ? id.nom : t.accueilTitre;
    var sur = vide(id.accroche) ? id.type : id.accroche;
    var texte = vide(t.accueilTexte) ? id.slogan : t.accueilTexte;
    var ann = annoncesVisibles(c).slice(0, 2).map(function (a) {
      return '<p class="annonce">' + ic("annonce") + "<span>" + esc(a.texte) + "</span></p>";
    }).join("");
    var actions = [];
    var cible = cibleCarte(vis);
    if (cible) actions.push('<a class="btn btn-neutre" href="#' + cible + '"><span>' + esc(t.boutonCarte || "Voir la carte") + "</span>" + ic("fleche") + "</a>");
    if (!vide(c.infos.telephone)) actions.push(btnAppeler(c));
    var statut = statutHTML(c, "accueil");
    var corps =
      (ann ? '<div class="annonces" data-intro data-reveal="monte" style="--i:0">' + ann + "</div>" : "") +
      (vide(sur) ? "" : '<p class="accueil-sur" data-intro data-reveal="monte" style="--i:1">' + esc(sur) + "</p>") +
      '<h1 class="accueil-titre" id="titre-accueil" data-intro data-reveal="titre">' + titreMots(titre) + "</h1>" +
      (vide(texte) ? "" : '<p class="accueil-texte" data-intro data-reveal="monte" style="--i:4">' + esc(texte) + "</p>") +
      (statut || actions.length ? '<div class="accueil-bas" data-intro data-reveal="monte" style="--i:5">' + statut +
        (actions.length ? '<div class="accueil-actions">' + actions.join("") + "</div>" : "") + "</div>" : "");
    var video = vsrc ? '<video class="accueil-video" src="' + esc(vsrc) + '" muted playsinline preload="metadata"' +
      (ph ? ' poster="' + esc(SD.images.resoudre(ph.src)) + '"' : "") + "></video>" : "";
    if (mise === "photo") {
      return '<section id="accueil" class="accueil accueil--photo" aria-labelledby="titre-accueil">' +
        '<div class="accueil-media" data-intro data-reveal="media"><div class="accueil-media-in">' + (ph ? img(ph, { eager: true }) : "") + video + "</div></div>" +
        '<div class="accueil-voile" aria-hidden="true"></div>' +
        '<div class="conteneur accueil-contenu">' + corps + "</div></section>";
    }
    var visuel = ph || vsrc ? '<div class="accueil-visuel' + (ph && ph.detouree ? " est-detouree" : "") + '" data-intro data-reveal="media"><div class="cadre">' +
      (ph ? img(ph, { eager: true }) : "") + video + "</div></div>" : "";
    return '<section id="accueil" class="accueil accueil--affiche' + (visuel ? "" : " sans-visuel") + '" aria-labelledby="titre-accueil">' +
      '<div class="conteneur accueil-grille"><div class="accueil-contenu">' + corps + "</div>" + visuel + "</div></section>";
  };

  S.specialites = function (c, n) {
    var items = produitsVisibles(c).filter(function (p) { return p.enAvant; });
    var spe = String(c.identite.specialite || "").replace(/\*/g, "").trim();
    var manifeste = spe ? '<p class="manifeste" data-remplir>' + motsRemplir("Notre spécialité, c'est *" + spe + "*" + (/[.!?…]$/.test(spe) ? "" : ".")) + "</p>" : "";
    var cartes = items.map(function (p, i) {
      var ph = p.photo && p.photo.src && SD.images.resoudre(p.photo.src) ? p.photo : null;
      return '<article class="vedette' + (ph ? (ph.detouree ? " est-detouree" : " est-photo") : " sans-photo") + (epuise(p) ? " est-epuise" : "") + '" data-reveal="carte" style="--i:' + i + '">' +
        (ph ? '<div class="vedette-media"><div class="flotte" data-flotte>' + img(ph, { alt: p.nom }) + "</div></div>" : "") +
        '<div class="vedette-corps">' + badges(p) + '<h3 class="vedette-nom">' + esc(p.nom) + "</h3>" +
        (vide(p.texte) ? "" : '<p class="vedette-texte">' + esc(p.texte) + "</p>") + prixBloc(p) + "</div></article>";
    }).join("");
    return '<section id="specialites" class="section section-specialites" aria-labelledby="t-specialites"><div class="conteneur">' +
      manifeste + tete("specialites", n, c.textes.specialitesTitre, c.textes.specialitesTexte) +
      '<div class="rail rail--vedettes n' + Math.min(items.length, 4) + '" data-rail="vedettes" tabindex="0" aria-label="Spécialités, faire glisser pour voir la suite">' + cartes + "</div></div></section>";
  };

  S.categories = function (c, n) {
    var cats = categoriesVisibles(c);
    var tuiles = cats.map(function (k, i) {
      var ph = k.photo && k.photo.src && SD.images.resoudre(k.photo.src) ? k.photo : null;
      return '<a class="rayon' + (ph ? (ph.detouree ? " est-detouree" : "") : " sans-photo") + '" href="#produits" data-aller-cat="' + esc(k.id) + '" data-reveal="carte" style="--i:' + i + '">' +
        (ph ? '<div class="rayon-media">' + img(ph) + "</div>" : "") +
        '<div class="rayon-corps"><h3 class="rayon-nom">' + esc(k.nom) + "</h3>" + (vide(k.texte) ? "" : "<p>" + esc(k.texte) + "</p>") +
        '<span class="rayon-voir">Voir' + ic("fleche") + "</span></div></a>";
    }).join("");
    return '<section id="categories" class="section" aria-labelledby="t-categories"><div class="conteneur">' +
      tete("categories", n, c.textes.categoriesTitre, c.textes.categoriesTexte) + '<div class="rayons n' + Math.min(cats.length, 4) + '">' + tuiles + "</div></div></section>";
  };

  S.produits = function (c, n) {
    var prods = produitsVisibles(c);
    var cats = categoriesVisibles(c).filter(function (k) { return prods.some(function (p) { return p.categorie === k.id; }); });
    var groupes = cats.map(function (k) {
      return { id: k.id, nom: k.nom, texte: k.texte, items: prods.filter(function (p) { return p.categorie === k.id; }) };
    });
    var autres = prods.filter(function (p) { return !cats.some(function (k) { return k.id === p.categorie; }); });
    if (autres.length) groupes.push({ id: "_autres", nom: groupes.length ? "Autres" : "", texte: "", items: autres });
    var onglets = groupes.length > 1 ? '<div class="onglets-zone"><div class="onglets" role="tablist" aria-label="Catégories">' +
      '<button type="button" role="tab" class="onglet" aria-selected="true" data-cat="*">Tout</button>' +
      groupes.map(function (g) { return '<button type="button" role="tab" class="onglet" aria-selected="false" data-cat="' + esc(g.id) + '">' + esc(g.nom) + "</button>"; }).join("") +
      '<span class="onglets-trait" aria-hidden="true"></span></div></div>' : "";
    var corps = groupes.map(function (g) {
      return '<div class="carte-groupe" data-cat="' + esc(g.id) + '">' +
        (g.nom ? '<div class="carte-groupe-tete"><h3 class="carte-cat">' + esc(g.nom) + "</h3>" + (vide(g.texte) ? "" : '<p class="carte-cat-texte">' + esc(g.texte) + "</p>") + "</div>" : "") +
        '<ul class="produits">' + g.items.map(function (p, i) {
          var ph = p.photo && p.photo.src && SD.images.resoudre(p.photo.src) ? p.photo : null;
          var details = [p.format, vide(p.allergenes) ? "" : "Allergènes : " + p.allergenes].filter(function (x) { return !vide(x); });
          return '<li class="produit' + (ph ? (ph.detouree ? " est-detouree" : "") : " sans-photo") + (epuise(p) ? " est-epuise" : "") + '" data-reveal="produit" style="--i:' + (i % 8) + '">' +
            (ph ? '<div class="produit-media">' + img(ph) + "</div>" : "") +
            '<div class="produit-corps"><div class="produit-ligne"><h4 class="produit-nom">' + esc(p.nom) + "</h4>" +
            (vide(p.prix) ? "" : '<span class="produit-points" aria-hidden="true"></span><span class="produit-prix">' +
              (vide(p.ancienPrix) ? "" : '<s class="prix-ancien"><span class="visuellement-cache">au lieu de </span>' + esc(p.ancienPrix) + "</s> ") + esc(p.prix) + "</span>") +
            "</div>" + badges(p) + (vide(p.texte) ? "" : '<p class="produit-texte">' + esc(p.texte) + "</p>") +
            (details.length ? '<p class="produit-details">' + details.map(esc).join(" · ") + "</p>" : "") + "</div></li>";
        }).join("") + "</ul></div>";
    }).join("");
    var liens = liensAction(c);
    var appel = (!vide(c.infos.telephone) || liens.indexOf("commander") !== -1) && !vide(c.textes.carteAppel) ?
      '<div class="mini-appel" data-reveal="monte"><p>' + esc(c.textes.carteAppel) + '</p><div class="mini-appel-actions">' + btnAppeler(c) +
      (liens.indexOf("commander") !== -1 ? '<a class="btn btn-neutre" href="' + esc(urlExterne(c.reseaux.commander.url)) + '" target="_blank" rel="noopener">' + ic("sac") + "<span>" + esc(c.reseaux.commander.texte || "Commander en ligne") + "</span></a>" : "") +
      "</div></div>" : "";
    return '<section id="produits" class="section section--surface section-produits" aria-labelledby="t-produits"><div class="conteneur">' +
      tete("produits", n, c.textes.produitsTitre, c.textes.produitsTexte) + onglets + '<div class="carte' + (groupes.length > 1 ? "" : " carte--simple") + '">' + corps + "</div>" + appel + "</div></section>";
  };

  S.histoire = function (c, n) {
    var photos = [].concat(c.photos.equipe || [], c.photos.interieur || []).filter(function (p) { return p && p.src && SD.images.resoudre(p.src); }).slice(0, 2);
    var medias = photos.map(function (ph, i) {
      return '<figure class="histoire-photo histoire-photo--' + (i + 1) + '" data-reveal="photo" style="--i:' + i + '"><div class="cadre" data-zoom-defile>' + img(ph, { alt: ph.legende || "" }) + "</div>" +
        (vide(ph.legende) ? "" : "<figcaption>" + esc(ph.legende) + "</figcaption>") + "</figure>";
    }).join("");
    return '<section id="histoire" class="section section-histoire' + (photos.length ? " n" + photos.length : " sans-photo") + '" aria-labelledby="t-histoire"><div class="conteneur histoire-grille">' +
      (medias ? '<div class="histoire-medias">' + medias + "</div>" : "") +
      '<div class="histoire-texte">' + tete("histoire", n, c.textes.histoireTitre, "") +
      '<div class="prose" data-reveal="monte">' + paragraphes(c.textes.histoireTexte) + "</div>" +
      (vide(c.textes.histoireSignature) ? "" : '<p class="signature" data-reveal="monte" style="--i:1">' + esc(c.textes.histoireSignature) + "</p>") +
      "</div></div></section>";
  };

  S.galerie = function (c, n) {
    var tuiles = [];
    var vsrc = c.photos.video.place !== "accueil" ? videoSrc(c) : "";
    if (vsrc) tuiles.push({ video: vsrc });
    photosGalerie(c).forEach(function (p) { tuiles.push({ photo: p }); });
    var N = tuiles.length, r2 = N % 2, r3 = N % 3;
    var poster = c.photos.accueil && c.photos.accueil.src ? SD.images.resoudre(c.photos.accueil.src) : "";
    var iPhoto = 0;
    var html = tuiles.map(function (t, i) {
      var l2 = N > 1 && r2 === 1 && i === 0;
      var l3 = N > 2 && ((r3 === 2 && i === 0) || (r3 === 1 && (i === 0 || i === N - 1)));
      var cls = "tuile" + (l2 ? " l2" : "") + (l3 ? " l3" : "");
      if (t.video) {
        return '<div class="' + cls + ' tuile-video" data-reveal="galerie" style="--i:' + i + '"><video src="' + esc(t.video) + '" controls playsinline preload="none"' +
          (poster ? ' poster="' + esc(poster) + '"' : "") + "></video></div>";
      }
      var ph = t.photo, k = iPhoto++;
      return '<button type="button" class="' + cls + (ph.detouree ? " est-detouree" : "") + '" data-visionneuse="' + k + '" data-reveal="galerie" style="--i:' + i + '" aria-label="Agrandir' +
        (vide(ph.legende) ? " la photo " + (k + 1) : " : " + esc(ph.legende)) + '">' + img(ph) + "</button>";
    }).join("");
    return '<section id="galerie" class="section section-galerie" aria-labelledby="t-galerie"><div class="conteneur">' +
      tete("galerie", n, c.textes.galerieTitre, c.textes.galerieTexte) +
      '<div class="galerie n' + Math.min(N, 3) + '">' + html + "</div></div></section>";
  };

  S.services = function (c, n) {
    var items = c.services.filter(function (s) { return s.visible !== false && !vide(s.nom); });
    var liste = items.map(function (s, i) {
      return '<li class="service" data-reveal="monte" style="--i:' + i + '">' + ic(SD.iconeExiste(s.icone) ? s.icone : "etincelle", "service-ic") +
        '<div><h3 class="service-nom">' + esc(s.nom) + "</h3>" + (vide(s.texte) ? "" : "<p>" + esc(s.texte) + "</p>") + "</div></li>";
    }).join("");
    return '<section id="services" class="section section--surface section-services" aria-labelledby="t-services"><div class="conteneur">' +
      tete("services", n, c.textes.servicesTitre, c.textes.servicesTexte) + '<ul class="services n' + Math.min(items.length, 4) + '">' + liste + "</ul></div></section>";
  };

  S.avis = function (c, n) {
    var a = c.avis, liste = avisVisibles(c);
    var note = vide(a.note) ? "" : '<div class="avis-note" data-reveal="monte"><p class="avis-chiffre"><span data-compteur="' + esc(a.note) + '">' + esc(a.note) + '</span><span class="avis-sur">/5</span></p>' +
      etoiles(a.note) + '<p class="avis-nombre">' + (vide(a.nombre) ? "Note Google" : esc(a.nombre) + " avis Google") +
      (vide(a.lien) ? "" : ' · <a href="' + esc(urlExterne(a.lien)) + '" target="_blank" rel="noopener">Lire les avis</a>') + "</p></div>";
    var cartes = liste.map(function (x, i) {
      return '<li class="avis-carte" data-reveal="carte" style="--i:' + i + '">' + etoiles(x.etoiles, true) +
        '<blockquote class="avis-texte"><p>' + esc(x.texte) + "</p></blockquote>" + (vide(x.nom) ? "" : '<p class="avis-auteur">' + esc(x.nom) + "</p>") + "</li>";
    }).join("");
    var tel = !vide(c.infos.telephone), adr = !!itineraire(c.infos);
    var appel = tel || adr ? '<div class="appel" data-reveal="monte"><div class="appel-texte"><h3 class="appel-titre">' + esc(R.titreTexte(c.textes.appelTitre || "Envie d'y goûter ?")) + "</h3>" +
      (vide(c.textes.appelTexte) ? "" : "<p>" + esc(c.textes.appelTexte) + "</p>") + '</div><div class="appel-actions">' + btnAppeler(c) + btnItineraire(c) + "</div></div>" : "";
    return '<section id="avis" class="section section-avis" aria-labelledby="t-avis"><div class="conteneur">' +
      '<div class="avis-tete">' + tete("avis", n, c.textes.avisTitre, c.textes.avisTexte) + note + "</div>" +
      (cartes ? '<ul class="rail rail--avis n' + (liste.length === 4 ? 4 : Math.min(liste.length, 3)) + '" data-rail="avis" tabindex="0" aria-label="Avis clients">' + cartes + "</ul>" : "") + appel + "</div></section>";
  };

  S.infos = function (c, n) {
    var i = c.infos, auj = indexJour(H.maintenant());
    var horaires = "";
    if (aDesHoraires(i)) {
      horaires = '<div class="horaires-bloc"><h3 class="petit-titre">Horaires</h3><ul class="horaires">' + SD.JOURS.map(function (j, k) {
        var pl = plagesValides(i.horaires[j]);
        var t = pl.map(function (p) { return '<span class="plage">' + heure(p[0]) + "\u2009–\u2009" + heure(p[1]) + "</span>"; }).join('<span class="visuellement-cache"> et </span>');
        return '<li class="horaire' + (k === auj ? " est-aujourdhui" : "") + (t ? "" : " est-ferme") + '" data-reveal="ligne" style="--i:' + k + '"' + (k === auj ? ' aria-current="date"' : "") + ">" +
          '<span class="horaire-jour">' + JOURS_NOMS[k] + (k === auj ? '<span class="visuellement-cache"> (aujourd\'hui)</span>' : "") + '</span><span class="horaire-heures">' + (t || "Fermé") + "</span></li>";
      }).join("") + "</ul></div>";
    }
    var aujIso = isoJour(H.maintenant());
    var conges = (i.conges || []).filter(function (f) { return f.du && (f.au && f.au >= f.du ? f.au : f.du) >= aujIso; })
      .sort(function (a, b) { return a.du < b.du ? -1 : 1; }).slice(0, 3);
    var congesHTML = conges.length ? '<div class="conges">' + ic("calendrier") + '<div><h3 class="petit-titre">Fermetures exceptionnelles</h3><ul>' +
      conges.map(function (f) { return "<li><strong>" + esc(H.periode(f)) + "</strong>" + (vide(f.message) ? "" : " · " + esc(f.message)) + "</li>"; }).join("") + "</ul></div></div>" : "";
    var blocs = [];
    if (!vide(i.adresse)) blocs.push('<div class="info">' + ic("epingle", "info-ic") + '<div class="info-corps"><h3 class="petit-titre">Adresse</h3><p class="info-texte">' + lignes(i.adresse) + "</p>" + btnItineraire(c) + "</div></div>");
    if (!vide(i.telephone)) blocs.push('<div class="info">' + ic("telephone", "info-ic") + '<div class="info-corps"><h3 class="petit-titre">Téléphone</h3><p class="info-texte"><a href="' + telLien(i.telephone) + '">' + esc(i.telephone) + "</a></p>" + btnAppeler(c) + "</div></div>");
    if (!vide(i.email)) blocs.push('<div class="info">' + ic("enveloppe", "info-ic") + '<div class="info-corps"><h3 class="petit-titre">E-mail</h3><p class="info-texte"><a href="mailto:' + esc(i.email.trim()) + '">' + esc(i.email.trim()) + "</a></p></div></div>");
    if (!vide(i.retrait)) blocs.push('<div class="info">' + ic("sac", "info-ic") + '<div class="info-corps"><h3 class="petit-titre">Retrait des commandes</h3><p class="info-texte">' + lignes(i.retrait) + "</p></div></div>");
    if (!vide(i.livraison)) blocs.push('<div class="info">' + ic("camion", "info-ic") + '<div class="info-corps"><h3 class="petit-titre">Livraison</h3><p class="info-texte">' + lignes(i.livraison) + "</p></div></div>");
    var dev = c.photos.devanture && c.photos.devanture.src && SD.images.resoudre(c.photos.devanture.src) ? c.photos.devanture : null;
    var statut = statutHTML(c, "infos");
    return '<section id="infos" class="section section-infos" aria-labelledby="t-infos"><div class="conteneur">' +
      tete("infos", n, c.textes.infosTitre, "") +
      '<div class="infos-grille' + (dev ? " avec-photo" : "") + '"><div class="infos-col">' + (statut ? '<div data-reveal="monte">' + statut + "</div>" : "") + horaires + congesHTML + "</div>" +
      '<div class="infos-col">' + (blocs.length ? '<div class="infos-blocs" data-reveal="monte">' + blocs.join("") + "</div>" : "") +
      (dev ? '<figure class="devanture" data-reveal="photo"><div class="cadre">' + img(dev, { alt: dev.legende || "La devanture" }) + "</div>" + (vide(dev.legende) ? "" : "<figcaption>" + esc(dev.legende) + "</figcaption>") + "</figure>" : "") +
      "</div></div></div></section>";
  };

  S.contact = function (c, n) {
    var noms = { instagram: "Instagram", facebook: "Facebook", tiktok: "TikTok" };
    var res = reseauxVisibles(c).map(function (k, i) {
      return '<li data-reveal="monte" style="--i:' + i + '"><a class="reseau" href="' + esc(urlExterne(c.reseaux[k].url)) + '" target="_blank" rel="noopener">' + ic(k, "reseau-ic") +
        "<span>" + noms[k] + "</span>" + ic("fleche", "reseau-fleche") + "</a></li>";
    }).join("");
    var actions = liensAction(c).map(function (k) {
      var r = c.reseaux[k];
      return '<a class="btn btn-neutre" href="' + esc(urlExterne(r.url)) + '" target="_blank" rel="noopener">' + ic(k === "commander" ? "sac" : "calendrier") + "<span>" +
        esc(r.texte || (k === "commander" ? "Commander en ligne" : "Réserver une table")) + "</span></a>";
    }).join("");
    return '<section id="contact" class="section section-contact" aria-labelledby="t-contact"><div class="conteneur contact-grille">' +
      tete("contact", n, c.textes.contactTitre, c.textes.contactTexte) +
      '<div class="contact-liens">' + (res ? '<ul class="reseaux">' + res + "</ul>" : "") + (actions ? '<div class="contact-actions" data-reveal="monte">' + actions + "</div>" : "") + "</div></div></section>";
  };

  /* ---------------- Le site entier ---------------- */
  R.html = function (c) {
    var vis = R.sectionsVisibles(c);
    var n = 0, precedente = "accueil";
    var corps = vis.map(function (id) {
      var numero = id === "accueil" ? "" : deux(++n);
      var h = S[id](c, numero, vis);
      var fond = /section--surface/.test(h.slice(0, 200)) ? "surface" : "fond";
      if (id !== "accueil" && precedente === fond) h = h.replace('class="section', 'class="section avec-trait');
      precedente = id === "accueil" ? "accueil" : fond;
      return h;
    }).join("");
    return '<span id="haut" class="ancre-haut"></span><a class="lien-evitement" href="#contenu">Aller au contenu</a>' +
      entete(c, vis) + menu(c, vis) + '<main id="contenu" tabindex="-1">' + corps + "</main>" + pied(c) + barre(c, vis) +
      '<div class="visionneuse" id="visionneuse" role="dialog" aria-modal="true" aria-label="Photos en grand" hidden>' +
      '<div class="visionneuse-piste"></div><p class="visionneuse-legende" aria-live="polite"></p>' +
      '<button type="button" class="visionneuse-btn visionneuse-fermer" aria-label="Fermer">' + ic("fermer") + "</button>" +
      '<button type="button" class="visionneuse-btn visionneuse-prec" aria-label="Photo précédente">' + ic("gauche") + "</button>" +
      '<button type="button" class="visionneuse-btn visionneuse-suiv" aria-label="Photo suivante">' + ic("droite") + "</button></div>";
  };
  R.photosGalerie = photosGalerie;
})();
