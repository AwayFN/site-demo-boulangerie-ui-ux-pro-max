# Site démo boulangerie : ce qui remplace MASTER.md

Ce fichier passe avant `MASTER.md` (méthode du skill ui-ux-pro-max : MASTER = base, pages = adaptations).
`MASTER.md` est la proposition brute du skill pour « Bakery/Cafe ». Les choix ci-dessous l'adaptent
aux règles du propriétaire, qui passent toujours avant les propositions du skill.

## Pris dans le skill
- **Produit « Bakery/Cafe »** : style « Vibrant & Block-based + Soft UI Evolution », style secondaire
  « Motion-Driven », mise en page « Hero-Centric + Conversion », couleurs « brun chaud + fond clair +
  accent appétissant ».
- **Mise en page** : « Hero + Testimonials + CTA » (le skill n'a pas de modèle « commerce local ») :
  grande photo d'accueil, boutons d'action toujours accessibles (barre fixe en bas sur téléphone),
  avis clients avant l'appel final (« la preuve sociale avant le bouton »).
- **Polices** : paire « Restaurant Menu » : Playfair Display (titres), Playfair Display SC
  (petits titres de la carte), Karla (textes). Les autres paires du panneau viennent aussi du skill
  (Classic Elegant, Luxury Minimalist, Luxury Serif, Editorial Classic, Indie/Craft,
  Handwritten Charm, Modern Professional, Startup Bold, Playful Creative).
- **Effets** : grands espaces entre les parties (48 px et plus), grosses lettres, défilement
  aimanté pour les rails de produits, survol avec changement de couleur (souris seulement),
  transitions de 200 à 300 ms, ombres douces (Soft UI).
- **Animations** : réglages du skill (« Motion » 6/10, niveau Standard) : apparitions au défilement
  (Intersection Observer), en cascade (décalage de 60 à 80 ms), uniquement `transform` et `opacity`.
  Les 4 packs reprennent les 4 niveaux du skill :
  - Minimal premium = « Subtle » (12 px, 350 ms, power1.out) ;
  - Artisanal doux = « Standard » (24 px, 500 ms, power2.out, décalage 80 ms) ;
  - Énergique moderne = « Stagger List » (échelle 0,92, 16 px, 400 ms, back.out(1.4), décalage 60 ms) ;
  - Luxe pâtisserie = « Complex » (expo.out, 700 ms, photos qui se dévoilent comme un rideau).
- **À éviter (skill)** : photos de nourriture ratées, horaires cachés (l'état « Ouvert / Fermé » et
  les horaires du jour sont visibles dès l'accueil).
- **Contrôles avant livraison (skill)** : icônes en SVG (aucun emoji), contraste 4,5:1, focus visible
  au clavier, cibles tactiles de 44 px et 8 px d'écart, `prefers-reduced-motion` respecté,
  aucun défilement de côté, essais à 360, 390, 768, 1024 et 1440 px.

## Changé à cause des règles du propriétaire
- **Couleurs** : pas de jaune crème `#FEF3C7` ni d'orange `#B45309` (« fond crème partout » et
  « orange vif » refusés le 18/12/2026). Palette **fermée de 6 couleurs** : fond, surface, texte,
  accent, texte sur l'accent (calculé noir ou blanc), bordure. L'accent du skill `#92400E` est gardé.
  Palette « Fournil » par défaut : fond `#FFFCF7`, surface `#F4EBDF`, texte `#2A1B12`,
  accent `#92400E`, bordure `#E5D5C2`, texte sur l'accent `#FFFFFF`.
- **Pas de couleurs par étape** (rouge, orange, vert du modèle « Funnel ») : hors palette.
- **Rien ne bouge tout seul en boucle** : pas de motifs animés sans fin, pas de bandeau qui défile,
  pas de carrousel automatique, pas de vidéo en boucle.
- **Un seul titre énorme** (l'accueil). Petits titres de la carte en petites capitales, pas en
  majuscules grasses et serrées.
- **Pas de cartes arrondies toutes identiques ni de boutons en pilule** : arrondi de 6 px par défaut,
  réglable dans le panneau.
- **Téléphone d'abord** : si un effet gêne le téléphone, il est retiré.
