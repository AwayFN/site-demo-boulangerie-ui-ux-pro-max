/* Animations : apparitions au défilement (Intersection Observer), intro de l'accueil, profondeur au défilement.
   Uniquement transform et opacity (fluide sur téléphone). Rien ne tourne en boucle. Le mode « réduire les animations » du téléphone est respecté. */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});
  var html = document.documentElement;
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var A = (SD.anim = {});
  var obs = null;
  var reglages = { pack: "artisanal", intensite: "normale", vitesse: 1, accueil: true, titres: true, produits: true, galerie: true, boutons: true };
  var effets = { hero: null, remplir: [], flotte: [], zoom: [] };
  var k = 1;

  A.reduit = function () { return !!mq.matches; };

  A.appliquerReglages = function (an) {
    reglages = an || reglages;
    html.setAttribute("data-pack", reglages.pack || "artisanal");
    k = reglages.intensite === "faible" ? 0.5 : reglages.intensite === "forte" ? 1.6 : 1;
    html.style.setProperty("--k", String(k));
    html.style.setProperty("--t", String(Math.max(0.5, Math.min(1.8, Number(reglages.vitesse) || 1))));
    ["accueil", "titres", "produits", "galerie", "boutons"].forEach(function (x) {
      html.classList.toggle("anim-" + x, reglages[x] !== false && !A.reduit());
    });
    html.classList.toggle("mouvement-reduit", A.reduit());
  };

  function toutMontrer(racine) {
    html.classList.add("sans-transition");
    racine.querySelectorAll("[data-reveal]").forEach(function (e) { e.classList.add("vu"); });
    void racine.offsetHeight;
    requestAnimationFrame(function () { requestAnimationFrame(function () { html.classList.remove("sans-transition"); }); });
  }

  function declencher(el) {
    var cpt = el.querySelector("[data-compteur]");
    if (cpt && !A.reduit() && reglages.pack !== "minimal") compter(cpt);
  }

  /* opts.rejouer : rejouer les apparitions ; sinon tout est montré tout de suite (pendant les réglages). */
  A.preparer = function (racine, opts) {
    opts = opts || {};
    if (obs) { obs.disconnect(); obs = null; }
    collecter(racine);
    if (!opts.rejouer || A.reduit() || !("IntersectionObserver" in window)) {
      html.classList.remove("anim-pret");
      toutMontrer(racine);
      remplirTout(true);
      majEffets();
      return;
    }
    html.classList.add("anim-pret");
    html.classList.add("sans-transition");
    var els = racine.querySelectorAll("[data-reveal]");
    els.forEach(function (e) { e.classList.remove("vu"); });
    void racine.offsetHeight;
    html.classList.remove("sans-transition");
    obs = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("vu");
        obs.unobserve(en.target);
        declencher(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    els.forEach(function (e) { if (!e.hasAttribute("data-intro")) obs.observe(e); });
    A.intro(racine, opts.attendrePolices !== false);
    remplirTout(false);
    majEffets();
  };

  /* L'accueil s'anime au chargement, après l'arrivée des polices (pour que le titre ne saute pas). */
  A.intro = function (racine, attendre) {
    var items = racine.querySelectorAll("[data-intro]");
    if (!items.length) return;
    if (!html.classList.contains("anim-accueil")) { items.forEach(function (e) { e.classList.add("vu"); }); return; }
    var fait = false;
    function go() {
      if (fait) return;
      fait = true;
      requestAnimationFrame(function () { requestAnimationFrame(function () { items.forEach(function (e) { e.classList.add("vu"); }); }); });
    }
    if (attendre && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(go);
      setTimeout(go, 700);
    } else go();
  };

  /* Changement de catégorie dans la carte : les produits arrivent en cascade, selon le pack. */
  A.entree = function (els) {
    if (A.reduit() || !html.classList.contains("anim-produits") || !html.classList.contains("anim-pret")) {
      els.forEach(function (e) { e.classList.add("vu"); });
      return;
    }
    html.classList.add("sans-transition");
    els.forEach(function (e, i) { e.classList.remove("vu"); e.style.setProperty("--i", String(Math.min(i, 10))); });
    void document.body.offsetHeight;
    html.classList.remove("sans-transition");
    requestAnimationFrame(function () { els.forEach(function (e) { e.classList.add("vu"); }); });
  };

  /* ---------- Compteur de la note Google (une seule fois) ---------- */
  function compter(el) {
    var cible = String(el.getAttribute("data-compteur") || "");
    var val = parseFloat(cible.replace(",", "."));
    if (!isFinite(val)) return;
    var dec = (cible.split(/[.,]/)[1] || "").length;
    var virgule = cible.indexOf(",") !== -1;
    var debut = null, duree = 1100 * (Number(reglages.vitesse) || 1);
    function pas(t) {
      if (debut === null) debut = t;
      var p = Math.min(1, (t - debut) / duree);
      var e = 1 - Math.pow(1 - p, 3);
      var s = (val * e).toFixed(dec);
      el.textContent = virgule ? s.replace(".", ",") : s;
      if (p < 1) requestAnimationFrame(pas); else el.textContent = cible;
    }
    requestAnimationFrame(pas);
  }

  /* ---------- Effets liés au défilement (aucune boucle : ils suivent le doigt) ---------- */
  function collecter(racine) {
    var hero = racine.querySelector(".accueil--photo");
    effets.hero = hero ? { el: hero, media: hero.querySelector(".accueil-media-in"), contenu: hero.querySelector(".accueil-contenu"), voile: hero.querySelector(".accueil-voile") } : null;
    var affiche = racine.querySelector(".accueil--affiche .accueil-visuel .cadre");
    effets.affiche = affiche || null;
    effets.remplir = Array.prototype.slice.call(racine.querySelectorAll("[data-remplir]")).map(function (el) {
      return { el: el, mots: el.querySelectorAll(".mf"), n: -1 };
    });
    effets.flotte = Array.prototype.slice.call(racine.querySelectorAll(".est-detouree [data-flotte]"));
    effets.zoom = Array.prototype.slice.call(racine.querySelectorAll("[data-zoom-defile]"));
  }
  function remplirTout(plein) {
    effets.remplir.forEach(function (r) {
      var on = plein || A.reduit() || !html.classList.contains("anim-titres") || reglages.pack === "minimal";
      r.el.classList.toggle("remplir-actif", !on);
      if (on) { r.mots.forEach(function (m) { m.classList.add("on"); }); r.n = r.mots.length; }
    });
  }
  var attente = false;
  function majEffets() {
    attente = false;
    var vh = window.innerHeight || 800;
    var y = window.scrollY || window.pageYOffset || 0;
    var bouge = !A.reduit();
    var h = effets.hero;
    if (h && h.media) {
      var haut = h.el.offsetHeight || vh;
      if (bouge && html.classList.contains("anim-accueil") && y < haut * 1.2) {
        var f = reglages.pack === "minimal" ? 0.18 : reglages.pack === "luxe" ? 0.42 : 0.32;
        h.media.style.transform = "translate3d(0," + (y * f * Math.min(k, 1.3)).toFixed(1) + "px,0)";
        if (h.contenu) {
          h.contenu.style.transform = "translate3d(0," + (y * -0.1 * k).toFixed(1) + "px,0)";
          h.contenu.style.opacity = String(Math.max(0, 1 - y / (haut * 0.7)).toFixed(3));
        }
      } else if (!bouge || !html.classList.contains("anim-accueil")) {
        h.media.style.transform = ""; if (h.contenu) { h.contenu.style.transform = ""; h.contenu.style.opacity = ""; }
      }
    }
    if (effets.affiche) {
      if (bouge && html.classList.contains("anim-accueil")) {
        effets.affiche.style.transform = "translate3d(0," + (Math.min(y, vh) * -0.08 * k).toFixed(1) + "px,0)";
      } else effets.affiche.style.transform = "";
    }
    effets.remplir.forEach(function (r) {
      if (!r.el.classList.contains("remplir-actif")) return;
      var b = r.el.getBoundingClientRect();
      if (b.bottom < -50 || b.top > vh + 50) return;
      var p = (vh * 0.88 - b.top) / (b.height + vh * 0.42);
      p = Math.max(0, Math.min(1, p));
      var nb = Math.round(p * r.mots.length);
      if (nb !== r.n) {
        r.n = nb;
        for (var i = 0; i < r.mots.length; i++) r.mots[i].classList.toggle("on", i < nb);
      }
    });
    effets.flotte.forEach(function (el) {
      if (!bouge || !html.classList.contains("anim-produits")) { el.style.transform = ""; return; }
      var b = el.getBoundingClientRect();
      if (b.bottom < -80 || b.top > vh + 80) return;
      var centre = (b.top + b.height / 2 - vh / 2) / vh;
      el.style.transform = "translate3d(0," + (centre * -26 * k).toFixed(1) + "px,0)";
    });
    effets.zoom.forEach(function (el) {
      if (!bouge) { el.style.removeProperty("--sz"); return; }
      var b = el.getBoundingClientRect();
      if (b.bottom < -50 || b.top > vh + 50) return;
      var p = Math.max(0, Math.min(1, (vh - b.top) / (vh + b.height)));
      el.style.setProperty("--sz", (1.14 - p * 0.14 * Math.min(k, 1.4)).toFixed(4));
    });
  }
  function demande() { if (!attente) { attente = true; requestAnimationFrame(majEffets); } }
  window.addEventListener("scroll", demande, { passive: true });
  window.addEventListener("resize", demande, { passive: true });
  if (mq.addEventListener) mq.addEventListener("change", function () { A.appliquerReglages(reglages); demande(); });
  A.majEffets = demande;
})();
