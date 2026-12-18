/* Ce qui se passe quand on touche le site : menu, catégories de la carte, photos en grand, en-tête, vidéo. */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});
  var html = document.documentElement;
  var S = (SD.site = {});
  var racine = null;
  var ongletActif = "*";
  var railsPos = {};
  var dernierFocus = null;

  function $(sel, ctx) { return (ctx || racine || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || racine || document).querySelectorAll(sel)); }

  /* ---------- Avant / après chaque rendu ---------- */
  S.avantRendu = function () {
    if (!racine) return;
    $$("[data-rail]").forEach(function (r) { railsPos[r.getAttribute("data-rail")] = r.scrollLeft; });
  };
  S.apresRendu = function (r) {
    racine = r;
    var barre = $("#barre");
    html.classList.toggle("a-barre", !!barre);
    majBarre();
    $$("[data-rail]").forEach(function (rail) {
      var p = railsPos[rail.getAttribute("data-rail")];
      if (p) rail.scrollLeft = p;
    });
    if (ongletActif !== "*" && !$('.onglet[data-cat="' + cssEsc(ongletActif) + '"]')) ongletActif = "*";
    choisirOnglet(ongletActif, false);
    majEntete(true);
    lancerVideos();
  };
  S.reinitialiser = function () { ongletActif = "*"; railsPos = {}; };

  function cssEsc(s) { return window.CSS && CSS.escape ? CSS.escape(s) : String(s).replace(/["\\]/g, "\\$&"); }

  function majBarre() {
    var barre = $("#barre");
    var h = barre && getComputedStyle(barre).display !== "none" ? barre.offsetHeight : 0;
    html.style.setProperty("--barre", h + "px");
  }

  /* ---------- En-tête : transparent sur la photo, plein ensuite ---------- */
  var attente = false;
  function majEntete(instantane) {
    attente = false;
    var e = $("#entete");
    if (!e) return;
    if (instantane === true) e.style.transition = "none";
    var hero = $(".accueil--photo");
    var y = window.scrollY || 0;
    var surPhoto = !!hero && hero.getBoundingClientRect().top >= -2 && hero === $("#contenu > section:first-child") && y < Math.max(40, hero.offsetHeight - e.offsetHeight - 10);
    e.classList.toggle("sur-photo", surPhoto && y < 40);
    e.classList.toggle("est-plein", !(surPhoto && y < 40));
    e.classList.toggle("a-defile", y > 8);
    if (instantane === true) { void e.offsetHeight; e.style.transition = ""; }
  }
  window.addEventListener("scroll", function () { if (!attente) { attente = true; requestAnimationFrame(function () { majEntete(false); }); } }, { passive: true });
  window.addEventListener("resize", function () { majBarre(); placerTrait(false); }, { passive: true });

  /* ---------- Menu téléphone ---------- */
  function ouvrirMenu() {
    var m = $("#menu"), b = $(".entete-menu");
    if (!m) return;
    dernierFocus = document.activeElement;
    m.hidden = false;
    html.classList.add("menu-ouvert");
    if (b) b.setAttribute("aria-expanded", "true");
    requestAnimationFrame(function () { m.classList.add("est-ouvert"); var f = m.querySelector(".menu-fermer"); if (f) f.focus(); });
  }
  function fermerMenu(rendreFocus) {
    var m = $("#menu"), b = $(".entete-menu");
    if (!m || m.hidden) return;
    m.classList.remove("est-ouvert");
    html.classList.remove("menu-ouvert");
    if (b) b.setAttribute("aria-expanded", "false");
    setTimeout(function () { m.hidden = true; }, 260);
    if (rendreFocus !== false && dernierFocus && dernierFocus.focus) dernierFocus.focus();
  }
  S.fermerMenu = fermerMenu;

  /* ---------- Onglets de la carte ---------- */
  function choisirOnglet(cat, animer) {
    var onglets = $$(".onglet");
    if (!onglets.length) return;
    ongletActif = cat;
    onglets.forEach(function (o) { o.setAttribute("aria-selected", o.getAttribute("data-cat") === cat ? "true" : "false"); });
    var montres = [];
    $$(".carte-groupe").forEach(function (g) {
      var on = cat === "*" || g.getAttribute("data-cat") === cat;
      g.hidden = !on;
      if (on) montres = montres.concat($$(".produit", g));
    });
    placerTrait(animer);
    if (animer && SD.anim) SD.anim.entree(montres.slice(0, 12));
  }
  function placerTrait(animer) {
    var actif = $('.onglet[aria-selected="true"]');
    var trait = $(".onglets-trait");
    var zone = $(".onglets");
    if (!actif || !trait || !zone) return;
    trait.style.transition = animer === false ? "none" : "";
    trait.style.width = actif.offsetWidth + "px";
    trait.style.transform = "translateX(" + actif.offsetLeft + "px)";
    var cible = actif.offsetLeft - (zone.clientWidth - actif.offsetWidth) / 2;
    if (animer) zone.scrollTo({ left: Math.max(0, cible), behavior: SD.anim && SD.anim.reduit() ? "auto" : "smooth" });
  }

  /* ---------- Visionneuse photo (glisser pour passer à la suivante) ---------- */
  var vIndex = 0;
  function ouvrirVisionneuse(i) {
    var v = $("#visionneuse");
    if (!v || !SD.app) return;
    var photos = SD.rendu.photosGalerie(SD.app.commerce());
    if (!photos.length) return;
    dernierFocus = document.activeElement;
    var piste = v.querySelector(".visionneuse-piste");
    piste.innerHTML = photos.map(function (p) {
      return '<figure class="visionneuse-diapo"><img src="' + SD.rendu.esc(SD.images.resoudre(p.src)) + '" alt="' + SD.rendu.esc(p.legende || "") + '"></figure>';
    }).join("");
    v.hidden = false;
    html.classList.add("visionneuse-ouverte");
    v.classList.toggle("une-seule", photos.length < 2);
    requestAnimationFrame(function () {
      v.classList.add("est-ouverte");
      piste.scrollLeft = i * piste.clientWidth;
      majLegende(i);
      v.querySelector(".visionneuse-fermer").focus();
    });
    piste.onscroll = function () {
      var j = Math.round(piste.scrollLeft / Math.max(1, piste.clientWidth));
      if (j !== vIndex) majLegende(j);
    };
  }
  function majLegende(i) {
    vIndex = i;
    var v = $("#visionneuse");
    var photos = SD.rendu.photosGalerie(SD.app.commerce());
    var p = photos[i];
    v.querySelector(".visionneuse-legende").textContent = (photos.length > 1 ? (i + 1) + " / " + photos.length : "") + (p && p.legende ? (photos.length > 1 ? " · " : "") + p.legende : "");
  }
  function allerVisionneuse(d) {
    var piste = $(".visionneuse-piste");
    if (!piste) return;
    var n = piste.children.length;
    var j = Math.max(0, Math.min(n - 1, vIndex + d));
    piste.scrollTo({ left: j * piste.clientWidth, behavior: SD.anim && SD.anim.reduit() ? "auto" : "smooth" });
    majLegende(j);
  }
  function fermerVisionneuse() {
    var v = $("#visionneuse");
    if (!v || v.hidden) return;
    v.classList.remove("est-ouverte");
    html.classList.remove("visionneuse-ouverte");
    setTimeout(function () { v.hidden = true; v.querySelector(".visionneuse-piste").innerHTML = ""; }, 220);
    if (dernierFocus && dernierFocus.focus) dernierFocus.focus();
  }

  /* ---------- Vidéo de l'accueil : joue une fois, sans son, puis laisse la photo ---------- */
  function lancerVideos() {
    var v = $(".accueil-video");
    if (!v) return;
    var economie = navigator.connection && navigator.connection.saveData;
    if ((SD.anim && SD.anim.reduit()) || economie) return;
    v.muted = true;
    v.addEventListener("ended", function () { if (v.getAttribute("poster")) v.classList.add("fini"); }, { once: true });
    var p = v.play();
    if (p && p.catch) p.catch(function () { /* lecture refusée : la photo reste */ });
  }

  /* ---------- Clics (un seul écouteur pour tout le site) ---------- */
  document.addEventListener("click", function (e) {
    if (!racine || !racine.contains(e.target)) return;
    var t = e.target;
    var lien = t.closest("a");
    if (html.classList.contains("mode-apercu") && lien) {
      var href = lien.getAttribute("href") || "";
      if (href.charAt(0) !== "#") { e.preventDefault(); return; }
    }
    if (t.closest(".entete-menu")) { ouvrirMenu(); return; }
    if (t.closest(".menu-fermer")) { fermerMenu(); return; }
    if (t.closest(".menu-lien")) { fermerMenu(false); return; }
    var o = t.closest(".onglet");
    if (o) { choisirOnglet(o.getAttribute("data-cat"), true); return; }
    var r = t.closest("[data-aller-cat]");
    if (r) { choisirOnglet(r.getAttribute("data-aller-cat"), true); return; }
    var tu = t.closest("[data-visionneuse]");
    if (tu) { ouvrirVisionneuse(+tu.getAttribute("data-visionneuse")); return; }
    if (t.closest(".visionneuse-fermer")) { fermerVisionneuse(); return; }
    if (t.closest(".visionneuse-prec")) { allerVisionneuse(-1); return; }
    if (t.closest(".visionneuse-suiv")) { allerVisionneuse(1); return; }
    if (t.classList && t.classList.contains("visionneuse-diapo")) { fermerVisionneuse(); return; }
  });

  document.addEventListener("keydown", function (e) {
    if (!racine) return;
    var v = $("#visionneuse");
    if (v && !v.hidden) {
      if (e.key === "Escape") { fermerVisionneuse(); e.preventDefault(); }
      else if (e.key === "ArrowRight") allerVisionneuse(1);
      else if (e.key === "ArrowLeft") allerVisionneuse(-1);
      return;
    }
    var m = $("#menu");
    if (m && !m.hidden && e.key === "Escape") { fermerMenu(); e.preventDefault(); }
    var ong = e.target.closest && e.target.closest(".onglet");
    if (ong && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      var tous = $$(".onglet"), i = tous.indexOf(ong);
      var suiv = tous[(i + (e.key === "ArrowRight" ? 1 : -1) + tous.length) % tous.length];
      suiv.focus();
      choisirOnglet(suiv.getAttribute("data-cat"), true);
      e.preventDefault();
    }
  });

  S.allerA = function (id, doux) {
    var el = id ? document.getElementById(id) : null;
    if (!el) return;
    var y = el.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(html).scrollPaddingTop) || 0);
    window.scrollTo({ top: Math.max(0, y), behavior: doux && !(SD.anim && SD.anim.reduit()) ? "smooth" : "instant" });
  };
})();
