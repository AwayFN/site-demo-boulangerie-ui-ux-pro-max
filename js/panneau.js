/* Panneau de réglages caché : tout se change ici, sans toucher au code. Jamais visible en mode présentation. */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});
  var P = (SD.panneau = {});
  var html = document.documentElement;

  var racine, cote, corps, titreEl, surEl, retourEl, toastEl, scene, sceneZone, ecranBoite, ecran, iframe, mini, modaleEl;
  var vue = "accueil";
  var ouvert = false;
  var uid = 0;
  var bureau = window.matchMedia ? window.matchMedia("(min-width: 960px)") : { matches: true };

  /* ---------------- Outils DOM ---------------- */
  function h(tag, props, enfants) {
    var el = document.createElement(tag);
    if (props) Object.keys(props).forEach(function (k) {
      var v = props[k];
      if (v == null || v === false) return;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.slice(0, 2) === "on" && typeof v === "function") el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, "");
      else el.setAttribute(k, v);
    });
    (enfants || []).forEach(function (e) {
      if (e == null || e === false) return;
      el.appendChild(typeof e === "string" ? document.createTextNode(e) : e);
    });
    return el;
  }
  function ic(nom) { return h("span", { class: "pn-ic", "aria-hidden": "true", html: SD.icone(nom) }); }
  function nid() { uid += 1; return "pn-" + uid; }
  function c() { return SD.app.commerce(); }
  function modifie(o) { SD.app.modifie(o); }
  function aide(t) { return t ? h("p", { class: "pn-aide", text: t }) : null; }
  function bouton(texte, icone, fn, cls, props) {
    var p = props || {};
    p.type = "button";
    p.class = "pn-btn" + (cls ? " " + cls : "");
    p.onclick = fn;
    return h("button", p, [icone ? ic(icone) : null, texte ? h("span", { text: texte }) : null]);
  }
  function bloc(titre, enfants, note) {
    return h("section", { class: "pn-bloc" }, [titre ? h("h3", { class: "pn-bloc-titre", text: titre }) : null, note ? aide(note) : null].concat(enfants));
  }

  /* ---------------- Champs ---------------- */
  function champ(label, controle, texteAide, id) {
    return h("div", { class: "pn-champ" }, [h("label", { class: "pn-label", for: id, text: label }), controle, aide(texteAide)]);
  }
  function texte(label, obj, cle, o) {
    o = o || {};
    var id = nid();
    var el = o.multi ? h("textarea", { id: id, class: "pn-input", rows: String(o.rows || 3) })
      : h("input", { id: id, class: "pn-input", type: o.type || "text", inputmode: o.inputmode || null, autocomplete: "off", spellcheck: o.type === "url" || o.type === "email" || o.type === "tel" ? "false" : null });
    if (o.placeholder) el.placeholder = o.placeholder;
    el.value = obj[cle] == null ? "" : String(obj[cle]);
    el.addEventListener("input", function () {
      obj[cle] = el.value;
      if (o.effet !== null) modifie(o.effet);
      if (o.apres) o.apres(el.value);
    });
    return champ(label, el, o.aide, id);
  }
  function choix(label, obj, cle, options, o) {
    o = o || {};
    var id = nid();
    var el = h("select", { id: id, class: "pn-input pn-select" });
    options.forEach(function (op) {
      var v = typeof op === "string" ? op : op.v, t = typeof op === "string" ? op : op.t;
      var opt = h("option", { value: v, text: t });
      if (String(obj[cle]) === String(v)) opt.selected = true;
      el.appendChild(opt);
    });
    el.addEventListener("change", function () {
      obj[cle] = o.nombre ? Number(el.value) : el.value;
      if (o.effet !== null) modifie(o.effet);
      if (o.apres) o.apres(el.value);
    });
    return champ(label, el, o.aide, id);
  }
  function bascule(label, obj, cle, o) {
    o = o || {};
    var id = nid();
    var inp = h("input", { type: "checkbox", id: id, class: "pn-bascule-input", role: "switch" });
    inp.checked = o.defautFaux ? !!obj[cle] : obj[cle] !== false;
    inp.addEventListener("change", function () {
      obj[cle] = inp.checked;
      if (o.effet !== null) modifie(o.effet);
      if (o.apres) o.apres(inp.checked);
    });
    return h("label", { class: "pn-bascule", for: id }, [
      h("span", { class: "pn-bascule-texte" }, [label, o.aide ? h("small", { text: o.aide }) : null]),
      inp, h("span", { class: "pn-bascule-piste", "aria-hidden": "true" })
    ]);
  }
  function segments(label, obj, cle, options, o) {
    o = o || {};
    var groupe = h("div", { class: "pn-segments", role: "radiogroup", "aria-label": label });
    options.forEach(function (op) {
      var b = h("button", { type: "button", class: "pn-segment", role: "radio", "aria-checked": String(obj[cle]) === String(op.v) ? "true" : "false", text: op.t });
      b.addEventListener("click", function () {
        obj[cle] = op.v;
        groupe.querySelectorAll(".pn-segment").forEach(function (x) { x.setAttribute("aria-checked", x === b ? "true" : "false"); });
        if (o.effet !== null) modifie(o.effet);
        if (o.apres) o.apres(op.v);
      });
      groupe.appendChild(b);
    });
    return h("div", { class: "pn-champ" }, [label ? h("p", { class: "pn-label", text: label }) : null, groupe, aide(o.aide)]);
  }
  function curseur(label, obj, cle, min, max, pas, o) {
    o = o || {};
    var id = nid();
    var sortie = h("output", { class: "pn-valeur", for: id });
    var el = h("input", { type: "range", id: id, min: String(min), max: String(max), step: String(pas), class: "pn-range" });
    el.value = String(obj[cle]);
    function ecrire() { sortie.textContent = o.format ? o.format(Number(el.value)) : el.value; }
    ecrire();
    el.addEventListener("input", function () {
      obj[cle] = Number(el.value);
      ecrire();
      if (o.effet !== null) modifie(o.effet);
      if (o.apres) o.apres(Number(el.value));
    });
    return h("div", { class: "pn-champ" }, [h("div", { class: "pn-label-ligne" }, [h("label", { class: "pn-label", for: id, text: label }), sortie]), el, aide(o.aide)]);
  }
  function couleur(label, obj, cle, o) {
    o = o || {};
    var id = nid();
    var pick = h("input", { type: "color", id: id, class: "pn-couleur" });
    var hex = h("input", { type: "text", class: "pn-input pn-hex", maxlength: "7", spellcheck: "false", "aria-label": label + " (code couleur)" });
    pick.value = obj[cle];
    hex.value = String(obj[cle]).toUpperCase();
    function poser(v) {
      obj[cle] = v.toUpperCase();
      c().style.palette = "perso";
      modifie({ style: true });
      if (o.apres) o.apres();
    }
    pick.addEventListener("input", function () { hex.value = pick.value.toUpperCase(); poser(pick.value); });
    hex.addEventListener("input", function () {
      var v = hex.value.trim();
      if (v && v.charAt(0) !== "#") v = "#" + v;
      if (SD.couleurs.valide(v)) { pick.value = v.toLowerCase(); poser(v); }
    });
    return h("div", { class: "pn-champ pn-champ-couleur" }, [
      h("label", { class: "pn-label", for: id, text: label }), h("div", { class: "pn-couleur-ligne" }, [pick, hex]), aide(o.aide)
    ]);
  }

  /* ---------------- Photos ---------------- */
  function vignette(ph, cls) {
    var src = ph && ph.src ? SD.images.resoudre(ph.src) : "";
    var boite = h("span", { class: "pn-vignette" + (ph && ph.detouree ? " est-detouree" : "") + (cls ? " " + cls : "") });
    if (src) {
      var im = h("img", { src: src, alt: "" });
      im.style.objectPosition = (ph.x || 50) + "% " + (ph.y || 50) + "%";
      boite.appendChild(im);
    } else boite.appendChild(ic("image"));
    return boite;
  }
  function nomPhoto(ph) {
    if (!ph || !ph.src) return "";
    if (ph.legende) return ph.legende;
    var b = SD.BIBLIOTHEQUE.filter(function (x) { return x.src === ph.src; })[0];
    if (b) return b.nom;
    return "Photo importée";
  }
  /* Réglages de cadrage : déplacer et zoomer (curseurs, faciles au doigt). */
  function cadrage(ph, maj) {
    var apercuBoite = h("div", { class: "pn-cadre" + (ph.detouree ? " est-detouree" : "") });
    var im = h("img", { alt: "" });
    apercuBoite.appendChild(im);
    function dessiner() {
      im.src = SD.images.resoudre(ph.src);
      im.style.objectPosition = ph.x + "% " + ph.y + "%";
      im.style.transformOrigin = ph.x + "% " + ph.y + "%";
      im.style.transform = "scale(" + ph.zoom + ")";
      apercuBoite.classList.toggle("est-detouree", !!ph.detouree);
    }
    dessiner();
    function suite() { dessiner(); if (maj) maj(); }
    var details = h("div", { class: "pn-cadrage" }, [
      curseur("Gauche ↔ droite", ph, "x", 0, 100, 1, { format: function (v) { return v + " %"; }, apres: suite }),
      curseur("Haut ↕ bas", ph, "y", 0, 100, 1, { format: function (v) { return v + " %"; }, apres: suite }),
      curseur("Zoom", ph, "zoom", 1, 2.5, 0.05, { format: function (v) { return "× " + v.toFixed(2).replace(".", ","); }, apres: suite }),
      bascule("Produit détouré (sans fond)", ph, "detouree", { defautFaux: true, aide: "Le produit flotte sur un fond uni, sans être coupé.", apres: suite }),
      bouton("Recentrer", "rejouer", function () { ph.x = 50; ph.y = 50; ph.zoom = 1; ouvrirVue(vue, true); modifie(); }, "pn-btn-discret")
    ]);
    return h("div", { class: "pn-cadrage-zone" }, [apercuBoite, details]);
  }
  function champPhoto(label, obj, cle, o) {
    o = o || {};
    if (!obj[cle]) obj[cle] = SD.photo("");
    var ph = obj[cle];
    var boite = h("div", { class: "pn-photo" });
    function dessiner() {
      boite.innerHTML = "";
      var a = !!(ph.src && SD.images.resoudre(ph.src));
      boite.appendChild(h("div", { class: "pn-photo-ligne" }, [
        vignette(ph, "pn-vignette--grande"),
        h("div", { class: "pn-photo-actions" }, [
          h("p", { class: "pn-photo-nom", text: a ? nomPhoto(ph) : "Aucune photo" }),
          bouton(a ? "Changer" : "Choisir une photo", "image", function () {
            choisirPhoto({ max: o.max, logo: o.logo }, function (r) {
              ph.src = r.src; ph.detouree = !!r.detouree; ph.x = 50; ph.y = 50; ph.zoom = 1;
              dessiner(); modifie();
              if (o.apres) o.apres();
            });
          }, "pn-btn-petit"),
          a ? bouton("Retirer", "poubelle", function () { ph.src = ""; dessiner(); modifie(); if (o.apres) o.apres(); }, "pn-btn-petit pn-btn-discret") : null
        ])
      ]));
      if (a && !o.sansCadrage) boite.appendChild(cadrage(ph, o.apres));
    }
    dessiner();
    return h("div", { class: "pn-champ" }, [h("p", { class: "pn-label", text: label }), boite, aide(o.aide)]);
  }

  /* Fenêtre pour choisir une photo : depuis l'appareil, mes photos, ou les photos d'exemple. */
  function choisirPhoto(o, rappel) {
    o = o || {};
    var video = !!o.video;
    var m = modale(video ? "Choisir une vidéo" : "Choisir une photo");
    var input = h("input", { type: "file", accept: video ? "video/*" : "image/*", class: "visuellement-cache", id: nid() });
    var etatTexte = h("p", { class: "pn-aide", role: "status" });
    input.addEventListener("change", function () {
      var f = input.files && input.files[0];
      if (!f) return;
      if (video) {
        if (f.size > 60 * 1024 * 1024) { etatTexte.textContent = "Cette vidéo pèse plus de 60 Mo : elle serait trop lente sur téléphone. Choisis une vidéo plus courte."; return; }
        etatTexte.textContent = "Enregistrement de la vidéo…";
        SD.images.ajouter(f, { video: true, nom: f.name }).then(function (id) {
          fermerModale();
          rappel({ src: "idb:" + id });
          toast(f.size > 20 * 1024 * 1024 ? "Vidéo ajoutée (assez lourde : préfère moins de 20 Mo)." : "Vidéo ajoutée.");
        });
        return;
      }
      etatTexte.textContent = "Préparation de la photo…";
      SD.images.preparer(f, o.logo ? 800 : (o.max || 1800)).then(function (r) {
        return SD.images.ajouter(r.blob, { detouree: r.detouree, nom: f.name }).then(function (id) {
          fermerModale();
          rappel({ src: "idb:" + id, detouree: r.detouree });
          toast(r.detouree ? "Photo ajoutée (fond transparent détecté)." : "Photo ajoutée.");
        });
      }).catch(function (err) { etatTexte.textContent = (err && err.message) || "Cette photo n'a pas pu être lue."; });
    });
    m.appendChild(h("div", { class: "pn-choix-source" }, [
      h("label", { class: "pn-btn pn-btn-fort", for: input.id }, [ic("televerser"), h("span", { text: video ? "Choisir une vidéo sur l'appareil" : "Prendre ou choisir une photo" })]),
      input, etatTexte,
      aide(video ? "La vidéo reste dans ce navigateur. Sans son, elle ne bloque jamais le site." : "La photo est réduite pour rester légère sur téléphone. Elle reste dans ce navigateur.")
    ]));
    var miennes = h("div", { class: "pn-grille-photos" }, [h("p", { class: "pn-aide", text: "Chargement…" })]);
    m.appendChild(h("h4", { class: "pn-sous-titre", text: video ? "Mes vidéos" : "Mes photos" }));
    m.appendChild(miennes);
    SD.images.liste().then(function (liste) {
      liste = liste.filter(function (x) { return !!x.video === video; });
      miennes.innerHTML = "";
      if (!liste.length) { miennes.appendChild(h("p", { class: "pn-aide", text: video ? "Aucune vidéo importée pour l'instant." : "Aucune photo importée pour l'instant." })); return; }
      liste.forEach(function (x) {
        var src = SD.images.resoudre("idb:" + x.id);
        var tuile = h("div", { class: "pn-tuile-photo" + (x.detouree ? " est-detouree" : "") }, [
          h("button", { type: "button", class: "pn-tuile-choisir", "aria-label": "Choisir " + (x.nom || "cette photo"), onclick: function () { fermerModale(); rappel({ src: "idb:" + x.id, detouree: x.detouree }); } },
            [video ? h("video", { src: src, muted: true, preload: "metadata" }) : h("img", { src: src, alt: "" })]),
          h("button", { type: "button", class: "pn-tuile-suppr", "aria-label": "Supprimer de mes photos", onclick: function () {
            confirmer("Supprimer cette " + (video ? "vidéo" : "photo") + " de tes " + (video ? "vidéos" : "photos") + " ?", "Elle disparaîtra aussi des commerces qui l'utilisent.", "Supprimer").then(function (ok) {
              if (!ok) return;
              SD.images.supprimer(x.id).then(function () { tuile.remove(); modifie(); });
            });
          } }, [ic("poubelle")])
        ]);
        miennes.appendChild(tuile);
      });
    });
    if (!video) {
      m.appendChild(h("h4", { class: "pn-sous-titre", text: "Photos d'exemple" }));
      var ex = h("div", { class: "pn-grille-photos" });
      SD.BIBLIOTHEQUE.forEach(function (b) {
        ex.appendChild(h("div", { class: "pn-tuile-photo" + (b.detouree ? " est-detouree" : "") }, [
          h("button", { type: "button", class: "pn-tuile-choisir", "aria-label": "Choisir : " + b.nom, title: b.nom, onclick: function () { fermerModale(); rappel({ src: b.src, detouree: !!b.detouree }); } },
            [h("img", { src: b.src, alt: "", loading: "lazy" })])
        ]));
      });
      m.appendChild(ex);
    }
  }

  /* ---------------- Listes (produits, avis, catégories…) ---------------- */
  function listeEditable(o) {
    var boite = h("div", { class: "pn-liste" });
    var ouverts = {};
    function items() { return o.items(); }
    function dessiner() {
      boite.innerHTML = "";
      var arr = items();
      if (!arr.length && o.vide) boite.appendChild(h("p", { class: "pn-vide", text: o.vide }));
      arr.forEach(function (it, i) { boite.appendChild(item(it, i, arr)); });
      if (o.nouveau) {
        boite.appendChild(bouton(o.ajouter || "Ajouter", "plus", function () {
          Promise.resolve(o.nouveau()).then(function (n) {
            if (!n) return;
            if (!n.id) n.id = SD.nouvelId("x");
            ouverts[n.id] = true;
            dessiner();
            modifie();
            var champ1 = boite.querySelector('[data-item="' + n.id + '"] .pn-item-corps input, [data-item="' + n.id + '"] .pn-item-corps textarea');
            if (champ1) champ1.focus();
          });
        }, "pn-ajouter"));
      }
    }
    function deplacer(it, d) {
      if (o.deplacer) { o.deplacer(it, d); }
      else {
        var arr = items(), i = arr.indexOf(it), j = i + d;
        if (j < 0 || j >= arr.length) return;
        arr.splice(i, 1); arr.splice(j, 0, it);
      }
      dessiner(); modifie();
      var b = boite.querySelector('[data-item="' + it.id + '"] .pn-item-' + (d < 0 ? "haut" : "bas"));
      if (b && !b.disabled) b.focus();
    }
    function item(it, i, arr) {
      if (!it.id) it.id = SD.nouvelId("x");
      var est = !!ouverts[it.id];
      var corpsId = nid();
      var nom = h("span", { class: "pn-item-nom", text: o.titre(it) || "Sans nom" });
      var sous = o.sousTitre ? h("small", { class: "pn-item-sous", text: o.sousTitre(it) || "" }) : null;
      var vig = o.vignette ? o.vignette(it) : null;
      var ouvrirBtn = h("button", { type: "button", class: "pn-item-ouvrir", "aria-expanded": est ? "true" : "false", "aria-controls": corpsId },
        [vig, h("span", { class: "pn-item-textes" }, [nom, sous]), ic("bas")]);
      var actions = h("div", { class: "pn-item-actions" });
      if (o.cleVisible) {
        var cache = it[o.cleVisible] === false;
        actions.appendChild(h("button", { type: "button", class: "pn-mini-btn", "aria-pressed": cache ? "true" : "false", "aria-label": cache ? "Montrer sur le site" : "Cacher du site", title: cache ? "Caché : toucher pour montrer" : "Visible : toucher pour cacher",
          onclick: function () { it[o.cleVisible] = it[o.cleVisible] === false; dessiner(); modifie(); } }, [ic(cache ? "oeilBarre" : "oeil")]));
      }
      if (!o.sansOrdre) {
        actions.appendChild(h("button", { type: "button", class: "pn-mini-btn pn-item-haut", "aria-label": "Monter", title: "Monter", disabled: i === 0 ? true : null, onclick: function () { deplacer(it, -1); } }, [ic("haut")]));
        actions.appendChild(h("button", { type: "button", class: "pn-mini-btn pn-item-bas", "aria-label": "Descendre", title: "Descendre", disabled: i === arr.length - 1 ? true : null, onclick: function () { deplacer(it, 1); } }, [ic("bas")]));
      }
      var corpsEl = h("div", { class: "pn-item-corps", id: corpsId, hidden: est ? null : true });
      function majTitre() {
        nom.textContent = o.titre(it) || "Sans nom";
        if (sous) sous.textContent = o.sousTitre(it) || "";
        if (o.vignette && vig) { var nv = o.vignette(it); vig.replaceWith(nv); vig = nv; }
      }
      function remplir() {
        corpsEl.innerHTML = "";
        o.corps(it, majTitre).forEach(function (n) { if (n) corpsEl.appendChild(n); });
        var pied = h("div", { class: "pn-item-pied" });
        if (o.dupliquer) pied.appendChild(bouton("Dupliquer", "copier", function () {
          var copie = SD.cloner(it);
          copie.id = SD.nouvelId("x");
          if (o.apresCopie) o.apresCopie(copie);
          var a = items(); var pos = o.positionCopie ? o.positionCopie(it) : a.indexOf(it) + 1;
          (o.tableau ? o.tableau() : a).splice(pos, 0, copie);
          ouverts[copie.id] = true;
          dessiner(); modifie();
          toast("Copie ajoutée juste en dessous.");
        }, "pn-btn-petit pn-btn-discret"));
        pied.appendChild(bouton("Supprimer", "poubelle", function () {
          var lib = o.titre(it) || "cet élément";
          confirmer("Supprimer « " + lib + " » ?", o.texteSuppression ? o.texteSuppression(it) : "", "Supprimer").then(function (ok) {
            if (!ok) return;
            var tab = o.tableau ? o.tableau() : items();
            var pos = tab.indexOf(it);
            tab.splice(pos, 1);
            if (o.apresSuppression) o.apresSuppression(it);
            dessiner(); modifie();
            toast("« " + lib + " » supprimé.", { action: "Annuler", fn: function () { tab.splice(pos, 0, it); dessiner(); modifie(); } });
          });
        }, "pn-btn-petit pn-btn-danger"));
        corpsEl.appendChild(pied);
      }
      if (est) remplir();
      ouvrirBtn.addEventListener("click", function () {
        ouverts[it.id] = !ouverts[it.id];
        ouvrirBtn.setAttribute("aria-expanded", ouverts[it.id] ? "true" : "false");
        if (ouverts[it.id]) { remplir(); corpsEl.hidden = false; } else corpsEl.hidden = true;
      });
      return h("div", { class: "pn-item" + (o.cleVisible && it[o.cleVisible] === false ? " est-cache" : ""), "data-item": it.id }, [
        h("div", { class: "pn-item-tete" }, [ouvrirBtn, actions]), corpsEl
      ]);
    }
    dessiner();
    boite.redessiner = dessiner;
    return boite;
  }

  /* ---------------- Fenêtres : choix, confirmation, question ---------------- */
  var modaleRetour = null;
  function modale(titre) {
    modaleRetour = document.activeElement;
    modaleEl.innerHTML = "";
    var boite = h("div", { class: "pn-modale-boite", role: "document" });
    var contenu = h("div", { class: "pn-modale-contenu" });
    boite.appendChild(h("div", { class: "pn-modale-tete" }, [
      h("h3", { class: "pn-modale-titre", id: "pn-modale-titre", text: titre }),
      h("button", { type: "button", class: "pn-mini-btn", "aria-label": "Fermer", onclick: fermerModale }, [ic("fermer")])
    ]));
    boite.appendChild(contenu);
    modaleEl.appendChild(boite);
    modaleEl.hidden = false;
    requestAnimationFrame(function () { var f = boite.querySelector("button, input, select, textarea, label.pn-btn"); if (f) f.focus(); });
    return contenu;
  }
  function fermerModale() {
    if (modaleEl.hidden) return;
    modaleEl.hidden = true;
    modaleEl.innerHTML = "";
    if (modaleEl._rappel) { var r = modaleEl._rappel; modaleEl._rappel = null; r(); }
    if (modaleRetour && modaleRetour.focus && document.contains(modaleRetour)) modaleRetour.focus();
  }
  function confirmer(question, detail, ok) {
    return new Promise(function (resoudre) {
      var fini = false;
      var m = modale(question);
      modaleEl._rappel = function () { if (!fini) { fini = true; resoudre(false); } };
      if (detail) m.appendChild(h("p", { class: "pn-texte", text: detail }));
      m.appendChild(h("div", { class: "pn-modale-actions" }, [
        bouton("Annuler", null, function () { fermerModale(); }, "pn-btn-discret"),
        bouton(ok || "Confirmer", null, function () { fini = true; resoudre(true); fermerModale(); }, ok === "Supprimer" ? "pn-btn-danger-plein" : "pn-btn-fort")
      ]));
    });
  }
  function demander(question, label, valeur, ok) {
    return new Promise(function (resoudre) {
      var fini = false;
      var m = modale(question);
      modaleEl._rappel = function () { if (!fini) { fini = true; resoudre(null); } };
      var id = nid();
      var inp = h("input", { id: id, class: "pn-input", type: "text", autocomplete: "off" });
      inp.value = valeur || "";
      function valider() {
        var v = inp.value.trim();
        if (!v) { inp.focus(); return; }
        fini = true; resoudre(v); fermerModale();
      }
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); valider(); } });
      m.appendChild(champ(label, inp, null, id));
      m.appendChild(h("div", { class: "pn-modale-actions" }, [bouton("Annuler", null, function () { fermerModale(); }, "pn-btn-discret"), bouton(ok || "Valider", null, valider, "pn-btn-fort")]));
      setTimeout(function () { inp.focus(); inp.select(); }, 30);
    });
  }

  /* ---------------- Petit message en bas du panneau ---------------- */
  var tToast = null;
  function toast(t, o) {
    o = o || {};
    toastEl.innerHTML = "";
    toastEl.appendChild(h("span", { text: t }));
    if (o.action) toastEl.appendChild(h("button", { type: "button", class: "pn-toast-action", text: o.action, onclick: function () { toastEl.hidden = true; o.fn(); } }));
    toastEl.hidden = false;
    clearTimeout(tToast);
    tToast = setTimeout(function () { toastEl.hidden = true; }, o.action ? 7000 : 3200);
  }
  P.toast = function (t) { if (toastEl) toast(t); };
  P.alerteStockage = function (raison) {
    if (!toastEl) return;
    toast(raison === "plein" ? "Mémoire du navigateur pleine : retire des photos ou une vidéo, puis réessaie." : "Ce navigateur n'enregistre pas (navigation privée ?) : tes réglages seront perdus en fermant.");
  };

  /* ================= Les rubriques ================= */
  var RUB = [
    { id: "commerces", nom: "Commerces enregistrés", icone: "boutique", note: "Changer, créer, dupliquer, exporter" },
    { id: "identite", nom: "Identité", icone: "etiquette", note: "Nom, type, slogan, logo", section: "accueil" },
    { id: "style", nom: "Couleurs et polices", icone: "palette", note: "Palette, thème, polices, arrondis", section: "accueil" },
    { id: "animations", nom: "Animations", icone: "etincelle", note: "4 packs, intensité, vitesse", section: "accueil" },
    { id: "photos", nom: "Photos et vidéo", icone: "image", note: "Accueil, devanture, galerie", section: "galerie" },
    { id: "textes", nom: "Textes", icone: "texte", note: "Titres et phrases de chaque partie", section: "accueil" },
    { id: "annonces", nom: "Annonces", icone: "annonce", note: "« Nouveau : notre brioche maison »", section: "accueil" },
    { id: "categories", nom: "Catégories", icone: "couches", note: "Pains, viennoiseries, gâteaux…", section: "produits" },
    { id: "produits", nom: "Produits", icone: "liste", note: "Prix, photos, badges", section: "produits" },
    { id: "services", nom: "Services", icone: "gateau", note: "Commandes, livraison, salon de thé", section: "services" },
    { id: "avis", nom: "Avis clients", icone: "etoile", note: "Note Google et avis", section: "avis" },
    { id: "infos", nom: "Infos pratiques", icone: "horloge", note: "Adresse, téléphone, horaires, congés", section: "infos" },
    { id: "reseaux", nom: "Réseaux et liens", icone: "lien", note: "Instagram, commande, réservation", section: "contact" },
    { id: "sections", nom: "Parties du site", icone: "couches", note: "Montrer, cacher, changer l'ordre" },
    { id: "apercu", nom: "Aperçu et présentation", icone: "presentation", note: "Téléphone, tablette, mode présentation" }
  ];
  var R = {};

  /* ----- Accueil du panneau ----- */
  function vueAccueil() {
    var etat = SD.app.etat();
    var sel = h("select", { class: "pn-input pn-select", id: nid(), "aria-label": "Commerce affiché" });
    etat.commerces.forEach(function (x) {
      var o = h("option", { value: x.id, text: (x.identite.nom || "Sans nom") + (x.identite.type ? " · " + x.identite.type : "") });
      if (x.id === etat.actif) o.selected = true;
      sel.appendChild(o);
    });
    sel.addEventListener("change", function () { SD.app.choisir(sel.value).then(function () { ouvrirVue("accueil", true); toast("Commerce affiché : " + c().identite.nom); }); });
    var tuiles = h("div", { class: "pn-tuiles" }, RUB.map(function (r) {
      return h("button", { type: "button", class: "pn-tuile", onclick: function () { ouvrirVue(r.id); } }, [
        ic(r.icone), h("span", { class: "pn-tuile-nom", text: r.nom }), h("span", { class: "pn-tuile-note", text: r.note })
      ]);
    }));
    return [
      h("div", { class: "pn-commerce-actif" }, [
        h("label", { class: "pn-label", for: sel.id, text: "Commerce affiché" }), sel,
        h("div", { class: "pn-ligne-btns" }, [
          bouton("Nouveau commerce", "plus", nouveauCommerce, "pn-btn-petit"),
          bouton("Gérer", "boutique", function () { ouvrirVue("commerces"); }, "pn-btn-petit pn-btn-discret")
        ])
      ]),
      tuiles,
      h("div", { class: "pn-presentation" }, [
        bouton("Lancer le mode présentation", "lecture", lancerPresentation, "pn-btn-fort pn-btn-large"),
        aide("Le panneau et la mention « commerce fictif » disparaissent. Pour revenir ici : touche 5 fois de suite « © » tout en bas du site, ou tape le mot panneau au clavier.")
      ]),
      aide("Tout s'enregistre tout seul dans ce navigateur. Pour l'emporter sur un autre appareil : Commerces enregistrés › Exporter.")
    ];
  }
  function lancerPresentation() {
    var p = SD.stockage.prefs();
    SD.app.presentation(true, { pleinEcran: p.pleinEcran !== false });
  }
  function nouveauCommerce() {
    demander("Nouveau commerce", "Nom du commerce", "", "Créer").then(function (nom) {
      if (!nom) return;
      var n = SD.normaliser(SD.commerceVide(nom));
      n.identite.type = c().identite.type || "Boulangerie";
      SD.app.ajouter(n).then(function () { ouvrirVue("identite", true); toast("« " + nom + " » créé. Remplis ce que tu connais : le reste se cache tout seul."); });
    });
  }

  /* ----- Commerces ----- */
  R.commerces = function () {
    var etat = SD.app.etat();
    var liste = h("div", { class: "pn-commerces" });
    function dessiner() {
      liste.innerHTML = "";
      etat.commerces.forEach(function (x) {
        var actif = x.id === etat.actif;
        liste.appendChild(h("div", { class: "pn-commerce" + (actif ? " est-actif" : "") }, [
          h("button", { type: "button", class: "pn-commerce-choisir", "aria-pressed": actif ? "true" : "false", onclick: function () {
            if (actif) return;
            SD.app.choisir(x.id).then(function () { dessiner(); majTete(); toast("Commerce affiché : " + x.identite.nom); });
          } }, [
            h("span", { class: "pn-pastilles", "aria-hidden": "true" }, ["fond", "surface", "accent"].map(function (k) { return h("span", { style: "background:" + x.style.couleurs[k] }); })),
            h("span", { class: "pn-commerce-txt" }, [h("strong", { text: x.identite.nom || "Sans nom" }), h("small", { text: (x.identite.type || "") + (actif ? " · affiché en ce moment" : "") })])
          ]),
          h("div", { class: "pn-commerce-actions" }, [
            h("button", { type: "button", class: "pn-mini-btn", title: "Renommer", "aria-label": "Renommer " + x.identite.nom, onclick: function () {
              demander("Renommer", "Nom du commerce", x.identite.nom, "Renommer").then(function (v) { if (!v) return; x.identite.nom = v; dessiner(); if (actif) modifie(); else SD.app.sauver(); });
            } }, [ic("texte")]),
            h("button", { type: "button", class: "pn-mini-btn", title: "Dupliquer", "aria-label": "Dupliquer " + x.identite.nom, onclick: function () {
              var copie = SD.normaliser(SD.cloner(x));
              copie.id = SD.nouvelId("c");
              copie.identite.nom = x.identite.nom + " (copie)";
              SD.app.ajouter(copie, etat.commerces.indexOf(x) + 1).then(function () { dessiner(); majTete(); toast("Copie créée et affichée."); });
            } }, [ic("copier")]),
            h("button", { type: "button", class: "pn-mini-btn", title: "Exporter", "aria-label": "Exporter " + x.identite.nom, onclick: function () { exporter([x], x.identite.nom); } }, [ic("telecharger")]),
            h("button", { type: "button", class: "pn-mini-btn pn-mini-danger", title: "Supprimer", "aria-label": "Supprimer " + x.identite.nom, onclick: function () {
              if (etat.commerces.length < 2) { toast("Il faut garder au moins un commerce."); return; }
              confirmer("Supprimer « " + x.identite.nom + " » ?", "Tu pourras annuler juste après.", "Supprimer").then(function (ok) {
                if (!ok) return;
                var r = SD.app.retirer(x.id);
                dessiner(); majTete();
                if (r) toast("« " + x.identite.nom + " » supprimé.", { action: "Annuler", fn: function () { SD.app.ajouter(r.commerce, r.position).then(function () { dessiner(); majTete(); }); } });
              });
            } }, [ic("poubelle")])
          ])
        ]));
      });
    }
    dessiner();
    var fichier = h("input", { type: "file", accept: ".json,application/json", class: "visuellement-cache", id: nid() });
    fichier.addEventListener("change", function () {
      var f = fichier.files && fichier.files[0];
      if (!f) return;
      var lecteur = new FileReader();
      lecteur.onload = function () {
        SD.images.importer(String(lecteur.result)).then(function (liste2) {
          liste2.forEach(function (n) {
            n.id = SD.nouvelId("c");
            if (etat.commerces.some(function (x) { return x.identite.nom === n.identite.nom; })) n.identite.nom += " (importé)";
            etat.commerces.push(n);
          });
          SD.app.choisir(liste2[0].id).then(function () { dessiner(); majTete(); toast(liste2.length > 1 ? liste2.length + " commerces importés." : "« " + liste2[0].identite.nom + " » importé et affiché."); });
        }).catch(function (err) { toast((err && err.message) || "Import impossible."); });
        fichier.value = "";
      };
      lecteur.readAsText(f);
    });
    return [
      bloc("Tes commerces", [liste], "Touche un commerce pour l'afficher. Chaque commerce garde ses propres réglages."),
      bloc("Ajouter", [h("div", { class: "pn-ligne-btns" }, [
        bouton("Nouveau commerce (vide)", "plus", nouveauCommerce),
        bouton("Dupliquer celui affiché", "copier", function () {
          var x = c();
          var copie = SD.normaliser(SD.cloner(x));
          copie.id = SD.nouvelId("c");
          copie.identite.nom = x.identite.nom + " (copie)";
          SD.app.ajouter(copie, etat.commerces.indexOf(x) + 1).then(function () { dessiner(); majTete(); toast("Copie créée et affichée."); });
        })
      ])], "Astuce : duplique un exemple proche du commerce visité, puis change le nom, les photos et les infos."),
      bloc("Sauvegarder ou emporter", [
        h("div", { class: "pn-ligne-btns" }, [
          bouton("Exporter celui affiché", "telecharger", function () { exporter([c()], c().identite.nom); }),
          bouton("Exporter tous", "telecharger", function () { exporter(etat.commerces, "tous-les-commerces"); }),
          h("label", { class: "pn-btn", for: fichier.id }, [ic("televerser"), h("span", { text: "Importer un fichier" })]), fichier
        ])
      ], "L'export crée un fichier .json avec les textes et les photos. Importe-le sur un autre ordinateur ou téléphone."),
      bloc("Recommencer", [bouton("Remettre les 3 exemples de départ", "rejouer", function () {
        confirmer("Remettre les exemples de départ ?", "Les 3 exemples reviennent comme au premier jour. Tes propres commerces sont gardés.", "Remettre").then(function (ok) {
          if (!ok) return;
          var ex = SD.exemples().map(SD.normaliser);
          ex.forEach(function (e) {
            var i = etat.commerces.findIndex(function (x) { return x.id === e.id; });
            if (i === -1) etat.commerces.push(e); else etat.commerces[i] = e;
          });
          var actifExiste = etat.commerces.some(function (x) { return x.id === etat.actif; });
          SD.app.choisir(actifExiste ? etat.actif : ex[0].id).then(function () { dessiner(); majTete(); toast("Exemples remis à neuf."); });
        });
      }, "pn-btn-discret")])
    ];
  };
  function exporter(liste, nom) {
    toast("Préparation du fichier…");
    SD.images.exporter(liste).then(function (json) {
      var slug = String(nom || "commerce").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "commerce";
      SD.telecharger("site-demo-" + slug + ".json", json);
      toast("Fichier enregistré dans tes téléchargements.");
    });
  }

  /* ----- Identité ----- */
  R.identite = function () {
    var x = c(), id = x.identite;
    return [
      bloc("Le commerce", [
        choix("Type de commerce", id, "type", SD.TYPES),
        texte("Nom", id, "nom", { apres: majTete }),
        texte("Slogan", id, "slogan", { placeholder: "Ex. : Pains au levain et douceurs du matin", aide: "Affiché sous le grand titre si le texte d'accueil est vide." }),
        texte("Phrase d'accroche (au-dessus du titre)", id, "accroche", { placeholder: "Ex. : Boulangerie artisanale à Tours" }),
        texte("Spécialité", id, "specialite", { placeholder: "le pain au levain cuit au feu de bois", aide: "Complète la phrase « Notre spécialité, c'est … ». Elle se remplit mot à mot au défilement. Vide = phrase cachée." })
      ]),
      bloc("Logo", [champPhoto("Logo (facultatif)", id, "logo", { logo: true, sansCadrage: true, aide: "Sans logo, le nom s'affiche dans une belle police. Un logo sur fond transparent (PNG) rend mieux." })]),
      bloc("Onglet du navigateur", [texte("Titre de l'onglet", id, "titreOnglet", { placeholder: id.nom + " · " + id.type })]),
      bloc("Démonstration", [bascule("Commerce fictif (exemple)", x, "fictif", { aide: "Affiche « Site de démonstration · commerce fictif » en bas du site. Toujours caché en mode présentation." })])
    ];
  };

  /* ----- Couleurs et polices ----- */
  function melange(a, b, t) {
    var x = hex(a), y = hex(b);
    return "#" + [0, 1, 2].map(function (i) { var v = Math.round(x[i] + (y[i] - x[i]) * t); return (v < 16 ? "0" : "") + v.toString(16); }).join("").toUpperCase();
  }
  function hex(s) { s = String(s).replace("#", ""); return [parseInt(s.slice(0, 2), 16), parseInt(s.slice(2, 4), 16), parseInt(s.slice(4, 6), 16)]; }
  R.style = function () {
    var x = c(), st = x.style, col = st.couleurs;
    var avert = h("div", { class: "pn-avertissements", role: "status" });
    function verifier() {
      avert.innerHTML = "";
      var k = SD.couleurs.contraste;
      var msgs = [];
      if (k(col.texte, col.fond) < 4.5) msgs.push("Le texte est peu lisible sur le fond (contraste " + k(col.texte, col.fond).toFixed(1).replace(".", ",") + " : il faut au moins 4,5).");
      if (k(col.texte, col.surface) < 4.5) msgs.push("Le texte est peu lisible sur les cartes.");
      if (k(col.accent, col.fond) < 3) msgs.push("La couleur d'accent se voit mal sur le fond.");
      var sa = SD.couleurs.surAccent(col);
      avert.appendChild(h("p", { class: "pn-aide" }, [
        "Texte sur l'accent (calculé tout seul) : ",
        h("span", { class: "pn-echantillon", style: "background:" + col.accent + ";color:" + sa, text: "Appeler" })
      ]));
      msgs.forEach(function (m) { avert.appendChild(h("p", { class: "pn-alerte" }, [ic("attention"), h("span", { text: m })])); });
    }
    verifier();
    var palettes = h("div", { class: "pn-palettes", role: "radiogroup", "aria-label": "Palettes" }, SD.PALETTES.map(function (p) {
      return h("button", { type: "button", class: "pn-palette", role: "radio", "aria-checked": st.palette === p.id ? "true" : "false", onclick: function () {
        st.palette = p.id;
        st.couleurs = SD.copieCouleurs(p.id);
        modifie({ style: true });
        ouvrirVue("style", true);
      } }, [
        h("span", { class: "pn-palette-couleurs", "aria-hidden": "true" }, ["fond", "surface", "texte", "accent"].map(function (k) { return h("span", { style: "background:" + p[k] }); })),
        h("span", { class: "pn-palette-nom", text: p.nom }), p.note ? h("small", { text: p.note }) : null
      ]);
    }));
    var sombre = SD.couleurs.lum(col.fond) < SD.couleurs.lum(col.texte);
    var theme = { sombre: sombre };
    var paire = SD.PAIRES.filter(function (p) { return p.titres === st.titres && p.textes === st.textes; })[0];
    var pairesOpts = SD.PAIRES.map(function (p) { return { v: p.nom, t: p.nom + " · " + p.titres + " + " + p.textes + (p.note ? " (" + p.note + ")" : "") }; });
    if (!paire) pairesOpts.unshift({ v: "", t: "Personnalisée · " + st.titres + " + " + st.textes });
    var paireEtat = { p: paire ? paire.nom : "" };
    var polices = Object.keys(SD.POLICES).filter(function (n) { return !SD.POLICES[n].cachee; });
    return [
      bloc("Palettes toutes prêtes", [palettes], "6 couleurs maximum, accent rare : c'est ce qui fait « pro »."),
      bloc("Thème", [bascule("Thème sombre", theme, "sombre", { effet: { style: true }, apres: function (on) {
        var pal = SD.PALETTES.filter(function (p) { return p.id === st.palette; })[0];
        if (pal && pal.sombre !== on && pal.paire) {
          st.palette = pal.paire; st.couleurs = SD.copieCouleurs(pal.paire);
        } else if (!pal) {
          var f = col.fond; col.fond = col.texte; col.texte = f;
          col.surface = melange(col.fond, col.texte, 0.08);
          col.bordure = melange(col.fond, col.texte, 0.16);
          if (SD.couleurs.contraste(col.accent, col.fond) < 3) col.accent = melange(col.accent, col.texte, 0.45);
        }
        modifie({ style: true });
        ouvrirVue("style", true);
      } })]),
      bloc("Couleurs une par une", [
        couleur("Fond de la page", col, "fond", { apres: verifier }),
        couleur("Fond des cartes et bandeaux", col, "surface", { apres: verifier, aide: "Cartes produits, avis, partie « La carte »." }),
        couleur("Texte", col, "texte", { apres: verifier }),
        couleur("Accent", col, "accent", { apres: verifier, aide: "Bouton Appeler, étoiles, petits détails. À garder rare." }),
        couleur("Bordures et traits fins", col, "bordure", { apres: verifier }),
        avert
      ]),
      bloc("Polices", [
        choix("Duo de polices", paireEtat, "p", pairesOpts, { effet: { style: true }, apres: function (v) {
          var p = SD.PAIRES.filter(function (q) { return q.nom === v; })[0];
          if (p) { st.titres = p.titres; st.textes = p.textes; modifie({ style: true }); ouvrirVue("style", true); }
        }, aide: "Les duos viennent du skill UI UX Pro Max. Sans Internet, une police proche s'affiche." }),
        choix("Police des titres", st, "titres", polices, { effet: { style: true } }),
        choix("Police des textes", st, "textes", polices, { effet: { style: true } }),
        curseur("Taille du grand titre", st, "tailleTitre", 0.75, 1.3, 0.05, { effet: { style: true }, format: function (v) { return Math.round(v * 100) + " %"; } })
      ]),
      bloc("Formes", [
        curseur("Arrondi des boutons et des cartes", st, "arrondi", 0, 24, 1, { effet: { style: true }, format: function (v) { return v === 0 ? "carré" : v + " px"; } }),
        segments("Style de l'accueil", st, "accueil", [{ v: "photo", t: "Photo plein écran" }, { v: "affiche", t: "Affiche (titre + photo)" }], { aide: "Sans photo d'accueil, le style Affiche est utilisé tout seul." })
      ])
    ];
  };

  /* ----- Animations ----- */
  R.animations = function () {
    var an = c().animations;
    var packs = h("div", { class: "pn-packs", role: "radiogroup", "aria-label": "Packs d'animation" }, SD.PACKS.map(function (p) {
      return h("button", { type: "button", class: "pn-pack", role: "radio", "aria-checked": an.pack === p.id ? "true" : "false", onclick: function () {
        an.pack = p.id;
        modifie({ rejouer: true });
        SD.app.rejouer();
        ouvrirVue("animations", true);
      } }, [h("strong", { text: p.nom }), h("span", { text: p.texte })]);
    }));
    return [
      bloc("Pack d'animation", [packs], "Changer de pack rejoue l'accueil pour voir l'effet."),
      bloc("Réglages", [
        segments("Intensité", an, "intensite", [{ v: "faible", t: "Faible" }, { v: "normale", t: "Normale" }, { v: "forte", t: "Forte" }], { effet: { style: true } }),
        segments("Vitesse", an, "vitesse", [{ v: 1.35, t: "Lente" }, { v: 1, t: "Normale" }, { v: 0.72, t: "Rapide" }], { effet: { style: true } })
      ]),
      bloc("Ce qui bouge", [
        bascule("Accueil (photo, titre, profondeur)", an, "accueil", { effet: { style: true } }),
        bascule("Titres (mot par mot)", an, "titres", { effet: { style: true } }),
        bascule("Produits (cartes et carte)", an, "produits", { effet: { style: true } }),
        bascule("Galerie", an, "galerie", { effet: { style: true } }),
        bascule("Boutons (effet au toucher)", an, "boutons", { effet: { style: true } })
      ], "Rien ne tourne en boucle. Si le téléphone demande moins d'animations, le site obéit."),
      bouton("Rejouer les animations", "rejouer", function () { SD.app.rejouer(); }, "pn-btn-fort pn-btn-large")
    ];
  };

  /* ----- Photos et vidéo ----- */
  function listePhotos(tab, quoi) {
    var l = listeEditable({
      items: function () { return tab; },
      titre: function (ph) { return nomPhoto(ph); },
      vignette: function (ph) { return vignette(ph); },
      corps: function (ph, maj) { return [cadrage(ph, maj), texte("Légende (facultatif)", ph, "legende", { apres: maj })]; },
      vide: "Aucune photo pour l'instant.",
      ajouter: "Ajouter " + quoi,
      nouveau: function () {
        return new Promise(function (ok) {
          choisirPhoto({}, function (r) {
            var ph = SD.photo(r.src);
            ph.detouree = !!r.detouree;
            ph.id = SD.nouvelId("ph");
            tab.push(ph);
            ok(ph);
          });
        });
      }
    });
    return l;
  }
  R.photos = function () {
    var p = c().photos;
    var vid = p.video;
    var zoneVideo = h("div", { class: "pn-video" });
    function dessinerVideo() {
      zoneVideo.innerHTML = "";
      var src = vid.src ? SD.images.resoudre(vid.src) : "";
      if (src) zoneVideo.appendChild(h("video", { src: src, controls: true, muted: true, playsinline: true, preload: "metadata", class: "pn-video-apercu" }));
      zoneVideo.appendChild(h("div", { class: "pn-ligne-btns" }, [
        bouton(src ? "Changer la vidéo" : "Ajouter une vidéo", "televerser", function () {
          choisirPhoto({ video: true }, function (r) { vid.src = r.src; dessinerVideo(); modifie(); });
        }, "pn-btn-petit"),
        src ? bouton("Retirer", "poubelle", function () { vid.src = ""; dessinerVideo(); modifie(); }, "pn-btn-petit pn-btn-discret") : null
      ]));
      if (src) zoneVideo.appendChild(segments("Où la montrer", vid, "place", [{ v: "galerie", t: "Dans la galerie" }, { v: "accueil", t: "En fond de l'accueil" }],
        { aide: "En fond de l'accueil, elle joue une seule fois, sans son, puis laisse la photo." }));
    }
    dessinerVideo();
    return [
      bloc("Accueil", [champPhoto("Grande photo de l'accueil", p, "accueil", { max: 2000, aide: "La première chose que l'on voit. Sur téléphone, elle est coupée en hauteur : règle le cadrage." })]),
      bloc("Devanture", [champPhoto("Photo de la devanture", p, "devanture", { aide: "Affichée dans « Infos pratiques » pour reconnaître la boutique." })]),
      bloc("Équipe ou patron", [listePhotos(p.equipe, "une photo")], "Les deux premières photos (équipe puis intérieur) illustrent « Notre histoire »."),
      bloc("Intérieur", [listePhotos(p.interieur, "une photo")]),
      bloc("Galerie", [listePhotos(p.galerie, "une photo")], "1 photo, 2 photos ou 12 : la galerie s'arrange toute seule."),
      bloc("Vidéo (facultatif)", [zoneVideo])
    ];
  };

  /* ----- Textes ----- */
  var GROUPES = [
    { t: "Accueil", f: [["accueilTitre", "Grand titre", { placeholder: "Le nom du commerce", aide: "Mets des mots entre étoiles pour les mettre en valeur : Du pain *vivant*." }],
      ["accueilTexte", "Texte sous le titre", { multi: true, rows: 2, placeholder: "Le slogan" }], ["boutonCarte", "Bouton vers la carte", { placeholder: "Voir la carte" }],
      ["boutonAppeler", "Bouton Appeler", { placeholder: "Appeler" }], ["boutonItineraire", "Bouton Itinéraire", { placeholder: "Itinéraire" }]] },
    { t: "Spécialités", f: [["specialitesTitre", "Titre"], ["specialitesTexte", "Texte", { multi: true, rows: 2 }]] },
    { t: "Catégories (tuiles)", f: [["categoriesTitre", "Titre"], ["categoriesTexte", "Texte", { multi: true, rows: 2 }]] },
    { t: "La carte", f: [["produitsTitre", "Titre"], ["produitsTexte", "Texte", { multi: true, rows: 2 }], ["carteAppel", "Phrase sous la carte", { aide: "Suivie des boutons Appeler et Commander. Vide = rien." }]] },
    { t: "Notre histoire", f: [["histoireTitre", "Titre"], ["histoireTexte", "Texte", { multi: true, rows: 8, aide: "Laisse une ligne vide entre deux paragraphes. Vide = partie cachée." }], ["histoireSignature", "Signature", { placeholder: "Ex. : Albane, boulangère" }]] },
    { t: "Galerie", f: [["galerieTitre", "Titre"], ["galerieTexte", "Texte", { multi: true, rows: 2 }]] },
    { t: "Services", f: [["servicesTitre", "Titre"], ["servicesTexte", "Texte", { multi: true, rows: 2 }]] },
    { t: "Avis", f: [["avisTitre", "Titre"], ["avisTexte", "Texte", { multi: true, rows: 2 }], ["appelTitre", "Titre de l'appel après les avis", { placeholder: "Envie d'y goûter ?" }], ["appelTexte", "Texte de l'appel", { multi: true, rows: 2 }]] },
    { t: "Infos pratiques", f: [["infosTitre", "Titre"]] },
    { t: "Réseaux", f: [["contactTitre", "Titre"], ["contactTexte", "Texte", { multi: true, rows: 2 }]] }
  ];
  R.textes = function () {
    var t = c().textes;
    return GROUPES.map(function (g, i) {
      var corpsId = nid();
      var b = h("div", { class: "pn-pli-corps", id: corpsId, hidden: i === 0 ? null : true }, g.f.map(function (f) { return texte(f[1], t, f[0], f[2] || {}); }));
      var btn = h("button", { type: "button", class: "pn-pli", "aria-expanded": i === 0 ? "true" : "false", "aria-controls": corpsId, onclick: function () {
        var o = btn.getAttribute("aria-expanded") !== "true";
        btn.setAttribute("aria-expanded", o ? "true" : "false");
        b.hidden = !o;
      } }, [h("span", { text: g.t }), ic("bas")]);
      return h("section", { class: "pn-bloc pn-bloc-pli" }, [btn, b]);
    });
  };

  /* ----- Annonces ----- */
  R.annonces = function () {
    var x = c();
    return [bloc("Annonces du moment", [listeEditable({
      items: function () { return x.annonces; },
      titre: function (a) { return a.texte || "Nouvelle annonce"; },
      cleVisible: "visible",
      vide: "Aucune annonce. Exemple : « Nouveau : notre brioche maison ».",
      ajouter: "Ajouter une annonce",
      nouveau: function () { var a = { id: SD.nouvelId("n"), texte: "", jusquau: "", visible: true }; x.annonces.push(a); return a; },
      corps: function (a, maj) {
        return [texte("Texte", a, "texte", { multi: true, rows: 2, apres: maj, placeholder: "Nouveau : notre brioche maison" }),
          texte("Afficher jusqu'au (facultatif)", a, "jusquau", { type: "date", aide: "Après cette date, l'annonce se cache toute seule." })];
      }
    })], "Elles s'affichent en haut de l'accueil (2 au maximum), sans défiler en boucle.")];
  };

  /* ----- Catégories ----- */
  function sectionVisible(id) { return c().sections.filter(function (s) { return s.id === id; })[0]; }
  R.categories = function () {
    var x = c();
    return [
      bloc("Catégories", [listeEditable({
        items: function () { return x.categories; },
        titre: function (k) { return k.nom || "Nouvelle catégorie"; },
        sousTitre: function (k) { var n = x.produits.filter(function (p) { return p.categorie === k.id; }).length; return n + " produit" + (n > 1 ? "s" : ""); },
        vignette: function (k) { return vignette(k.photo); },
        cleVisible: "visible",
        vide: "Aucune catégorie : les produits s'affichent en une seule liste.",
        ajouter: "Ajouter une catégorie",
        nouveau: function () {
          return demander("Nouvelle catégorie", "Nom (ex. : Gâteaux de mariage)", "", "Ajouter").then(function (nom) {
            if (!nom) return null;
            var k = { id: SD.nouvelId("k"), nom: nom, texte: "", photo: SD.photo(""), visible: true };
            x.categories.push(k);
            return k;
          });
        },
        texteSuppression: function () { return "Ses produits restent, rangés dans « Autres »."; },
        corps: function (k, maj) {
          return [texte("Nom", k, "nom", { apres: maj }), texte("Description", k, "texte", { multi: true, rows: 2 }),
            champPhoto("Photo (pour les tuiles « Nos rayons »)", k, "photo", { apres: maj })];
        }
      })], "Elles deviennent les onglets de la carte. Cacher une catégorie cache aussi ses produits."),
      bloc("Tuiles des catégories", [bascule("Montrer la partie « Nos rayons »", sectionVisible("categories"), "visible", { aide: "Grandes tuiles avec photo, une par catégorie, avant la carte." })])
    ];
  };

  /* ----- Produits ----- */
  var filtreProduits = { cat: "*" };
  R.produits = function () {
    var x = c();
    if (filtreProduits.cat !== "*" && filtreProduits.cat !== "" && !x.categories.some(function (k) { return k.id === filtreProduits.cat; })) filtreProduits.cat = "*";
    var opts = [{ v: "*", t: "Toutes les catégories" }].concat(x.categories.map(function (k) { return { v: k.id, t: k.nom || "Sans nom" }; }), [{ v: "", t: "Sans catégorie" }]);
    function filtres() {
      return x.produits.filter(function (p) {
        if (filtreProduits.cat === "*") return true;
        if (filtreProduits.cat === "") return !x.categories.some(function (k) { return k.id === p.categorie; });
        return p.categorie === filtreProduits.cat;
      });
    }
    var liste = listeEditable({
      items: filtres,
      tableau: function () { return x.produits; },
      positionCopie: function (it) { return x.produits.indexOf(it) + 1; },
      deplacer: function (it, d) {
        var vus = filtres(), i = vus.indexOf(it), autre = vus[i + d];
        if (!autre) return;
        var a = x.produits.indexOf(it), b = x.produits.indexOf(autre);
        x.produits[a] = autre; x.produits[b] = it;
      },
      titre: function (p) { return p.nom || "Nouveau produit"; },
      sousTitre: function (p) { return [p.prix, p.enAvant ? "en avant" : "", (p.badges || []).join(", ")].filter(Boolean).join(" · "); },
      vignette: function (p) { return vignette(p.photo); },
      cleVisible: "visible",
      dupliquer: true,
      apresCopie: function (copie) { copie.nom = copie.nom + " (copie)"; copie.photo = SD.cloner(copie.photo); },
      vide: "Aucun produit ici.",
      ajouter: "Ajouter un produit",
      nouveau: function () {
        var cat = filtreProduits.cat === "*" ? (x.categories[0] ? x.categories[0].id : "") : filtreProduits.cat;
        var p = { id: SD.nouvelId("p"), categorie: cat, nom: "", texte: "", photo: SD.photo(""), prix: "", ancienPrix: "", format: "", allergenes: "", badges: [], enAvant: false, visible: true };
        x.produits.push(p);
        return p;
      },
      corps: function (p, maj) {
        var badges = h("div", { class: "pn-badges", role: "group", "aria-label": "Badges" }, SD.BADGES.map(function (b) {
          var on = p.badges.indexOf(b) !== -1;
          return h("button", { type: "button", class: "pn-badge", "aria-pressed": on ? "true" : "false", text: b, onclick: function (e) {
            var i = p.badges.indexOf(b);
            if (i === -1) p.badges.push(b); else p.badges.splice(i, 1);
            e.currentTarget.setAttribute("aria-pressed", i === -1 ? "true" : "false");
            modifie(); maj();
          } });
        }));
        return [
          texte("Nom", p, "nom", { apres: maj }),
          choix("Catégorie", p, "categorie", [{ v: "", t: "Sans catégorie" }].concat(x.categories.map(function (k) { return { v: k.id, t: k.nom || "Sans nom" }; }))),
          texte("Description", p, "texte", { multi: true, rows: 2 }),
          champPhoto("Photo", p, "photo", { apres: maj }),
          h("div", { class: "pn-deux" }, [
            texte("Prix", p, "prix", { placeholder: "4,20 €", apres: maj, aide: "Vide = aucun prix affiché." }),
            texte("Ancien prix", p, "ancienPrix", { placeholder: "5,00 €", aide: "Barré à côté du prix." })
          ]),
          texte("Poids, taille ou parts", p, "format", { placeholder: "250 g · 6 parts · Boîte de 8" }),
          texte("Ingrédients ou allergènes", p, "allergenes", { multi: true, rows: 2, placeholder: "Gluten, lait, œuf" }),
          h("div", { class: "pn-champ" }, [h("p", { class: "pn-label", text: "Badges" }), badges]),
          bascule("Mettre en avant dans « Spécialités »", p, "enAvant", { defautFaux: true, apres: maj })
        ];
      }
    });
    return [
      bloc("", [choix("Afficher", filtreProduits, "cat", opts, { effet: null, apres: function () { liste.redessiner(); } })]),
      bloc("Produits", [liste], "L'œil cache un produit sans le supprimer. « En avant » = dans la partie Spécialités.")
    ];
  };

  /* ----- Services ----- */
  R.services = function () {
    var x = c();
    var liste = listeEditable({
      items: function () { return x.services; },
      titre: function (s) { return s.nom || "Nouveau service"; },
      cleVisible: "visible",
      vide: "Aucun service.",
      ajouter: "Ajouter un service",
      nouveau: function () { var s = { id: SD.nouvelId("s"), nom: "", texte: "", icone: "etincelle", visible: true }; x.services.push(s); return s; },
      corps: function (s, maj) {
        return [texte("Nom", s, "nom", { apres: maj }), texte("Texte", s, "texte", { multi: true, rows: 2 }),
          choix("Icône", s, "icone", SD.ICONES_SERVICES.map(function (i) { return { v: i.id, t: i.nom }; }))];
      }
    });
    var rapides = h("div", { class: "pn-badges" }, SD.SERVICES_COURANTS.map(function (s) {
      return h("button", { type: "button", class: "pn-badge", onclick: function () {
        if (x.services.some(function (y) { return y.nom === s.nom; })) { toast("« " + s.nom + " » est déjà dans la liste."); return; }
        x.services.push({ id: SD.nouvelId("s"), nom: s.nom, texte: s.texte, icone: s.icone, visible: true });
        liste.redessiner(); modifie(); toast("« " + s.nom + " » ajouté.");
      } }, [ic("plus"), h("span", { text: s.nom })]);
    }));
    return [bloc("Ajout rapide", [rapides], "Un toucher ajoute le service avec un texte prêt à modifier."), bloc("Services", [liste])];
  };

  /* ----- Avis ----- */
  R.avis = function () {
    var x = c(), a = x.avis;
    return [
      bloc("Note Google", [
        h("div", { class: "pn-deux" }, [texte("Note sur 5", a, "note", { placeholder: "4,8", inputmode: "decimal" }), texte("Nombre d'avis", a, "nombre", { placeholder: "312", inputmode: "numeric" })]),
        texte("Lien vers les avis Google (facultatif)", a, "lien", { type: "url", placeholder: "https://…" }),
        bascule("Montrer la partie Avis", sectionVisible("avis"), "visible", { aide: "Sans note ni avis, la partie se cache toute seule." })
      ]),
      bloc("Avis", [listeEditable({
        items: function () { return a.liste; },
        titre: function (v) { return v.nom || "Nouvel avis"; },
        sousTitre: function (v) { return v.etoiles + " étoile" + (v.etoiles > 1 ? "s" : ""); },
        cleVisible: "visible",
        vide: "Aucun avis.",
        ajouter: "Ajouter un avis",
        nouveau: function () { var v = { id: SD.nouvelId("a"), nom: "", texte: "", etoiles: 5, visible: true }; a.liste.push(v); return v; },
        corps: function (v, maj) {
          return [texte("Prénom et initiale", v, "nom", { apres: maj, placeholder: "Camille R." }), texte("Avis", v, "texte", { multi: true, rows: 3 }),
            segments("Étoiles", v, "etoiles", [1, 2, 3, 4, 5].map(function (n) { return { v: n, t: String(n) }; }), { apres: maj })];
        }
      })], "Recopie de vrais avis du commerce (sans inventer).")
    ];
  };

  /* ----- Infos pratiques ----- */
  var NOMS_JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];
  function editeurHoraires(infos) {
    var boite = h("div", { class: "pn-horaires" });
    function dessiner() {
      boite.innerHTML = "";
      SD.JOURS.forEach(function (j, k) {
        var d = infos.horaires[j];
        var ouvertEtat = { o: !d.ferme };
        if (!d.ferme && !d.plages.length) d.plages.push(["07:00", "19:00"]);
        var ligne = h("div", { class: "pn-jour" + (d.ferme ? " est-ferme" : "") });
        ligne.appendChild(h("div", { class: "pn-jour-tete" }, [
          h("strong", { text: NOMS_JOURS[k] }),
          bascule(d.ferme ? "Fermé" : "Ouvert", ouvertEtat, "o", { effet: null, apres: function (on) {
            d.ferme = !on;
            if (on && !d.plages.length) d.plages.push(["07:00", "19:00"]);
            dessiner(); modifie();
          } })
        ]));
        if (!d.ferme) {
          d.plages.forEach(function (pl, i) {
            var a = h("input", { type: "time", class: "pn-input pn-heure", "aria-label": NOMS_JOURS[k] + " ouverture " + (i + 1), step: "300" });
            var b = h("input", { type: "time", class: "pn-input pn-heure", "aria-label": NOMS_JOURS[k] + " fermeture " + (i + 1), step: "300" });
            a.value = pl[0]; b.value = pl[1];
            a.addEventListener("change", function () { pl[0] = a.value; modifie(); });
            b.addEventListener("change", function () { pl[1] = b.value; modifie(); });
            ligne.appendChild(h("div", { class: "pn-plage" }, [a, h("span", { text: "à", "aria-hidden": "true" }), b,
              i > 0 ? h("button", { type: "button", class: "pn-mini-btn", "aria-label": "Retirer cette plage", onclick: function () { d.plages.splice(i, 1); dessiner(); modifie(); } }, [ic("fermer")]) : null]));
          });
          if (d.plages.length < 2) ligne.appendChild(bouton("Ajouter une coupure (ex. midi)", "plus", function () {
            var fin = d.plages[0][1];
            d.plages[0][1] = "13:00";
            d.plages.push(["15:00", fin > "15:00" ? fin : "19:00"]);
            dessiner(); modifie();
          }, "pn-btn-petit pn-btn-discret"));
        }
        boite.appendChild(ligne);
      });
      var source = { j: "mardi" };
      boite.appendChild(h("div", { class: "pn-copier-jour" }, [
        choix("Copier les horaires du", source, "j", SD.JOURS.map(function (j, k) { return { v: j, t: NOMS_JOURS[k].toLowerCase() }; }), { effet: null }),
        bouton("sur tous les jours ouverts", "copier", function () {
          var s = infos.horaires[source.j];
          SD.JOURS.forEach(function (j) { if (j !== source.j && !infos.horaires[j].ferme) infos.horaires[j].plages = SD.cloner(s.plages); });
          dessiner(); modifie(); toast("Horaires copiés.");
        }, "pn-btn-petit")
      ]));
    }
    dessiner();
    return boite;
  }
  R.infos = function () {
    var x = c(), i = x.infos;
    return [
      bloc("Adresse et contact", [
        texte("Adresse", i, "adresse", { multi: true, rows: 2, placeholder: "18 rue du Fournil\n37000 Tours" }),
        texte("Lien Google Maps (facultatif)", i, "lienMaps", { type: "url", placeholder: "https://maps.app.goo.gl/…", aide: "Sans lien, le bouton Itinéraire cherche l'adresse tout seul." }),
        texte("Téléphone", i, "telephone", { type: "tel", placeholder: "02 47 00 00 00", aide: "Fait apparaître les boutons Appeler." }),
        texte("E-mail", i, "email", { type: "email", placeholder: "bonjour@…" })
      ]),
      bloc("Horaires", [editeurHoraires(i)], "L'état Ouvert / Fermé se calcule tout seul avec l'heure du téléphone."),
      bloc("Fermetures exceptionnelles et congés", [listeEditable({
        items: function () { return i.conges; },
        titre: function (f) { return f.du ? SD.horaires.periode(f) : "Nouvelle fermeture"; },
        sousTitre: function (f) { return f.message; },
        vide: "Aucune fermeture prévue.",
        ajouter: "Ajouter une fermeture",
        nouveau: function () {
          var auj = SD.horaires.isoJour(new Date());
          var f = { id: SD.nouvelId("f"), du: auj, au: auj, message: "" };
          i.conges.push(f);
          return f;
        },
        corps: function (f, maj) {
          return [h("div", { class: "pn-deux" }, [texte("Du", f, "du", { type: "date", apres: maj }), texte("Au", f, "au", { type: "date", apres: maj })]),
            texte("Message", f, "message", { placeholder: "Fermé pour congés, réouverture le 3 janvier.", apres: maj })];
        }
      })], "Pendant ces dates, le site affiche « Fermé exceptionnellement ». Elles disparaissent une fois passées."),
      bloc("Retrait et livraison", [
        texte("Retrait des commandes", i, "retrait", { multi: true, rows: 2, placeholder: "Commandes à retirer en boutique dès 7 h." }),
        texte("Livraison", i, "livraison", { multi: true, rows: 2, placeholder: "Livraison dans le quartier le samedi matin." })
      ], "Vide = rien n'est affiché.")
    ];
  };

  /* ----- Réseaux et liens ----- */
  R.reseaux = function () {
    var x = c(), r = x.reseaux;
    function reseau(nom, cle) {
      return h("div", { class: "pn-reseau" }, [texte(nom, r[cle], "url", { type: "url", placeholder: "https://…" }), bascule("Afficher", r[cle], "visible")]);
    }
    return [
      bloc("Réseaux sociaux", [reseau("Instagram", "instagram"), reseau("Facebook", "facebook"), reseau("TikTok", "tiktok")], "Un réseau sans lien n'apparaît pas."),
      bloc("Commande et réservation", [
        texte("Lien de commande en ligne", r.commander, "url", { type: "url", placeholder: "https://…" }),
        texte("Texte du bouton", r.commander, "texte", { placeholder: "Commander en ligne" }),
        bascule("Afficher le bouton de commande", r.commander, "visible"),
        texte("Lien de réservation", r.reserver, "url", { type: "url", placeholder: "https://…" }),
        texte("Texte du bouton", r.reserver, "texte", { placeholder: "Réserver une table" }),
        bascule("Afficher le bouton de réservation", r.reserver, "visible")
      ]),
      bloc("Google", [
        texte("Lien Google Maps", x.infos, "lienMaps", { type: "url", placeholder: "https://maps.app.goo.gl/…" }),
        texte("Lien vers les avis Google", x.avis, "lien", { type: "url", placeholder: "https://…" })
      ])
    ];
  };

  /* ----- Parties du site ----- */
  R.sections = function () {
    var x = c();
    var liste = h("div", { class: "pn-sections" });
    function dessiner() {
      liste.innerHTML = "";
      x.sections.forEach(function (s, i) {
        var def = SD.SECTIONS.filter(function (d) { return d.id === s.id; })[0];
        var videNote = s.visible !== false && !SD.rendu.aContenu(x, s.id) ? "Vide pour l'instant : cachée toute seule." : "";
        liste.appendChild(h("div", { class: "pn-section-ligne" + (s.visible === false ? " est-cache" : "") }, [
          bascule(def ? def.nom : s.id, s, "visible", { aide: videNote || null, apres: dessiner }),
          h("div", { class: "pn-item-actions" }, [
            h("button", { type: "button", class: "pn-mini-btn", "aria-label": "Monter", disabled: i === 0 ? true : null, onclick: function () { x.sections.splice(i - 1, 0, x.sections.splice(i, 1)[0]); dessiner(); modifie(); } }, [ic("haut")]),
            h("button", { type: "button", class: "pn-mini-btn", "aria-label": "Descendre", disabled: i === x.sections.length - 1 ? true : null, onclick: function () { x.sections.splice(i + 1, 0, x.sections.splice(i, 1)[0]); dessiner(); modifie(); } }, [ic("bas")])
          ])
        ]));
      });
    }
    dessiner();
    return [
      bloc("Ordre et affichage", [liste], "Une partie sans contenu se cache toute seule, même si elle est cochée."),
      bouton("Remettre l'ordre conseillé", "rejouer", function () {
        var vis = {};
        x.sections.forEach(function (s) { vis[s.id] = s.visible; });
        x.sections = SD.SECTIONS.map(function (d) { return { id: d.id, visible: vis[d.id] !== false }; });
        ouvrirVue("sections", true); modifie();
      }, "pn-btn-discret")
    ];
  };

  /* ----- Aperçu et présentation ----- */
  var APPAREILS = [
    { id: "android-petit", nom: "Petit Android", l: 360, h: 740, type: "mobile" },
    { id: "iphone-se", nom: "iPhone classique", l: 375, h: 667, type: "mobile" },
    { id: "iphone", nom: "iPhone récent", l: 393, h: 852, type: "mobile" },
    { id: "android-grand", nom: "Grand Android", l: 412, h: 915, type: "mobile" },
    { id: "iphone-max", nom: "Grand iPhone", l: 430, h: 932, type: "mobile" },
    { id: "tablette", nom: "Tablette", l: 820, h: 1180, type: "tablette" },
    { id: "ordinateur", nom: "Ordinateur", l: 1440, h: 900, type: "ordinateur" }
  ];
  function appareil() {
    var p = SD.stockage.prefs();
    return APPAREILS.filter(function (a) { return a.id === p.appareil; })[0] || APPAREILS[2];
  }
  function choisirAppareil(id) { SD.stockage.prefs({ appareil: id }); majScene(); majBarreScene(); }
  R.apercu = function () {
    var p = SD.stockage.prefs();
    var prefs = { pleinEcran: p.pleinEcran !== false };
    var items = [];
    if (bureau.matches) {
      items.push(bloc("Taille de l'aperçu", [h("div", { class: "pn-appareils-liste" }, APPAREILS.map(function (a) {
        return h("button", { type: "button", class: "pn-appareil", "aria-pressed": appareil().id === a.id ? "true" : "false", onclick: function () { choisirAppareil(a.id); ouvrirVue("apercu", true); } },
          [ic(a.type), h("span", { text: a.nom }), h("small", { text: a.l + " × " + a.h })]);
      }))], "L'aperçu à gauche montre le vrai site à cette taille, et suit chaque réglage."));
    } else {
      items.push(bloc("Voir le site", [bouton("Voir le site en vrai", "oeil", voirSite, "pn-btn-large")], "Le panneau se range en bas ; touche « Réglages » pour revenir."));
    }
    items.push(bloc("Animations", [bouton("Rejouer les animations", "rejouer", function () { SD.app.rejouer(); }, "pn-btn-large")]));
    items.push(bloc("Mode présentation", [
      bascule("Plein écran (Android et ordinateur)", prefs, "pleinEcran", { effet: null, apres: function (on) { SD.stockage.prefs({ pleinEcran: on }); } }),
      bouton("Lancer le mode présentation", "lecture", lancerPresentation, "pn-btn-fort pn-btn-large"),
      aide("Le panneau, le bouton Réglages et la mention « commerce fictif » disparaissent. Pour revenir : touche 5 fois de suite « © » tout en bas du site, ou tape le mot panneau au clavier."),
      aide("Pour ouvrir directement en mode présentation : double-clic sur « Ouvrir en mode présentation » dans le dossier du site.")
    ]));
    return items;
  };

  /* ================= Squelette du panneau ================= */
  function majTete() {
    var r = RUB.filter(function (x) { return x.id === vue; })[0];
    titreEl.textContent = r ? r.nom : "Réglages";
    surEl.textContent = c() ? c().identite.nom : "";
    retourEl.hidden = vue === "accueil";
  }
  function ouvrirVue(id, garderDefilement) {
    var haut = corps.scrollTop;
    vue = id;
    majTete();
    corps.innerHTML = "";
    var morceaux = id === "accueil" ? vueAccueil() : (R[id] ? R[id]() : []);
    morceaux.forEach(function (m) { if (m) corps.appendChild(m); });
    corps.scrollTop = garderDefilement ? haut : 0;
    if (!garderDefilement) {
      var r = RUB.filter(function (x) { return x.id === id; })[0];
      if (r && r.section) {
        SD.app.allerApercu(r.section);
        if (!bureau.matches) SD.site.allerA(r.section, false);
      }
      var t = cote.querySelector(".pn-titre");
      if (t) t.focus({ preventScroll: true });
    }
  }
  P.rafraichir = function () { if (ouvert) ouvrirVue(vue, true); };

  function majScene() {
    if (!scene || !bureau.matches || !ouvert) return;
    var a = appareil();
    var zone = sceneZone.getBoundingClientRect();
    var s = Math.min((zone.width - 40) / a.l, (zone.height - 40) / a.h, 1);
    s = Math.max(0.2, s);
    ecran.style.width = a.l + "px";
    ecran.style.height = a.h + "px";
    ecran.style.transform = "scale(" + s + ")";
    ecranBoite.style.width = Math.round(a.l * s) + "px";
    ecranBoite.style.height = Math.round(a.h * s) + "px";
    ecranBoite.setAttribute("data-type", a.type);
    var info = scene.querySelector(".pn-scene-taille");
    if (info) info.textContent = a.nom + " · " + a.l + " × " + a.h + (s < 1 ? " · affiché à " + Math.round(s * 100) + " %" : "");
  }
  function majBarreScene() {
    var a = appareil();
    scene.querySelectorAll(".pn-scene-type").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-type") === a.type ? "true" : "false"); });
    var sel = scene.querySelector(".pn-modele");
    if (sel) { sel.value = a.type === "mobile" ? a.id : ""; sel.disabled = a.type !== "mobile"; }
  }
  function chargerApercu() {
    if (!bureau.matches || !iframe) return;
    if (!iframe.getAttribute("src") || iframe.getAttribute("src") === "about:blank") {
      SD.app.brancherApercu(iframe);
      iframe.setAttribute("src", "index.html?apercu=1");
    }
    majScene();
  }
  function voirSite() {
    racine.hidden = true;
    html.classList.remove("pn-ouvert");
    html.classList.add("pn-reduit");
    mini.hidden = false;
    mini.focus();
  }

  P.initialiser = function () {
    if (racine) return;
    racine = h("div", { class: "pn", id: "pn", hidden: true });
    var types = [{ t: "mobile", n: "Téléphone" }, { t: "tablette", n: "Tablette" }, { t: "ordinateur", n: "Ordinateur" }];
    var modele = h("select", { class: "pn-modele", "aria-label": "Modèle de téléphone" },
      [h("option", { value: "", text: "Modèle…" })].concat(APPAREILS.filter(function (a) { return a.type === "mobile"; }).map(function (a) { return h("option", { value: a.id, text: a.nom + " (" + a.l + " × " + a.h + ")" }); })));
    modele.addEventListener("change", function () { if (modele.value) choisirAppareil(modele.value); });
    iframe = h("iframe", { title: "Aperçu du site", src: "about:blank" });
    ecran = h("div", { class: "pn-ecran" }, [iframe]);
    ecranBoite = h("div", { class: "pn-ecran-boite" }, [ecran]);
    sceneZone = h("div", { class: "pn-scene-zone" }, [ecranBoite]);
    scene = h("section", { class: "pn-scene", "aria-label": "Aperçu du site" }, [
      h("div", { class: "pn-scene-barre" }, [
        h("div", { class: "pn-scene-types", role: "group", "aria-label": "Taille de l'aperçu" }, types.map(function (x) {
          return h("button", { type: "button", class: "pn-scene-type", "data-type": x.t, "aria-pressed": "false", onclick: function () {
            var p = SD.stockage.prefs();
            var id = x.t === "mobile" ? (p.dernierMobile || "iphone") : x.t;
            choisirAppareil(id);
          } }, [ic(x.t), h("span", { text: x.n })]);
        })),
        modele,
        h("p", { class: "pn-scene-taille" }),
        bouton("Rejouer", "rejouer", function () { SD.app.rejouer(); }, "pn-btn-petit pn-btn-sombre")
      ]),
      sceneZone
    ]);
    retourEl = h("button", { type: "button", class: "pn-mini-btn pn-retour", "aria-label": "Retour aux rubriques", hidden: true, onclick: function () { ouvrirVue("accueil"); } }, [ic("gauche")]);
    titreEl = h("h2", { class: "pn-titre", tabindex: "-1", text: "Réglages" });
    surEl = h("p", { class: "pn-sur" });
    corps = h("div", { class: "pn-corps" });
    toastEl = h("div", { class: "pn-toast", role: "status", "aria-live": "polite", hidden: true });
    cote = h("aside", { class: "pn-cote", "aria-label": "Réglages du site" }, [
      h("header", { class: "pn-tete" }, [
        retourEl,
        h("div", { class: "pn-tete-titres" }, [surEl, titreEl]),
        h("button", { type: "button", class: "pn-btn pn-btn-petit pn-voir", onclick: voirSite }, [ic("oeil"), h("span", { text: "Voir le site" })]),
        h("button", { type: "button", class: "pn-mini-btn pn-fermer", "aria-label": "Fermer les réglages", title: "Fermer", onclick: function () { P.fermer(); } }, [ic("fermer")])
      ]),
      corps, toastEl
    ]);
    modaleEl = h("div", { class: "pn-modale", role: "dialog", "aria-modal": "true", "aria-labelledby": "pn-modale-titre", hidden: true, onclick: function (e) { if (e.target === modaleEl) fermerModale(); } });
    racine.appendChild(scene);
    racine.appendChild(cote);
    racine.appendChild(modaleEl);
    mini = h("button", { type: "button", class: "pn-mini", hidden: true, onclick: function () { P.ouvrir(vue); } }, [ic("reglages"), h("span", { text: "Réglages" })]);
    document.body.appendChild(racine);
    document.body.appendChild(mini);

    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || !ouvert) return;
      if (!modaleEl.hidden) { fermerModale(); e.preventDefault(); return; }
      if (!racine.hidden) { P.fermer(); e.preventDefault(); }
    });
    window.addEventListener("resize", function () { if (ouvert && bureau.matches) { chargerApercu(); majScene(); } });
    if (bureau.addEventListener) bureau.addEventListener("change", function () { if (ouvert) { chargerApercu(); ouvrirVue(vue, true); } });
    var p = SD.stockage.prefs();
    if (p.appareil) { var a = APPAREILS.filter(function (x) { return x.id === p.appareil; })[0]; if (a && a.type === "mobile") SD.stockage.prefs({ dernierMobile: a.id }); }
    if (!SD.stockage.disponible) setTimeout(function () { P.alerteStockage("indisponible"); }, 500);
  };

  P.ouvrir = function (id) {
    if (SD.app.mode() === "apercu") return;
    P.initialiser();
    ouvert = true;
    racine.hidden = false;
    mini.hidden = true;
    html.classList.remove("pn-reduit");
    html.classList.add("pn-ouvert");
    if (SD.site.fermerMenu) SD.site.fermerMenu(false);
    chargerApercu();
    majBarreScene();
    ouvrirVue(id && (id === "accueil" || R[id]) ? id : vue || "accueil", !!id && id === vue);
    requestAnimationFrame(majScene);
  };
  P.fermer = function (silencieux) {
    if (!racine) return;
    ouvert = false;
    if (!modaleEl.hidden) fermerModale();
    racine.hidden = true;
    mini.hidden = true;
    html.classList.remove("pn-ouvert", "pn-reduit");
    if (!silencieux) { var b = document.getElementById("bouton-reglages"); if (b) b.focus(); }
  };
  P.estOuvert = function () { return ouvert; };

  /* Mémorise le dernier téléphone choisi pour le bouton « Téléphone ». */
  var choisirAppareilBase = choisirAppareil;
  choisirAppareil = function (id) {
    var a = APPAREILS.filter(function (x) { return x.id === id; })[0];
    if (a && a.type === "mobile") SD.stockage.prefs({ dernierMobile: id });
    choisirAppareilBase(id);
  };
})();
