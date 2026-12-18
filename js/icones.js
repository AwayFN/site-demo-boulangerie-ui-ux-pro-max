/* Icônes en SVG (traits fins, même style partout ; le skill interdit les emojis comme icônes). */
(function () {
  "use strict";
  var SD = (window.SD = window.SD || {});
  var I = {
    telephone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.9 2.1z"/>',
    epingle: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
    horloge: '<circle cx="12" cy="12" r="9.5"/><path d="M12 7v5l3.5 2"/>',
    instagram: '<rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><path d="M17.6 6.4h.01"/>',
    facebook: '<path d="M18 2.5h-3a5 5 0 0 0-5 5v3H7v4h3v7h4v-7h3l1-4h-4v-3a1 1 0 0 1 1-1h3z"/>',
    tiktok: '<path d="M14.5 3c.5 2.6 2.2 4.3 5 4.6v3.3c-1.9 0-3.6-.6-5-1.6v6.2A5.6 5.6 0 1 1 8.9 10v3.4a2.3 2.3 0 1 0 2.3 2.3V3z"/>',
    etoile: '<path d="M12 2.8l2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3-4.6-4.5 6.4-.9z"/>',
    fleche: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    fermer: '<path d="M18 6 6 18M6 6l12 12"/>',
    reglages: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    calendrier: '<rect x="3" y="4.5" width="18" height="17" rx="2"/><path d="M16 2.5v4M8 2.5v4M3 10h18"/>',
    camion: '<path d="M1.5 4h13v12h-13zM14.5 8.5H19l3 3V16h-7.5"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
    sac: '<path d="M6 2.5 3.5 6v14a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2V6L18 2.5zM3.5 6h17"/><path d="M15.5 10a3.5 3.5 0 0 1-7 0"/>',
    gateau: '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8M4 16s.6-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1M2 21h20M7 8v3M12 8v3M17 8v3M7 4.5h.01M12 4.5h.01M17 4.5h.01"/>',
    groupe: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    couverts: '<path d="M3 2.5v6.5a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2V2.5M7 2.5v19M21 15V2.5a5 5 0 0 0-5 5v5.5a2 2 0 0 0 2 2h3zm0 0v6.5"/>',
    tasse: '<path d="M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM6 2.5v2M10 2.5v2M14 2.5v2"/>',
    cadeau: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7M7.5 8a2.5 2.5 0 0 1 0-5C9.5 3 12 8 12 8s2.5-5 4.5-5a2.5 2.5 0 0 1 0 5"/>',
    etincelle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9zM19 16v5M16.5 18.5h5"/>',
    enveloppe: '<rect x="2" y="4.5" width="20" height="15" rx="2"/><path d="m22 7-10 6.5L2 7"/>',
    itineraire: '<path d="M3 11l18-8-8 18-2-8z"/>',
    citation: '<path d="M6.5 7.5H10v3.5c0 3-1.4 5-4 6M14.5 7.5H18v3.5c0 3-1.4 5-4 6"/>',
    lien: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7.1-7.1l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7.1 7.1l1.7-1.7"/>',
    info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 16.5v-5M12 7.8h.01"/>',
    haut: '<path d="m18 15-6-6-6 6"/>',
    bas: '<path d="m6 9 6 6 6-6"/>',
    gauche: '<path d="m15 18-6-6 6-6"/>',
    droite: '<path d="m9 18 6-6-6-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    poubelle: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
    copier: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    oeil: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    oeilBarre: '<path d="M9.9 4.2A10 10 0 0 1 12 4c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.2M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M2 2l20 20M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
    televerser: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/>',
    telecharger: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    mobile: '<rect x="6.5" y="2" width="11" height="20" rx="2.2"/><path d="M11 18.5h2"/>',
    tablette: '<rect x="4" y="2" width="16" height="20" rx="2.2"/><path d="M11 18.5h2"/>',
    ordinateur: '<rect x="2" y="3.5" width="20" height="13" rx="2"/><path d="M8 21h8M12 16.5V21"/>',
    lecture: '<path d="M7 4.5l13 7.5-13 7.5z"/>',
    presentation: '<path d="M2 3.5h20M21 3.5V14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3.5M7.5 21.5l4.5-5.5 4.5 5.5"/>',
    verifie: '<path d="M20 6 9 17l-5-5"/>',
    attention: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
    boutique: '<path d="M3 9l1.5-5.5h15L21 9M4 9v11.5h16V9M9.5 20.5v-6h5v6M3 9h18"/>',
    palette: '<path d="M12 21.5a9.5 9.5 0 1 1 9.5-9.5c0 2.7-2.1 3.8-3.8 3.8h-1.9a1.9 1.9 0 0 0-1 3.5c.4.3.6.8.6 1.2 0 .6-.6 1-1.6 1z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10.5" cy="7" r="1"/><circle cx="15.5" cy="7.5" r="1"/>',
    texte: '<path d="M4 7V4h16v3M9 20h6M12 4v16"/>',
    annonce: '<path d="M3 10.5v3a1 1 0 0 0 1 1h3l5 4.5v-14L7 9.5H4a1 1 0 0 0-1 1zM16 9a3.5 3.5 0 0 1 0 6M19 6a7.5 7.5 0 0 1 0 12"/>',
    etiquette: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2.5 12.5V2.5h10l8.1 8.1a2 2 0 0 1 0 2.8z"/><path d="M7.5 7.5h.01"/>',
    couches: '<path d="M12 2.5 2.5 7.2 12 12l9.5-4.8zM2.5 16.8 12 21.5l9.5-4.7M2.5 12 12 16.8l9.5-4.8"/>',
    liste: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    rejouer: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/>'
  };
  var PLEINES = { etoile: true, lecture: true };

  SD.icone = function (nom, classe) {
    var corps = I[nom] || I.info;
    var plein = PLEINES[nom];
    return '<svg class="ic' + (classe ? " " + classe : "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false" ' +
      (plein ? 'fill="currentColor" stroke="none"' : 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"') +
      ">" + corps + "</svg>";
  };
  SD.iconeExiste = function (nom) { return !!I[nom]; };
})();
