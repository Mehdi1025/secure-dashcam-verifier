# RAPPORT DÉTAILLÉ DU PROJET DASHCAM BLACK BOX

## 📋 INFORMATIONS GÉNÉRALES

**Nom du projet :** Dashcam Black Box  
**Type :** POC (Proof of Concept) - Projet Universitaire  
**Version :** 0.0.0  
**Date :** 2025  
**Objectif :** Système de surveillance et vérification d'intégrité pour assurance automobile

---

## 🏗️ ARCHITECTURE GLOBALE

### Stack Technologique

#### Frontend
- **Framework :** React 19.2.0
- **Build Tool :** Vite 7.2.4
- **Styling :** Tailwind CSS 3.4.17
- **Routing :** React Router DOM 7.11.0
- **Cryptographie :** Crypto-JS 4.2.0 (SHA-256)

#### Backend (PaaS)
- **Base de données :** Firebase Firestore
- **Stockage :** Firebase Firestore (images en base64)
- **Analytics :** Firebase Analytics (optionnel)

#### Outils de Développement
- **Linter :** ESLint 9.39.1
- **PostCSS :** 8.5.6
- **Autoprefixer :** 10.4.23

---

## 📁 STRUCTURE DU PROJET

```
dashcam/
├── public/
│   └── vite.svg                    # Logo Vite
├── src/
│   ├── assets/
│   │   └── react.svg               # Logo React
│   ├── hooks/
│   │   ├── useDashcam.js          # Hook principal de gestion caméra
│   │   └── useOfflineStorage.js   # Hook de gestion offline
│   ├── pages/
│   │   ├── Home.jsx               # Page d'accueil
│   │   ├── Conducteur.jsx         # Interface Conducteur (Encodeur)
│   │   └── Assurance.jsx          # Interface Assurance (Décodeur)
│   ├── App.jsx                    # Composant principal + Routing
│   ├── App.css                    # Styles globaux
│   ├── main.jsx                   # Point d'entrée React
│   ├── index.css                  # Styles Tailwind
│   └── firebase.js                # Configuration Firebase
├── .gitignore                     # Fichiers ignorés par Git
├── eslint.config.js               # Configuration ESLint
├── index.html                     # Template HTML
├── package.json                   # Dépendances et scripts
├── package-lock.json              # Lock file des dépendances
├── postcss.config.js              # Configuration PostCSS
├── tailwind.config.js             # Configuration Tailwind CSS
└── vite.config.js                 # Configuration Vite
```

---

## 🔧 FICHIERS PRINCIPAUX ET LEUR CONTENU

### 1. Configuration et Build

#### `package.json`
**Rôle :** Gestion des dépendances et scripts npm

**Scripts disponibles :**
- `npm run dev` : Démarre le serveur de développement Vite
- `npm run build` : Compile le projet pour la production
- `npm run lint` : Vérifie le code avec ESLint
- `npm run preview` : Prévisualise le build de production

**Dépendances principales :**
- `react` & `react-dom` : Framework UI
- `react-router-dom` : Navigation entre pages
- `firebase` : Services Firebase (Firestore, Analytics)
- `crypto-js` : Calcul de hash SHA-256
- `tailwindcss` : Framework CSS utilitaire

#### `vite.config.js`
**Rôle :** Configuration du bundler Vite
- Plugin React activé
- Build optimisé pour React

#### `tailwind.config.js`
**Rôle :** Configuration Tailwind CSS avec thème sombre/futuriste

**Couleurs personnalisées :**
- `dark-bg` : #0a0a0f (Fond principal)
- `dark-card` : #1a1a2e (Cartes)
- `dark-accent` : #16213e (Accents)
- `dark-border` : #0f3460 (Bordures)
- `dark-text` : #eaeaea (Texte)
- `dark-primary` : #00d4ff (Couleur primaire cyan)
- `dark-secondary` : #533483 (Couleur secondaire violet)

#### `postcss.config.js`
**Rôle :** Configuration PostCSS pour Tailwind
- Plugin Tailwind CSS
- Autoprefixer pour compatibilité navigateurs

#### `eslint.config.js`
**Rôle :** Configuration ESLint pour qualité de code
- Règles React Hooks
- Support JSX
- Vérification des variables non utilisées

---

### 2. Configuration Firebase

#### `src/firebase.js`
**Rôle :** Configuration et initialisation Firebase

**Fonctionnalités :**
- Initialisation de l'application Firebase
- Configuration Firestore (base de données)
- Configuration Analytics (optionnel)
- Support des variables d'environnement

**Exports :**
- `db` : Instance Firestore
- `app` : Instance Firebase principale

**Note :** Firebase Storage désactivé (utilisation de Firestore uniquement pour le plan gratuit)

---

### 3. Point d'Entrée

#### `src/main.jsx`
**Rôle :** Point d'entrée de l'application React
- Rendu de l'application dans le DOM
- Mode StrictMode activé pour détecter les problèmes

#### `src/index.css`
**Rôle :** Styles globaux Tailwind
- Import des directives Tailwind (@tailwind base/components/utilities)
- Configuration du body avec thème sombre

#### `index.html`
**Rôle :** Template HTML principal
- Point d'ancrage `<div id="root">`
- Import du script principal

---

### 4. Routing et Navigation

#### `src/App.jsx`
**Rôle :** Configuration du routing avec React Router

**Routes configurées :**
- `/` → Page d'accueil (Home)
- `/conducteur` → Interface Conducteur
- `/assurance` → Interface Assurance

**Fonctionnalités :**
- Navigation SPA (Single Page Application)
- Pas de rechargement de page entre les routes

---

### 5. Pages de l'Application

#### `src/pages/Home.jsx`
**Rôle :** Page d'accueil avec menu de sélection

**Fonctionnalités :**
- Design moderne et futuriste
- Deux cartes de navigation :
  - Interface Conducteur (Encodeur/Transmetteur)
  - Interface Assurance (Décodeur/Vérificateur)
- Design responsive avec Tailwind CSS
- Animations au survol

**Points du barème :**
- Menu de sélection entre les deux interfaces

#### `src/pages/Conducteur.jsx` (20 points)
**Rôle :** Interface Encodeur/Transmetteur - Simulation Dashcam

**Fonctionnalités principales :**

1. **Capture Vidéo** (POINT DU BARÈME)
   - Affichage du flux webcam avec `getUserMedia`
   - Canvas caché pour la capture d'images
   - Détection automatique de l'état de la vidéo

2. **Boucle d'Acquisition** (POINT DU BARÈME)
   - Capture automatique toutes les 2 secondes
   - Conversion en JPEG compressé (80% qualité)
   - Dimensions : 1280x720 pixels

3. **Hachage & Redondance** (POINT DU BARÈME)
   - Calcul SHA-256 de chaque frame
   - Chaîne de blocs : chaque frame référence le hash précédent
   - Première frame : `previousHash = 'genesis'`
   - Stockage : `{ hash_actuel, hash_precedent, timestamp, imageBase64 }`

4. **Transmission PaaS** (POINT DU BARÈME)
   - Envoi des images (base64) vers Firestore
   - Envoi des métadonnées (hashs) vers Firestore
   - Structure : `sessions/{sessionId}/frames/{frameId}`

5. **Gestion Offline** (POINT DU BARÈME)
   - Détection avec `navigator.onLine`
   - Stockage local dans `localStorage` si hors ligne
   - Synchronisation automatique à la reconnexion
   - Conversion blob → base64 pour stockage

6. **Règle des 2 Heures** (POINT DU BARÈME)
   - Vérification périodique (toutes les minutes)
   - Avertissement si > 2h sans déclaration de sinistre
   - Simulation de non-conservation des données

7. **Déclaration de Sinistre** (POINT DU BARÈME)
   - Bouton "Déclarer un sinistre"
   - Mise à jour dans Firestore
   - Empêche la suppression après 2h

**Éléments UI :**
- Indicateur d'état réseau (En ligne/Hors ligne)
- Compteur de frames capturées
- Session ID affiché
- Contrôles d'enregistrement (Démarrer/Arrêter)
- Avertissement règle des 2 heures

#### `src/pages/Assurance.jsx` (20 points)
**Rôle :** Interface Décodeur/Vérificateur - Vérification d'intégrité

**Fonctionnalités principales :**

1. **Visualisation des Sessions** (POINT DU BARÈME)
   - Liste des sessions depuis Firestore
   - Liste des sessions depuis localStorage (mode offline)
   - Affichage : Session ID, Date, Nombre de frames, Statut sinistre
   - Indicateur "📦 Offline" pour les sessions locales

2. **Reconstruction Vidéo** (POINT DU BARÈME)
   - Affichage séquentiel des frames
   - Contrôles de lecture (Play/Pause)
   - Slider pour navigation manuelle
   - Effet "vidéo saccadée" (2 FPS)
   - Affichage du timestamp de chaque frame

3. **Vérification d'Intégrité** (POINT DU BARÈME)
   - Recalcul du hash SHA-256 de chaque image
   - Comparaison avec le hash stocké dans Firestore
   - Vérification de la chaîne :
     - `previousHash` de la frame actuelle == `hash` de la frame précédente
   - Affichage des résultats :
     - ✅ INTÈGRE (vert) : Hash match ET chaîne valide
     - ❌ ALTÉRÉ (rouge) : Hash ne match pas OU chaîne cassée

4. **Détails de Vérification**
   - Pour chaque frame :
     - Hash match : ✓ ou ✗
     - Chaîne valide : ✓ ou ✗
     - Hash attendu vs Hash calculé (si erreur)
     - PreviousHash attendu vs trouvé (si erreur chaîne)

**Éléments UI :**
- Liste des sessions avec sélection
- Zone de visualisation vidéo
- Contrôles de lecture
- Panneau de vérification d'intégrité
- Résumé global (X/Y frames intègres)

---

### 6. Hooks Personnalisés

#### `src/hooks/useDashcam.js`
**Rôle :** Hook principal de gestion de la caméra et de l'enregistrement

**Fonctionnalités :**

1. **Gestion de la Caméra**
   - `startCamera()` : Initialisation avec `getUserMedia`
   - Configuration : 1280x720, facingMode 'user'
   - Attente que la vidéo soit prête avant capture

2. **Capture de Frames**
   - `captureFrame()` : Capture depuis le canvas
   - Vérifications : dimensions valides, stream actif, readyState
   - Conversion en blob JPEG (qualité 80%)

3. **Calcul de Hash**
   - `calculateHash()` : SHA-256 avec Crypto-JS
   - Conversion blob → ArrayBuffer → WordArray → Hash

4. **Gestion de la Chaîne de Hashs**
   - Utilisation de `lastHashRef` (ref React) pour éviter les problèmes de timing
   - Chaque frame référence le hash précédent
   - Première frame : `previousHash = 'genesis'`

5. **Envoi vers Firestore**
   - `sendFrameToFirebase()` : Envoi des frames
   - Conversion blob → base64
   - Vérification taille (< 1 MB pour Firestore)
   - Structure : `sessions/{sessionId}/frames/{frameId}`
   - Données : `{ timestamp, imageBase64, hash, previousHash, status }`

6. **Gestion Offline**
   - Détection avec `navigator.onLine`
   - Écouteurs d'événements `online`/`offline`
   - Basculement automatique vers localStorage
   - Synchronisation à la reconnexion

7. **Boucle d'Acquisition**
   - `processFrame()` : Traitement d'une frame
   - Appel toutes les 2 secondes via `setInterval`
   - Première capture après 1 seconde

8. **Gestion de Session**
   - `startRecording()` : Démarrage d'une nouvelle session
   - Génération d'ID unique : `session_${Date.now()}`
   - Création du document session dans Firestore
   - Réinitialisation des compteurs

9. **Règle des 2 Heures**
   - Vérification périodique (toutes les minutes)
   - Calcul du temps écoulé depuis le début
   - Avertissement si > 2h sans déclaration

10. **Déclaration de Sinistre**
    - `declareAccident()` : Marque la session comme sinistre déclaré
    - Mise à jour dans Firestore
    - Empêche la suppression après 2h

**États gérés :**
- `isRecording` : État d'enregistrement
- `isOnline` : État réseau
- `frameCount` : Nombre de frames capturées
- `sessionId` : ID de la session actuelle
- `accidentDeclared` : Sinistre déclaré ou non

**Refs utilisées :**
- `videoRef` : Référence à l'élément `<video>`
- `canvasRef` : Référence au `<canvas>` de capture
- `streamRef` : Référence au stream média
- `intervalRef` : Référence à l'intervalle de capture
- `lastHashRef` : Référence au dernier hash (pour éviter problèmes de timing)
- `processFrameRef` : Référence à la fonction processFrame

**Retour du hook :**
```javascript
{
  videoRef,
  canvasRef,
  isRecording,
  isOnline,
  frameCount,
  sessionId,
  accidentDeclared,
  startRecording,
  stopRecording,
  declareAccident
}
```

#### `src/hooks/useOfflineStorage.js`
**Rôle :** Gestion du stockage offline avec localStorage

**Fonctionnalités :**

1. **Sauvegarde Offline**
   - `saveFrameOffline()` : Sauvegarde d'une frame en localStorage
   - Conversion blob → base64 pour stockage
   - Clé de stockage : `dashcam_offline_frames`
   - Structure : Array de frames avec métadonnées

2. **Récupération**
   - `getOfflineFrames()` : Récupération des frames stockées
   - Parsing JSON depuis localStorage
   - Retourne un array de frames

3. **Conversion Base64 ↔ Blob**
   - `base64ToBlob()` : Conversion base64 → Blob
   - Utilisé pour la synchronisation

4. **Synchronisation**
   - `syncOfflineFrames()` : Synchronisation vers Firestore
   - Appelée automatiquement à la reconnexion
   - Envoi de toutes les frames offline vers Firestore
   - Vidage du localStorage après synchronisation

5. **Nettoyage**
   - `clearOfflineStorage()` : Suppression des données offline

**Structure des données offline :**
```javascript
{
  blob: "data:image/jpeg;base64,...", // Image en base64
  hash: "abc123...",                   // Hash SHA-256
  previousHash: "def456...",           // Hash précédent
  timestamp: 1766766444589,            // Timestamp
  sessionId: "session_...",            // ID de session
  storedAt: 1766766445000              // Date de stockage
}
```

---

## 🔐 SÉCURITÉ ET INTÉGRITÉ

### Système de Hachage

**Algorithme :** SHA-256 (via Crypto-JS)

**Utilisation :**
- Chaque frame est hashée avant stockage
- Le hash est stocké avec la frame dans Firestore
- Vérification d'intégrité en recalculant le hash

### Chaîne de Blocs (Redondance)

**Principe :**
- Chaque frame référence le hash de la frame précédente
- Première frame : `previousHash = 'genesis'`
- Frame N : `previousHash = hash(Frame N-1)`

**Avantages :**
- Détection de modification/altération
- Détection de suppression de frames
- Traçabilité complète de la séquence

**Vérification :**
- Hash match : Hash calculé == Hash stocké
- Chaîne valide : previousHash == hash de la frame précédente

---

## 📊 STRUCTURE DES DONNÉES FIRESTORE

### Collection `sessions`

**Document :** `{sessionId}` (ex: `session_1766766444589`)

**Champs :**
```javascript
{
  startTime: 1766766444589,        // Timestamp de début
  status: "active",                // Statut de la session
  accidentDeclared: false,         // Sinistre déclaré ou non
  accidentTime: 1766766500000     // Timestamp déclaration (si déclaré)
}
```

### Sous-collection `frames`

**Document :** `{frameId}` (généré automatiquement par Firestore)

**Champs :**
```javascript
{
  timestamp: 1766766446000,        // Timestamp de capture
  imageBase64: "data:image/jpeg;base64,...", // Image en base64
  hash: "1461dcbcdc62bc27...",     // Hash SHA-256 de l'image
  previousHash: "genesis",         // Hash de la frame précédente
  status: "synced",                // Statut de synchronisation
  imageSize: 77894                 // Taille en bytes (optionnel)
}
```

---

## 🎨 DESIGN ET UX

### Thème Sombre/Futuriste

**Palette de couleurs :**
- Fond principal : Noir profond (#0a0a0f)
- Cartes : Bleu foncé (#1a1a2e)
- Accents : Bleu marine (#16213e)
- Bordures : Bleu sombre (#0f3460)
- Texte : Gris clair (#eaeaea)
- Primaire : Cyan (#00d4ff)
- Secondaire : Violet (#533483)

### Responsive Design

- Grid layout adaptatif
- Breakpoints Tailwind (lg:, md:, sm:)
- Navigation mobile-friendly

### Animations

- Transitions au survol
- Indicateurs animés (pulse pour enregistrement)
- Effets de gradient

---

## 🚀 FONCTIONNALITÉS IMPLÉMENTÉES

### ✅ Fonctionnalités Complètes

1. **Capture Vidéo**
   - ✅ Accès webcam avec getUserMedia
   - ✅ Capture automatique toutes les 2 secondes
   - ✅ Compression JPEG (80% qualité)
   - ✅ Dimensions 1280x720

2. **Système de Hachage**
   - ✅ Calcul SHA-256 pour chaque frame
   - ✅ Chaîne de blocs (redondance)
   - ✅ Vérification d'intégrité

3. **Stockage Cloud**
   - ✅ Envoi vers Firestore
   - ✅ Images en base64 (< 1 MB)
   - ✅ Métadonnées complètes

4. **Mode Offline**
   - ✅ Détection automatique
   - ✅ Stockage localStorage
   - ✅ Synchronisation automatique

5. **Interface Conducteur**
   - ✅ Contrôles d'enregistrement
   - ✅ Visualisation vidéo
   - ✅ Statistiques en temps réel
   - ✅ Déclaration de sinistre

6. **Interface Assurance**
   - ✅ Liste des sessions
   - ✅ Reconstruction vidéo
   - ✅ Vérification d'intégrité
   - ✅ Affichage des résultats

7. **Règle des 2 Heures**
   - ✅ Vérification périodique
   - ✅ Avertissement visuel
   - ✅ Protection avec déclaration sinistre

---

## 📝 POINTS DU BARÈME COMMENTÉS

Tous les points du barème sont marqués dans le code avec :
```javascript
// POINT DU BARÈME : Description du point
```

**Répartition :**
- Page Conducteur : 20 points
- Page Assurance : 20 points
- Architecture globale : Points intégrés dans les pages

---

## 🔧 CONFIGURATION ET DÉPLOIEMENT

### Prérequis

- Node.js (version 18+ recommandée)
- npm ou yarn
- Compte Firebase (plan Spark gratuit suffit)

### Installation

```bash
npm install
```

### Configuration Firebase

1. Créer un projet Firebase
2. Activer Firestore Database
3. Configurer les règles Firestore (mode test)
4. Récupérer les credentials
5. Modifier `src/firebase.js` avec vos credentials

### Démarrage

```bash
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

### Build Production

```bash
npm run build
```

Les fichiers seront dans le dossier `dist/`

---

## 📈 STATISTIQUES DU PROJET

- **Lignes de code :** ~2000+
- **Composants React :** 3 pages principales
- **Hooks personnalisés :** 2
- **Fichiers de configuration :** 6
- **Dépendances npm :** 17

---

## 🎯 OBJECTIFS ATTEINTS

✅ Architecture complète avec React + Vite + Tailwind  
✅ Intégration Firebase Firestore  
✅ Capture vidéo avec getUserMedia  
✅ Système de hachage SHA-256  
✅ Chaîne de blocs pour redondance  
✅ Gestion offline avec localStorage  
✅ Synchronisation automatique  
✅ Vérification d'intégrité complète  
✅ Interface utilisateur moderne et intuitive  
✅ Règle des 2 heures implémentée  
✅ Déclaration de sinistre fonctionnelle  

---

## 📚 DOCUMENTATION TECHNIQUE

### Technologies Utilisées

- **React 19** : Framework UI moderne avec hooks
- **Vite** : Build tool ultra-rapide
- **Tailwind CSS** : Framework CSS utilitaire
- **Firebase Firestore** : Base de données NoSQL
- **Crypto-JS** : Bibliothèque de cryptographie
- **React Router** : Navigation SPA

### Patterns Utilisés

- **Custom Hooks** : Logique réutilisable
- **Refs React** : Accès direct au DOM et gestion d'état synchrone
- **State Management** : useState pour état local
- **Event Listeners** : Détection online/offline
- **Async/Await** : Gestion asynchrone

---

## 🐛 GESTION D'ERREURS

### Erreurs Gérées

1. **Erreur caméra** : Message d'erreur si accès refusé
2. **Erreur Firebase** : Basculement automatique en mode offline
3. **Erreur taille** : Vérification avant envoi (< 1 MB)
4. **Erreur réseau** : Détection et stockage local
5. **Timeout** : Timeout de 10s pour Firestore

### Logs de Débogage

- Logs détaillés à chaque étape
- Messages d'erreur explicites
- Codes d'erreur Firebase affichés

---

## 🔄 FLUX DE DONNÉES

### Flux Conducteur (Encodeur)

```
Webcam → Canvas → Blob → Hash SHA-256 → Firestore
                ↓
         localStorage (si offline)
```

### Flux Assurance (Décodeur)

```
Firestore → Frames → Affichage → Recalcul Hash → Comparaison → Résultat
```

---

## 📋 CHECKLIST DE FONCTIONNALITÉS

- [x] Page d'accueil avec menu
- [x] Interface Conducteur complète
- [x] Interface Assurance complète
- [x] Capture vidéo webcam
- [x] Capture automatique (2s)
- [x] Calcul hash SHA-256
- [x] Chaîne de blocs
- [x] Envoi Firestore
- [x] Mode offline
- [x] Synchronisation
- [x] Reconstruction vidéo
- [x] Vérification intégrité
- [x] Règle 2 heures
- [x] Déclaration sinistre
- [x] Design moderne
- [x] Responsive

---

## 🎓 POINTS POUR LE RAPPORT UNIVERSITAIRE

### Points Techniques à Expliquer

1. **Architecture PaaS** : Utilisation de Firebase comme backend
2. **Hachage Cryptographique** : SHA-256 pour intégrité
3. **Chaîne de Blocs** : Redondance et traçabilité
4. **Gestion Offline** : localStorage et synchronisation
5. **WebRTC** : getUserMedia pour accès caméra
6. **React Hooks** : Logique réutilisable et état
7. **Firestore** : Structure NoSQL avec sous-collections

### Points de Démonstration

1. Capture en temps réel
2. Visualisation des hashs
3. Vérification d'intégrité
4. Mode offline fonctionnel
5. Synchronisation automatique

---

## 📞 SUPPORT ET MAINTENANCE

### Problèmes Connus et Solutions

1. **Firebase non configuré** : Bascule automatique en mode offline
2. **Caméra non accessible** : Message d'erreur explicite
3. **Images trop grandes** : Compression automatique
4. **Chaîne de hashs cassée** : Utilisation de refs pour éviter les problèmes de timing

### Améliorations Possibles

- [ ] Compression d'image plus agressive si > 1 MB
- [ ] IndexedDB au lieu de localStorage pour plus de capacité
- [ ] Compression vidéo au lieu d'images individuelles
- [ ] Authentification utilisateur
- [ ] Règles Firestore sécurisées (production)

---

## 📄 LICENCE

Projet universitaire - Usage éducatif

---

**Date de création du rapport :** 2025  
**Dernière mise à jour :** 2025



