# ikho — Portail Web Radio & Gestionnaire de Flux

Portail radio web haute fidélité développé avec **Next.js 16 (App Router, Turbopack)**, **React 19**, **React Compiler (`babel-plugin-react-compiler`)**, **TypeScript 5 strict**, **Tailwind CSS v4**, **Zustand v5**, **Recharts v3**, **hls.js** et **jsPDF**.

---

## Fonctionnalités Clés (v1)

- **Catalogue embarqué (~24 stations)** : Bouquet Radio France (FIP + déclinaisons, France Inter, France Culture, France Musique, Mouv'), Radio Nova, TSF Jazz, Radio Meuh, SomaFM (Groove Salad, DEF CON, Drone Zone, Secret Agent, Lush), KEXP Seattle, Radio Swiss Jazz/Classic, Radio Paradise (320 kbps AAC), Nightride FM.
- **Ajout & Édition de flux personnalisés** :
  - Détection automatique du codec (`MP3`, `AAC`, `HLS .m3u8`, `Ogg`) à partir de l'URL.
  - **Testeur de flux en direct** intégré dans la modale d'ajout avant sauvegarde.
  - Persistance locale automatique dans le navigateur via **Zustand v5 `persist` (`localStorage`)**.
- **Moteur Audio Hybride & Analyseur Spectral** :
  - Support natif HTML5 `<audio>` + **`hls.js`** pour les flux `.m3u8`.
  - Visualiseur spectral 60fps sur `<canvas>` via **Web Audio API (`AnalyserNode`)** avec **fallback automatique sans CORS** (aucune coupure de son sur les serveurs Icecast dépourvus d'en-tête `Access-Control-Allow-Origin`).
- **Import / Export local** :
  - **Export `.m3u8`** (compatible VLC, Apple Music, foobar2000) : flux personnalisés, favoris ou catalogue complet avec métadonnées `#EXTINF`.
  - **Import `.m3u` / `.m3u8`** par fichier ou copier-coller.
  - **Export `.PDF`** via `jsPDF` : catalogue complet des stations et bilan analytique d'écoute.
- **Dashboard Analytique (`Recharts v3`)** :
  - Suivi automatique du temps d'écoute par station, par genre musical et par tranche horaire (00h–23h).
- **Ergonomie & Raccourcis** :
  - Intégration **Navigator Media Session API** (contrôles multimédia OS / clavier / écran verrouillé).
  - Raccourcis clavier : `Espace` (Lecture/Pause), `←` / `→` (Station précédente/suivante), `↑` / `↓` (Volume), `M` (Muet).

---

## Démarrage Rapide

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement (Turbopack)
npm run dev

# Vérifier le typage TypeScript strict
npm run typecheck

# Compiler pour la production (avec React Compiler actif)
npm run build
```

---

## Enrichir le Catalogue Embarqué (Développeur)

Pour ajouter des radios par défaut dans le code source de l'application, éditez le fichier [`src/data/default-stations.ts`](./src/data/default-stations.ts) en respectant l'interface `RadioStation` définie dans [`src/types/radio.ts`](./src/types/radio.ts).
