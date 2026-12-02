# PLAN.md — Quotes App (Next.js + Framer Motion)

## 1. Objectif

Une app plein écran, minimaliste, qui affiche en boucle des citations inspirantes :

- **Slide impaire** : photo du profil à **gauche**, citation à **droite**
- **Slide paire** : citation à **gauche**, photo du profil à **droite**
- Les mots de la citation apparaissent **un par un** (pas en un seul bloc), la slide dure **6 s**, puis transition fluide vers la suivante.
- Les données viennent d'un fichier `quotes.json` : **un profil par personne** (ex. Warren Buffett), chacun avec plusieurs citations.

## 2. Stack

| Besoin | Choix |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Style | Tailwind CSS |
| Animation | framer-motion |
| Polices | `next/font/google` (auto-hébergées, zéro layout shift) |
| Images | `next/image` + fichiers dans `public/profiles/` |

## 3. Typographie

- **Citations : Playfair Display** (italique pour l'emphase) — serif éditorial, élégant, très lisible en grand corps, parfait pour du texte inspirant.
- **Nom / métadonnées : Inter** — sans-serif neutre, contraste net avec le serif.
- Alternative plus moderne/chaleureuse : **Fraunces** (quotes) + **DM Sans** (méta).

Échelle suggérée : quote `text-3xl md:text-5xl leading-tight`, nom `text-sm uppercase tracking-[0.2em]`.

## 4. Structure du projet

```
quotes-app/
├─ PLAN.md
├─ public/
│  └─ profiles/
│     └─ warren-buffett.jpg
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx          # fonts + fond global
│  │  ├─ page.tsx            # monte <QuoteShowcase />
│  │  └─ globals.css
│  ├─ components/
│  │  ├─ QuoteShowcase.tsx   # boucle de slides + AnimatePresence
│  │  ├─ Slide.tsx           # layout gauche/droite selon l'index
│  │  ├─ ProfileImage.tsx    # image + animation d'entrée
│  │  └─ AnimatedQuote.tsx   # animation mot par mot
│  ├─ data/
│  │  └─ quotes.json
│  └─ lib/
│     ├─ quotes.ts           # flatten profils -> slides
│     └─ types.ts
```

## 5. Modèle de données (`quotes.json`)

```json
{
  "profiles": [
    {
      "id": "warren-buffett",
      "name": "Warren Buffett",
      "role": "Investisseur, Berkshire Hathaway",
      "image": "/profiles/warren-buffett.jpg",
      "quotes": [
        { "text": "Le risque vient de ne pas savoir ce que l'on fait." },
        { "text": "Sois avide quand les autres ont peur, et prudent quand les autres sont avides." }
      ]
    }
  ]
}
```

`lib/quotes.ts` aplatit en slides :

```ts
export type Slide = { profileId: string; name: string; role: string; image: string; text: string };
```

Ordre : on alterne les profils (ou on enchaîne toutes les citations d'un profil) — à choisir (voir §9).

## 6. Logique d'alternance

```ts
const isImageLeft = index % 2 === 0;
// flex-row si image à gauche, flex-row-reverse sinon
```

Les directions d'animation suivent le côté : l'élément à gauche entre depuis la gauche, celui à droite depuis la droite.

## 7. Animations (Framer Motion)

**Timeline d'une slide (6 s au total)**

| Temps | Événement |
|---|---|
| 0.0 – 0.8 s | Image : fade + léger scale (0.96 → 1) + slide latéral |
| 0.4 – 4.4 s | Citation : mots révélés un par un (stagger) |
| 4.4 – 5.4 s | Nom du profil : fade-up |
| 5.4 – 6.0 s | Sortie : fade-out de la slide |
| 6.0 s | Slide suivante |

**Mot par mot**

- Découper `text.split(" ")` → un `<motion.span>` par mot (`inline-block`, `mr-[0.25em]`).
- Parent en `variants` avec `staggerChildren = 4 / nbMots` pour que la révélation tienne toujours dans ~4 s, quelle que soit la longueur.
- Enfant : `opacity 0 → 1`, `y 16 → 0`, `filter: blur(6px) → blur(0)`, easing `[0.22, 1, 0.36, 1]`.
- Option : mot-clé en italique/couleur accent.

**Transitions entre slides**

- `AnimatePresence mode="wait"` avec `key={slide.id}`.
- Boucle via `setInterval` / `setTimeout` de 6000 ms, nettoyée dans le `useEffect`.
- Respect de `prefers-reduced-motion` (`useReducedMotion`) : fade simple, sans stagger.

## 8. Étapes de réalisation

1. [ ] Init projet (commandes du README / chat)
2. [ ] Configurer les polices dans `layout.tsx`
3. [ ] Créer `types.ts`, `quotes.json` (1 profil, 3 citations) et `quotes.ts`
4. [ ] `AnimatedQuote` : animation mot par mot
5. [ ] `ProfileImage` : entrée de l'image
6. [ ] `Slide` : layout alterné gauche/droite
7. [ ] `QuoteShowcase` : boucle 6 s + `AnimatePresence`
8. [ ] Responsive : sur mobile, image au-dessus, citation en dessous (alternance conservée en desktop)
9. [ ] Polish : fond subtil, barre de progression 6 s, reduced-motion
10. [ ] Ajouter 2–3 profils supplémentaires
11. [ ] Déploiement Vercel

## 9. Décisions à trancher

- Ordre des slides : **entrelacer les profils** (Buffett → Munger → Jobs…) ou **grouper** par personne ?
- Boucle infinie ou pause/contrôles (flèches, espace) ?
- Mode aléatoire (shuffle) au chargement ?
- Fond : couleur unie, dégradé, ou flou de la photo en arrière-plan ?

## 10. Bonus possibles

- Barre de progression sous la slide (6 s linéaire)
- Navigation clavier ← →
- Page `/profile/[id]` listant toutes les citations d'une personne
- Génération d'image OG par citation pour partage sur X
