/* Enregistrement : les commerces dans le navigateur (localStorage), les photos importées dans IndexedDB.
   Les noms commencent par « uupm- » : ils ne touchent jamais aux commerces de l'ancien site démo. */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});

  var CLE = "uupm-boulangerie-v1";
  var CLE_PREFS = "uupm-boulangerie-prefs";
  var BASE = "uupm-boulangerie-images";
  var FORMAT = "site-demo-boulangerie-uupm";

  var lsOk = (function () {
    try { localStorage.setItem("uupm-essai", "1"); localStorage.removeItem("uupm-essai"); return true; } catch (e) { return false; }
  })();
  var memoire = null;

  SD.stockage = {
    disponible: lsOk,
    charger: function () {
      var brut = null;
      if (lsOk) {
        try { brut = JSON.parse(localStorage.getItem(CLE) || "null"); } catch (e) { brut = null; }
      } else if (memoire) {
        brut = JSON.parse(memoire);
      }
      if (!brut || !Array.isArray(brut.commerces) || !brut.commerces.length) {
        var ex = SD.exemples();
        brut = { version: 1, actif: ex[0].id, commerces: ex };
      }
      brut.commerces = brut.commerces.map(SD.normaliser);
      if (!brut.commerces.some(function (c) { return c.id === brut.actif; })) brut.actif = brut.commerces[0].id;
      return brut;
    },
    enregistrer: function (etat) {
      var json = JSON.stringify(etat);
      if (!lsOk) { memoire = json; return { ok: false, raison: "indisponible" }; }
      try { localStorage.setItem(CLE, json); return { ok: true }; } catch (e) { return { ok: false, raison: "plein" }; }
    },
    prefs: function (modif) {
      var p = {};
      if (lsOk) { try { p = JSON.parse(localStorage.getItem(CLE_PREFS) || "{}") || {}; } catch (e) { p = {}; } }
      if (modif) {
        Object.keys(modif).forEach(function (k) { p[k] = modif[k]; });
        if (lsOk) { try { localStorage.setItem(CLE_PREFS, JSON.stringify(p)); } catch (e) { /* rien */ } }
      }
      return p;
    }
  };

  /* ---------------- Photos importées (IndexedDB) ---------------- */
  var dbPromesse = null;
  function db() {
    if (dbPromesse) return dbPromesse;
    dbPromesse = new Promise(function (ok, ko) {
      if (!window.indexedDB) { ko(new Error("IndexedDB absent")); return; }
      var r;
      try { r = indexedDB.open(BASE, 1); } catch (e) { ko(e); return; }
      r.onupgradeneeded = function () {
        var d = r.result;
        if (!d.objectStoreNames.contains("images")) d.createObjectStore("images");
      };
      r.onsuccess = function () { ok(r.result); };
      r.onerror = function () { ko(r.error || new Error("IndexedDB refusé")); };
      r.onblocked = function () { ko(new Error("IndexedDB bloqué")); };
    });
    return dbPromesse;
  }
  function requete(mode, action) {
    return db().then(function (d) {
      return new Promise(function (ok, ko) {
        var t = d.transaction("images", mode);
        var req = action(t.objectStore("images"));
        t.oncomplete = function () { ok(req ? req.result : undefined); };
        t.onerror = function () { ko(t.error); };
        t.onabort = function () { ko(t.error || new Error("annulé")); };
      });
    });
  }

  var urls = {};      // id -> adresse blob: utilisable dans la page
  var infos = {};     // id -> { detouree, type }
  var blobs = {};     // id -> Blob (pour l'aperçu)

  function idDe(src) { return typeof src === "string" && src.indexOf("idb:") === 0 ? src.slice(4) : ""; }

  var I = (SD.images = {
    disponible: !!window.indexedDB,
    idDe: idDe,
    resoudre: function (src) {
      if (!src) return "";
      var id = idDe(src);
      if (id) return urls[id] || "";
      return src;
    },
    enregistrerBlob: function (id, blob, meta) {
      if (urls[id]) { try { URL.revokeObjectURL(urls[id]); } catch (e) { /* rien */ } }
      blobs[id] = blob;
      urls[id] = URL.createObjectURL(blob);
      if (meta) infos[id] = meta;
      return urls[id];
    },
    blobDe: function (id) { return blobs[id] || null; },
    ajouter: function (blob, meta) {
      var id = "img-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      var fiche = { blob: blob, type: blob.type, date: Date.now(), nom: (meta && meta.nom) || "", detouree: !!(meta && meta.detouree), video: !!(meta && meta.video) };
      return requete("readwrite", function (s) { return s.put(fiche, id); })
        .then(function () { I.enregistrerBlob(id, blob, fiche); return id; })
        .catch(function () { I.enregistrerBlob(id, blob, fiche); return id; });
    },
    charger: function (id) {
      if (urls[id]) return Promise.resolve(urls[id]);
      return requete("readonly", function (s) { return s.get(id); })
        .then(function (fiche) {
          if (!fiche || !fiche.blob) return "";
          return I.enregistrerBlob(id, fiche.blob, { detouree: fiche.detouree, video: fiche.video, nom: fiche.nom });
        })
        .catch(function () { return ""; });
    },
    liste: function () {
      return db().then(function (d) {
        return new Promise(function (ok) {
          var res = [];
          var t = d.transaction("images", "readonly");
          var req = t.objectStore("images").openCursor();
          req.onsuccess = function () {
            var cur = req.result;
            if (!cur) return;
            var f = cur.value || {};
            res.push({ id: cur.key, detouree: !!f.detouree, video: !!f.video, nom: f.nom || "", date: f.date || 0, blob: f.blob });
            cur.continue();
          };
          t.oncomplete = function () {
            res.sort(function (a, b) { return b.date - a.date; });
            res.forEach(function (r) { if (!urls[r.id] && r.blob) I.enregistrerBlob(r.id, r.blob, { detouree: r.detouree, video: r.video, nom: r.nom }); });
            ok(res);
          };
          t.onerror = function () { ok(res); };
        });
      }).catch(function () { return []; });
    },
    supprimer: function (id) {
      return requete("readwrite", function (s) { return s.delete(id); }).then(function () {
        if (urls[id]) { try { URL.revokeObjectURL(urls[id]); } catch (e) { /* rien */ } }
        delete urls[id]; delete blobs[id]; delete infos[id];
      });
    },
    /* Toutes les photos « idb: » utilisées par un commerce */
    idsDe: function (c) {
      var ids = [];
      (function parcourir(x) {
        if (!x) return;
        if (typeof x === "string") { var id = idDe(x); if (id && ids.indexOf(id) === -1) ids.push(id); return; }
        if (typeof x !== "object") return;
        if (Array.isArray(x)) { x.forEach(parcourir); return; }
        Object.keys(x).forEach(function (k) { parcourir(x[k]); });
      })(c);
      return ids;
    },
    prechargerCommerce: function (c) {
      var ids = I.idsDe(c).filter(function (id) { return !urls[id]; });
      if (!ids.length) return Promise.resolve();
      return Promise.all(ids.map(I.charger)).then(function () { /* prêt */ });
    },

    /* Réduit une photo du téléphone ou de l'ordinateur avant de la garder (plus légère, plus rapide). */
    preparer: function (fichier, max) {
      max = max || 1600;
      return lireImage(fichier).then(function (img) {
        var w0 = img.naturalWidth || img.width, h0 = img.naturalHeight || img.height;
        var r = Math.min(1, max / Math.max(w0, h0));
        var w = Math.max(1, Math.round(w0 * r)), h = Math.max(1, Math.round(h0 * r));
        var cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        var ctx = cv.getContext("2d");
        ctx.drawImage(img, 0, 0, w, h);
        var transparente = false;
        try {
          var d = ctx.getImageData(0, 0, w, h).data;
          var pas = 4 * Math.max(1, Math.floor((w * h) / 40000));
          for (var i = 3; i < d.length; i += pas) { if (d[i] < 245) { transparente = true; break; } }
        } catch (e) { /* rien */ }
        if (img.__url) URL.revokeObjectURL(img.__url);
        return enBlob(cv, "image/webp", 0.86).then(function (b) {
          if (b && b.type === "image/webp") return b;
          return enBlob(cv, transparente ? "image/png" : "image/jpeg", 0.86);
        }).then(function (blob) {
          return { blob: blob, largeur: w, hauteur: h, detouree: transparente };
        });
      });
    },

    /* ---------- Export et import ---------- */
    exporter: function (commerces) {
      var ids = [];
      commerces.forEach(function (c) { I.idsDe(c).forEach(function (id) { if (ids.indexOf(id) === -1) ids.push(id); }); });
      return Promise.all(ids.map(function (id) {
        return I.charger(id).then(function () {
          var b = blobs[id];
          if (!b) return null;
          return enDataUrl(b).then(function (u) { return [id, { data: u, detouree: !!(infos[id] && infos[id].detouree), video: !!(infos[id] && infos[id].video) }]; });
        });
      })).then(function (paires) {
        var images = {};
        paires.forEach(function (p) { if (p) images[p[0]] = p[1]; });
        return JSON.stringify({ format: FORMAT, version: 1, date: new Date().toISOString(), commerces: commerces, images: images });
      });
    },
    importer: function (texte) {
      var obj;
      try { obj = JSON.parse(texte); } catch (e) { return Promise.reject(new Error("Ce fichier n'est pas un export du site démo.")); }
      var liste = [];
      if (obj && Array.isArray(obj.commerces)) liste = obj.commerces;
      else if (obj && obj.identite) liste = [obj];
      if (!liste.length) return Promise.reject(new Error("Aucun commerce trouvé dans ce fichier."));
      var images = (obj && obj.images) || {};
      var correspondance = {};
      return Promise.all(Object.keys(images).map(function (ancien) {
        var im = images[ancien];
        var blob = dataUrlEnBlob(im && im.data);
        if (!blob) return null;
        return I.ajouter(blob, { detouree: !!im.detouree, video: !!im.video }).then(function (nouveau) { correspondance[ancien] = nouveau; });
      })).then(function () {
        return liste.map(function (c) {
          var json = JSON.stringify(c).replace(/"idb:([^"]+)"/g, function (m, id) {
            return correspondance[id] ? '"idb:' + correspondance[id] + '"' : '""';
          });
          return SD.normaliser(JSON.parse(json));
        });
      });
    }
  });

  SD.telecharger = function (nom, texte, type) {
    var blob = new Blob([texte], { type: type || "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = nom;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
  };

  function lireImage(fichier) {
    return new Promise(function (ok, ko) {
      var url = URL.createObjectURL(fichier);
      var img = new Image();
      img.decoding = "async";
      img.onload = function () { img.__url = url; ok(img); };
      img.onerror = function () { URL.revokeObjectURL(url); ko(new Error("Cette photo n'a pas pu être lue.")); };
      img.src = url;
    });
  }
  function enBlob(cv, type, q) {
    return new Promise(function (ok) {
      try { cv.toBlob(function (b) { ok(b); }, type, q); } catch (e) { ok(null); }
    });
  }
  function enDataUrl(blob) {
    return new Promise(function (ok) {
      var fr = new FileReader();
      fr.onload = function () { ok(fr.result); };
      fr.onerror = function () { ok(""); };
      fr.readAsDataURL(blob);
    });
  }
  function dataUrlEnBlob(u) {
    if (typeof u !== "string") return null;
    var m = /^data:([^;,]+)?(;base64)?,(.*)$/.exec(u);
    if (!m) return null;
    try {
      var bin = m[2] ? atob(m[3]) : decodeURIComponent(m[3]);
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return new Blob([arr], { type: m[1] || "application/octet-stream" });
    } catch (e) { return null; }
  }
})();
