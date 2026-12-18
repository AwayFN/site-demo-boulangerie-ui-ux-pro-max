/* Chef d'orchestre : charge les commerces, dessine le site, enregistre, gère le mode présentation et l'aperçu. */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});
  var html = document.documentElement;
  var params = new URLSearchParams(location.search);
  var CLE_PRES = "uupm-boulangerie-presentation";
  var mode = params.has("apercu") ? "apercu" : "normal";
  var presentation = false;
  if (mode !== "apercu") {
    try { presentation = params.get("presentation") === "1" || sessionStorage.getItem(CLE_PRES) === "1"; }
    catch (e) { presentation = params.get("presentation") === "1"; }
  }
  var etat = null;
  var cApercu = null;
  var dejaRendu = false;
  var racine = document.getElementById("site");

  var A = (SD.app = {
    mode: function () { return mode; },
    enPresentation: function () { return presentation; },
    etat: function () { return etat; },
    commerce: function () {
      if (mode === "apercu") return cApercu;
      if (!etat) return null;
      return etat.commerces.filter(function (c) { return c.id === etat.actif; })[0] || etat.commerces[0];
    }
  });

  function rendre(opts) {
    opts = opts || {};
    var c = A.commerce();
    if (!c) return;
    SD.rendu.appliquerStyle(c);
    SD.anim.appliquerReglages(c.animations);
    SD.site.avantRendu();
    racine.innerHTML = SD.rendu.html(c);
    SD.site.apresRendu(racine);
    SD.anim.preparer(racine, { rejouer: !!opts.rejouer, attendrePolices: !!opts.premier });
    html.classList.add("pret");
    dejaRendu = true;
  }
  A.rendre = rendre;

  /* ---------- Après chaque réglage ---------- */
  var tRendu = null, tSauve = null, tApercu = null, rejouerEnAttente = false, styleSeul = true;
  A.modifie = function (o) {
    o = o || {};
    var c = A.commerce();
    if (o.style) {
      SD.rendu.appliquerStyle(c);
      SD.anim.appliquerReglages(c.animations);
      SD.anim.majEffets();
    } else {
      styleSeul = false;
      if (o.rejouer) rejouerEnAttente = true;
      clearTimeout(tRendu);
      tRendu = setTimeout(function () {
        var rej = rejouerEnAttente;
        rejouerEnAttente = false;
        rendre({ rejouer: rej });
      }, o.immediat ? 0 : 90);
    }
    clearTimeout(tSauve);
    tSauve = setTimeout(sauver, 350);
    clearTimeout(tApercu);
    var envoi = { style: !!o.style && styleSeul, rejouer: !!o.rejouer };
    tApercu = setTimeout(function () { envoyer(envoi); styleSeul = true; }, o.style ? 30 : 120);
  };
  function sauver() {
    tSauve = null;
    if (mode === "apercu" || !etat) return;
    var r = SD.stockage.enregistrer(etat);
    if (!r.ok && SD.panneau && SD.panneau.alerteStockage) SD.panneau.alerteStockage(r.raison);
  }
  A.sauver = sauver;
  window.addEventListener("pagehide", function () { if (tSauve) { clearTimeout(tSauve); sauver(); } });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden" && tSauve) { clearTimeout(tSauve); sauver(); } });

  /* ---------- Commerces enregistrés ---------- */
  A.choisir = function (id) {
    if (!etat || !etat.commerces.some(function (c) { return c.id === id; })) return Promise.resolve();
    etat.actif = id;
    SD.site.reinitialiser();
    sauver();
    var c = A.commerce();
    return SD.images.prechargerCommerce(c).then(function () {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      rendre({ rejouer: true, premier: true });
      envoyer({ rejouer: true, haut: true });
    });
  };
  A.ajouter = function (c, position) {
    if (typeof position === "number") etat.commerces.splice(position, 0, c); else etat.commerces.push(c);
    return A.choisir(c.id);
  };
  A.retirer = function (id) {
    var i = etat.commerces.findIndex(function (c) { return c.id === id; });
    if (i === -1 || etat.commerces.length < 2) return null;
    var c = etat.commerces.splice(i, 1)[0];
    if (etat.actif === id) A.choisir(etat.commerces[Math.max(0, i - 1)].id); else sauver();
    return { commerce: c, position: i };
  };

  A.rejouer = function () {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    SD.site.reinitialiser();
    rendre({ rejouer: true, premier: true });
    envoyer({ rejouer: true, haut: true });
  };

  /* ---------- Aperçu téléphone / tablette / ordinateur (cadre intégré au panneau) ---------- */
  var iframe = null, iframePret = false, envoyes = {};
  A.brancherApercu = function (el) { iframe = el; iframePret = false; envoyes = {}; };
  function envoyer(o) {
    o = o || {};
    if (mode === "apercu" || !iframe || !iframePret || !iframe.contentWindow) return;
    var c = A.commerce();
    var images = {};
    SD.images.idsDe(c).forEach(function (id) {
      if (envoyes[id]) return;
      var b = SD.images.blobDe(id);
      if (b) { images[id] = b; envoyes[id] = true; }
    });
    try {
      iframe.contentWindow.postMessage({ sd: "donnees", commerce: c, images: images, rejouer: !!o.rejouer, style: !!o.style, haut: !!o.haut, date: SD.dateForcee || null }, "*");
    } catch (e) { /* aperçu indisponible */ }
  }
  A.envoyerApercu = envoyer;
  A.allerApercu = function (id) {
    if (iframe && iframePret && iframe.contentWindow) iframe.contentWindow.postMessage({ sd: "aller", id: id }, "*");
  };

  window.addEventListener("message", function (e) {
    var d = e.data;
    if (!d || typeof d !== "object" || !d.sd) return;
    if (mode === "apercu") {
      if (e.source !== window.parent) return;
      recevoir(d);
      return;
    }
    if (d.sd === "pret" && iframe && e.source === iframe.contentWindow) {
      iframePret = true;
      envoyes = {};
      envoyer({ rejouer: true });
    }
  });

  function recevoir(d) {
    if (d.sd === "donnees") {
      Object.keys(d.images || {}).forEach(function (id) { SD.images.enregistrerBlob(id, d.images[id]); });
      cApercu = SD.normaliser(d.commerce);
      SD.dateForcee = d.date || null;
      if (d.style && dejaRendu) {
        SD.rendu.appliquerStyle(cApercu);
        SD.anim.appliquerReglages(cApercu.animations);
        return;
      }
      if (d.haut) { window.scrollTo({ top: 0, left: 0, behavior: "instant" }); SD.site.reinitialiser(); }
      rendre({ rejouer: d.rejouer || !dejaRendu, premier: d.rejouer || !dejaRendu });
    } else if (d.sd === "aller") {
      SD.site.allerA(d.id, true);
    }
  }

  /* ---------- Mode présentation (le panneau et la mention « fictif » disparaissent) ---------- */
  A.presentation = function (on, opts) {
    presentation = !!on;
    html.classList.toggle("mode-presentation", presentation);
    try { if (presentation) sessionStorage.setItem(CLE_PRES, "1"); else sessionStorage.removeItem(CLE_PRES); } catch (e) { /* rien */ }
    if (presentation) {
      if (SD.panneau) SD.panneau.fermer(true);
      if (opts && opts.pleinEcran && html.requestFullscreen && !document.fullscreenElement) {
        try { var p = html.requestFullscreen({ navigationUI: "hide" }); if (p && p.catch) p.catch(function () { /* refusé */ }); } catch (e) { /* rien */ }
      }
      A.rejouer();
    } else {
      if (document.fullscreenElement && document.exitFullscreen) { try { document.exitFullscreen(); } catch (e) { /* rien */ } }
      if (params.has("presentation")) {
        try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) { /* rien */ }
        params.delete("presentation");
      }
    }
  };
  function ouvrirReglages() {
    if (mode === "apercu") return;
    if (presentation) A.presentation(false);
    if (SD.panneau) SD.panneau.ouvrir();
  }
  A.ouvrirReglages = ouvrirReglages;

  /* Sorties secrètes : 5 touches rapides sur « © … » en bas du site, ou taper le mot « panneau ». */
  var touches = [];
  document.addEventListener("click", function (e) {
    if (mode === "apercu" || !e.target.closest || !e.target.closest(".copyright")) return;
    var t = Date.now();
    touches = touches.filter(function (x) { return t - x < 2500; });
    touches.push(t);
    if (touches.length >= 5) { touches = []; ouvrirReglages(); }
  });
  var tampon = "";
  document.addEventListener("keydown", function (e) {
    if (mode === "apercu") return;
    var cible = e.target;
    if (cible && (cible.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(cible.tagName))) return;
    if (!e.key || e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey) return;
    tampon = (tampon + e.key.toLowerCase()).slice(-7);
    if (tampon === "panneau") { tampon = ""; ouvrirReglages(); }
  });

  /* ---------- Démarrage ---------- */
  function demarrer() {
    if (mode === "apercu") {
      html.classList.add("mode-apercu");
      if (window.parent && window.parent !== window) window.parent.postMessage({ sd: "pret" }, "*");
      return;
    }
    etat = SD.stockage.charger();
    if (presentation) html.classList.add("mode-presentation");
    var c = A.commerce();
    SD.rendu.appliquerStyle(c);
    SD.anim.appliquerReglages(c.animations);
    var fait = false;
    function premier() {
      if (fait) { rendre(); return; }
      fait = true;
      rendre({ rejouer: true, premier: true });
      if (location.hash && location.hash.length > 1) {
        var id = decodeURIComponent(location.hash.slice(1));
        setTimeout(function () { SD.site.allerA(id, false); }, 60);
      }
    }
    SD.images.prechargerCommerce(c).then(premier, premier);
    setTimeout(function () { if (!fait) premier(); }, 1500);
    if (SD.panneau) SD.panneau.initialiser();
    var b = document.getElementById("bouton-reglages");
    if (b) {
      if (!b.innerHTML.trim()) b.innerHTML = SD.icone("reglages");
      b.addEventListener("click", function () { ouvrirReglages(); });
    }
  }
  demarrer();
})();
