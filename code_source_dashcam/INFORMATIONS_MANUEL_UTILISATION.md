# INFORMATIONS BRUTES POUR MANUEL D'UTILISATION
## Projet Dashcam Black Box - POC Universitaire

---

## 1. INSTALLATION & CONFIGURATION

### 1.1 Prérequis Système

**Système d'exploitation :**
- Windows 10/11, macOS, ou Linux
- Navigateur moderne (Chrome, Firefox, Edge, Safari) avec support WebRTC

**Logiciels requis :**
- **Node.js** : Version 18.0.0 ou supérieure (recommandé : LTS)
  - Vérification : `node --version`
  - Téléchargement : https://nodejs.org/
- **npm** : Inclus avec Node.js (version 9.0.0+)
  - Vérification : `npm --version`
- **Git** (optionnel) : Pour cloner le dépôt

**Matériel requis :**
- Webcam intégrée ou externe (résolution minimale recommandée : 1280x720)
- Connexion Internet (pour Firebase, mais fonctionne en mode offline)
- Minimum 4 GB RAM
- 500 MB d'espace disque libre

### 1.2 Installation des Dépendances

**Commandes exactes :**

```bash
# 1. Naviguer dans le dossier du projet
cd dashcam

# 2. Installer toutes les dépendances npm
npm install

# Durée estimée : 1-3 minutes selon la connexion
# Résultat attendu : Création du dossier node_modules/ avec ~200 MB
```

**Dépendances installées (selon package.json) :**
- `react` ^19.2.0
- `react-dom` ^19.2.0
- `react-router-dom` ^7.11.0
- `firebase` ^12.7.0
- `crypto-js` ^4.2.0
- `tailwindcss` ^3.4.17
- `vite` ^7.2.4
- Et autres dépendances de développement

**Vérification de l'installation :**
```bash
# Vérifier que les dépendances sont installées
npm list --depth=0

# Vérifier que Firebase est installé
npm list firebase
```

### 1.3 Lancement du Projet

**Mode développement :**
```bash
npm run dev
```

**Comportement attendu :**
- Démarrage du serveur Vite
- URL affichée dans le terminal : `http://localhost:5173` (ou port disponible)
- Ouverture automatique du navigateur (selon configuration)
- Hot Module Replacement (HMR) activé : modifications reflétées instantanément

**Mode production (build) :**
```bash
# Compiler le projet
npm run build

# Résultat : Dossier dist/ créé avec fichiers optimisés

# Prévisualiser le build
npm run preview
```

**Autres commandes disponibles :**
```bash
# Vérifier le code avec ESLint
npm run lint
```

### 1.4 Configuration Firebase

**Fichier à modifier :** `src/firebase.js`

**Étapes de configuration :**

1. **Créer un projet Firebase :**
   - Aller sur https://console.firebase.google.com/
   - Cliquer sur "Ajouter un projet"
   - Suivre l'assistant de création

2. **Activer Firestore Database :**
   - Dans Firebase Console > Firestore Database
   - Cliquer sur "Créer une base de données"
   - Choisir "Mode test" (pour développement)
   - Sélectionner une région (ex: europe-west)

3. **Récupérer les credentials :**
   - Firebase Console > Paramètres du projet (icône engrenage)
   - Section "Vos applications" > Ajouter une application web
   - Copier la configuration Firebase (objet `firebaseConfig`)

4. **Modifier `src/firebase.js` :**
   - Remplacer les valeurs dans `firebaseConfig` :
     ```javascript
     const firebaseConfig = {
       apiKey: "VOTRE_API_KEY",              // À remplacer
       authDomain: "votre-projet.firebaseapp.com",  // À remplacer
       projectId: "votre-projet-id",         // À remplacer
       storageBucket: "votre-projet.appspot.com",   // À remplacer
       messagingSenderId: "123456789",       // À remplacer
       appId: "1:123456789:web:abc123",      // À remplacer
       measurementId: "G-XXXXXXXXXX"         // Optionnel, Analytics
     };
     ```

5. **Configurer les règles Firestore (mode test) :**
   - Firebase Console > Firestore Database > Règles
   - Remplacer par :
     ```
     rules_version = '2';
     service cloud.firestore {
       match /databases/{database}/documents {
         match /{document=**} {
           allow read, write: if true;
         }
       }
     }
     ```
   - ⚠️ **ATTENTION** : Ces règles permettent l'accès complet. Pour la production, utiliser des règles sécurisées.

**Clés Firebase à récupérer :**
- `apiKey` : Clé API publique (visible côté client, OK)
- `authDomain` : Domaine d'authentification Firebase
- `projectId` : ID unique du projet Firebase
- `storageBucket` : Bucket de stockage (non utilisé dans ce projet, mais requis dans config)
- `messagingSenderId` : ID pour Firebase Cloud Messaging
- `appId` : Identifiant unique de l'application web
- `measurementId` : ID pour Firebase Analytics (optionnel)

**Vérification de la configuration :**
- Ouvrir la console du navigateur (F12)
- Vérifier qu'il n'y a pas d'erreur Firebase au chargement
- Si erreur "permission-denied" : Vérifier les règles Firestore

---

## 2. GUIDE FONCTIONNEL - CÔTÉ CONDUCTEUR (L'Encodeur)

### 2.1 Accès à l'Interface

**Navigation :**
- Page d'accueil (`/`) : Cliquer sur "Interface Conducteur"
- Ou URL directe : `http://localhost:5173/conducteur`

**Éléments visibles à l'arrivée :**
- Zone vidéo (noire avec message "Caméra inactive")
- Panneau de contrôle à droite
- Indicateur réseau (En ligne/Hors ligne) en haut à droite
- Statistiques (Frames capturées, Session ID, État)

### 2.2 Démarrage d'un Enregistrement

**Procédure exacte :**

1. **Cliquer sur "Démarrer l'enregistrement"**
   - Bouton vert avec icône play dans le panneau de contrôle

2. **Autoriser l'accès à la caméra :**
   - Le navigateur demande la permission d'accéder à la webcam
   - Cliquer sur "Autoriser" ou "Permettre"
   - ⚠️ Si refusé : Le message "Caméra inactive" reste affiché

3. **Attendre l'initialisation :**
   - La vidéo apparaît dans la zone principale (délai : 1-3 secondes)
   - L'indicateur "Enregistrement en cours..." apparaît en haut à gauche (badge rouge)
   - Le compteur "Frames capturées" commence à s'incrémenter

**Ce qui se passe dans le code (`useDashcam.js`) :**
- `startRecording()` est appelé
- `startCamera()` demande l'accès avec `getUserMedia({ video: { width: 1280, height: 720 } })`
- Un ID de session unique est généré : `session_${Date.now()}`
- Un document est créé dans Firestore : `sessions/{sessionId}`
- Un intervalle de 2 secondes est configuré pour capturer les frames
- La première capture a lieu après 1 seconde

**Feedback visuel :**
- Badge rouge "● Enregistrement" dans les statistiques
- Badge rouge "Enregistrement en cours..." sur la vidéo
- Compteur de frames qui s'incrémente toutes les 2 secondes
- Session ID affiché dans les statistiques

### 2.3 Indicateurs Visuels

**Indicateur réseau (En ligne/Hors ligne) :**
- **Position** : En haut à droite de la zone vidéo
- **Vert "En ligne"** : Connexion Internet active, données envoyées vers Firebase
- **Rouge "Hors ligne"** : Pas de connexion, données stockées localement (localStorage)
- **Détection** : Utilise `navigator.onLine` et écouteurs d'événements `online`/`offline`
- **Comportement** : Changement automatique selon l'état réseau

**Compteur de frames :**
- **Position** : Panneau statistiques, première carte
- **Affichage** : Nombre total de frames capturées depuis le début de la session
- **Incrémentation** : Toutes les 2 secondes (fréquence de capture)
- **Reset** : Remis à 0 à chaque nouveau démarrage d'enregistrement

**Session ID :**
- **Position** : Panneau statistiques, deuxième carte
- **Format** : `session_1766766444589` (timestamp Unix)
- **Utilisation** : Identifiant unique pour regrouper toutes les frames d'une session
- **Affichage** : Texte monospace, tronqué si trop long

**État d'enregistrement :**
- **Position** : Panneau statistiques, troisième carte
- **"● Enregistrement"** (vert) : Enregistrement actif
- **"Arrêté"** (gris) : Enregistrement arrêté

**Indicateur vidéo :**
- **"Caméra inactive"** : Overlay gris si la caméra n'est pas accessible ou pas encore initialisée
- **Vidéo visible** : La caméra fonctionne correctement
- **Badge "Enregistrement en cours..."** : Apparaît uniquement si enregistrement actif ET vidéo visible

### 2.4 Fonctionnement du Bouton "Déclarer un sinistre"

**Position :** Panneau de contrôle, sous les boutons Démarrer/Arrêter

**États du bouton :**
1. **Actif (orange)** : Enregistrement en cours ET sinistre non encore déclaré
   - Texte : "Déclarer un sinistre"
   - Icône : Triangle d'avertissement
   - Action : Déclare le sinistre

2. **Désactivé (gris)** : Enregistrement arrêté
   - Texte : "Déclarer un sinistre"
   - Action : Aucune (bouton désactivé)

3. **Confirmé (vert)** : Sinistre déjà déclaré
   - Texte : "Sinistre déclaré"
   - Icône : Coche verte
   - Action : Aucune (bouton désactivé)

**Ce qui se passe dans le code (`useDashcam.js`, fonction `declareAccident`) :**
1. Vérification que l'enregistrement est actif (`isRecording === true`)
2. Vérification que le sinistre n'est pas déjà déclaré (`accidentDeclared === false`)
3. Mise à jour de l'état local : `setAccidentDeclared(true)`
4. Mise à jour dans Firestore : Document `sessions/{sessionId}` avec :
   ```javascript
   {
     accidentDeclared: true,
     accidentTime: Date.now()
   }
   ```
5. Logs dans la console : "🚨 Déclaration de sinistre..."

**Effets de la déclaration :**
- Le bouton devient vert et affiche "Sinistre déclaré"
- La session est marquée comme "sinistre déclaré" dans Firestore
- La règle des 2 heures ne s'applique plus (les données sont conservées)
- Sur la page Assurance, la session affiche "⚠️ Sinistre déclaré"

**Cas d'erreur :**
- Si Firebase n'est pas accessible : La déclaration est enregistrée localement uniquement
- Si pas de sessionId : Avertissement dans la console, déclaration locale uniquement

### 2.5 Gestion de la Coupure Réseau (Mode Offline)

**Détection automatique :**
- Utilise `navigator.onLine` (état initial)
- Écouteurs d'événements : `window.addEventListener('online')` et `window.addEventListener('offline')`
- Mise à jour automatique de l'état `isOnline`

**Feedback visuel lors de la coupure :**
- L'indicateur réseau passe de vert "En ligne" à rouge "Hors ligne"
- Le badge clignote (animation `animate-pulse`)
- Aucun message d'erreur visible (fonctionnement transparent)

**Comportement technique (`useDashcam.js`, fonction `processFrame`) :**
1. Vérification de `isOnline` avant chaque envoi
2. Si `isOnline === false` :
   - La frame est capturée normalement
   - Le hash est calculé
   - La frame est sauvegardée dans `localStorage` via `saveFrameOffline()`
   - La chaîne de hashs est maintenue (previousHash correct)
   - Le compteur de frames s'incrémente
   - Log console : "📦 Mode offline, sauvegarde locale..."

**Stockage offline (`useOfflineStorage.js`) :**
- Clé localStorage : `dashcam_offline_frames`
- Format : Array JSON de frames
- Chaque frame contient :
  ```javascript
  {
    blob: "data:image/jpeg;base64,...",  // Image en base64
    hash: "abc123...",                    // Hash SHA-256
    previousHash: "def456...",            // Hash précédent
    timestamp: 1766766444589,             // Timestamp
    sessionId: "session_...",             // ID de session
    storedAt: 1766766445000               // Date de stockage
  }
  ```

**Synchronisation automatique à la reconnexion :**
- Détection : Événement `online` déclenché par le navigateur
- Action : Appel automatique de `syncOfflineFrames()`
- Processus :
  1. Récupération de toutes les frames depuis localStorage
  2. Filtrage par `sessionId` (seulement la session actuelle)
  3. Envoi vers Firestore une par une
  4. Vidage de localStorage après succès
  5. Log console : "🔄 Synchronisation de X frames vers Firestore..."

**Limites du mode offline :**
- Capacité localStorage : ~5-10 MB selon le navigateur
- Si localStorage plein : Erreur dans la console, frames non sauvegardées
- Pas de limite de nombre de frames (seulement la taille totale)

### 2.6 Règle des 2 Heures

**Affichage :** Panneau jaune d'avertissement dans le panneau de contrôle

**Texte affiché :**
- Titre : "Règle des 2 heures"
- Description : "Les données ne seront pas conservées après 2h sans déclaration de sinistre."

**Fonctionnement technique (`useDashcam.js`, useEffect ligne 450) :**
- Vérification toutes les minutes (intervalle de 60 secondes)
- Calcul : `Date.now() - sessionStartTimeRef.current`
- Condition : Si `elapsed > 2 heures` ET `accidentDeclared === false`
- Action actuelle : Log d'avertissement dans la console uniquement
- ⚠️ **Note** : Dans le code actuel, c'est une simulation. Les données ne sont pas réellement supprimées automatiquement.

**Protection :**
- Si `accidentDeclared === true` : La vérification ne s'exécute pas
- Les données sont conservées indéfiniment si sinistre déclaré

### 2.7 Arrêt de l'Enregistrement

**Procédure :**
1. Cliquer sur "Arrêter l'enregistrement" (bouton rouge)
2. La vidéo continue de s'afficher (caméra toujours active)
3. Les captures s'arrêtent (plus d'incrémentation du compteur)

**Ce qui se passe dans le code (`useDashcam.js`, fonction `stopRecording`) :**
- `clearInterval(intervalRef.current)` : Arrêt de la boucle de capture
- `streamRef.current.getTracks().forEach(track => track.stop())` : Arrêt du stream vidéo
- `setIsRecording(false)` : Mise à jour de l'état
- Les badges "Enregistrement en cours..." disparaissent

**Données conservées :**
- Toutes les frames déjà capturées restent dans Firestore (ou localStorage)
- La session reste accessible sur la page Assurance
- Le Session ID reste affiché (mais ne change plus)

---

## 3. GUIDE FONCTIONNEL - CÔTÉ ASSURANCE (Le Décodeur)

### 3.1 Accès à l'Interface

**Navigation :**
- Page d'accueil (`/`) : Cliquer sur "Interface Assurance"
- Ou URL directe : `http://localhost:5173/assurance`

**Éléments visibles à l'arrivée :**
- Liste des sessions à gauche (vide si aucune session)
- Zone de visualisation vidéo au centre (message "Sélectionnez une session")
- Panneau de vérification d'intégrité en bas

### 3.2 Sélection d'une Session

**Procédure :**
1. Consulter la liste des sessions dans le panneau de gauche
2. Cliquer sur une session (carte avec Session ID, date, nombre de frames)
3. Les frames de la session se chargent automatiquement
4. La première frame s'affiche dans la zone de visualisation

**Informations affichées pour chaque session :**
- **Session ID** : Format `session_1766766444589` (texte monospace, tronqué)
- **Date** : Format localisé (ex: "25/01/2025, 14:30:45")
- **Badge "📦 Offline"** : Si la session est stockée uniquement en localStorage
- **Nombre de frames** : Ex: "15 frame(s)"
- **Badge "⚠️ Sinistre déclaré"** : Si un sinistre a été déclaré

**Tri des sessions :**
- Plus récentes en premier (tri par `startTime` décroissant)
- Sessions Firebase et offline mélangées

**Ce qui se passe dans le code (`Assurance.jsx`, fonction `loadFrames`) :**
1. Vérification si la session est offline (`session.source === 'offline'`)
2. Si offline :
   - Chargement depuis localStorage (`dashcam_offline_frames`)
   - Filtrage par `sessionId`
   - Tri par timestamp croissant
3. Si Firebase :
   - Requête Firestore : `collection(db, 'sessions/{sessionId}/frames')`
   - Tri par `orderBy('timestamp', 'asc')`
   - Tri supplémentaire par code pour garantir l'ordre
4. Mise à jour de l'état `frames`
5. Reset de `currentFrameIndex` à 0
6. Affichage de la première frame

**Indicateurs visuels :**
- Session sélectionnée : Bordure cyan (`border-dark-primary`) et fond légèrement coloré
- Session non sélectionnée : Bordure grise, survol avec bordure cyan

### 3.3 Interprétation des Indicateurs d'Intégrité

**Bouton "Vérifier" :**
- Position : Panneau "Vérification d'Intégrité", en haut à droite
- État : Désactivé si aucune frame chargée
- Action : Lance la vérification complète

**Résumé global (après vérification) :**
- **Carte verte "✅ INTÈGRE"** : Toutes les frames sont intègres
- **Carte rouge "❌ ALTÉRÉ"** : Au moins une frame est altérée
- **Statistique** : "X / Y frames intègres"

**Détails par frame :**
Chaque frame affiche :
- **Numéro** : "Frame 1", "Frame 2", etc.
- **Statut** : "✅ INTÈGRE" (vert) ou "❌ ALTÉRÉ" (rouge)
- **Hash match** : ✓ (vert) ou ✗ (rouge)
- **Chaîne valide** : ✓ (vert) ou ✗ (rouge)
- **Détails d'erreur** (si altérée) :
  - Hash attendu vs Hash calculé (si hash ne match pas)
  - PreviousHash attendu vs Trouvé (si chaîne cassée)

**Critères techniques de vérification (`Assurance.jsx`, fonction `verifyIntegrity`) :**

1. **Recalcul du hash :**
   - Pour chaque frame, téléchargement de l'image (base64 depuis Firestore ou localStorage)
   - Conversion base64 → ArrayBuffer → WordArray
   - Calcul SHA-256 avec Crypto-JS
   - Comparaison avec le hash stocké dans Firestore

2. **Vérification du hash match :**
   - Condition : `calculatedHash === frame.hash`
   - Si vrai : ✓ Hash match
   - Si faux : ✗ Hash match (image modifiée ou corrompue)

3. **Vérification de la chaîne (chainage) :**
   - Variable `previousHash` initialisée à `'genesis'` pour la première frame
   - Pour chaque frame :
     - Comparaison : `frame.previousHash === previousHash`
     - Si vrai : ✓ Chaîne valide
     - Si faux : ✗ Chaîne valide (frame manquante ou ordre incorrect)
   - Mise à jour : `previousHash = frame.hash` pour la frame suivante

4. **Verdict final :**
   - `isIntegre = hashMatch && chainValid`
   - Les deux conditions doivent être vraies pour être "INTÈGRE"

**Exemples d'interprétation :**

**Cas 1 : Frame INTÈGRE**
```
Frame 1 ✅ INTÈGRE
Hash match: ✓
Chaîne valide: ✓
```
- L'image n'a pas été modifiée (hash correct)
- La chaîne est intacte (previousHash = 'genesis' pour la première)

**Cas 2 : Frame ALTÉRÉ - Hash ne match pas**
```
Frame 2 ❌ ALTÉRÉ
Hash match: ✗
Chaîne valide: ✓
Attendu: abc123...
Calculé: def456...
```
- L'image a été modifiée ou corrompue
- La chaîne est correcte (pas de frame manquante avant)

**Cas 3 : Frame ALTÉRÉ - Chaîne cassée**
```
Frame 3 ❌ ALTÉRÉ
Hash match: ✓
Chaîne valide: ✗
Attendu: abc123... (hash de Frame 2)
Trouvé: xyz789... (previousHash stocké)
```
- L'image n'a pas été modifiée (hash correct)
- Mais la chaîne est cassée : une frame précédente manque ou l'ordre est incorrect

**Cas 4 : Frame ALTÉRÉ - Les deux problèmes**
```
Frame 4 ❌ ALTÉRÉ
Hash match: ✗
Chaîne valide: ✗
```
- L'image est modifiée ET la chaîne est cassée

**Temps de vérification :**
- Dépend du nombre de frames
- Environ 1-2 secondes par frame (recalcul du hash)
- Indicateur "Vérification..." pendant le processus

### 3.4 Fonctionnement du Lecteur Vidéo (Simulation Saccadée)

**Contrôles disponibles :**
- **Bouton "▶ Lecture" / "⏸ Pause"** : Démarre/arrête la lecture automatique
- **Bouton "⏮"** : Retour à la première frame
- **Slider** : Navigation manuelle entre les frames
- **Compteur** : "Frame X / Y" affiché sous les boutons

**Fonctionnement de la lecture (`Assurance.jsx`, useEffect ligne 251) :**
- Quand `isPlaying === true` :
  - Intervalle de 500 ms (2 FPS)
  - À chaque tick : `setCurrentFrameIndex(prev => prev + 1)`
  - Arrêt automatique à la dernière frame (`prev >= frames.length - 1`)
- Quand `isPlaying === false` : L'intervalle est nettoyé

**Effet "vidéo saccadée" :**
- Fréquence : 2 FPS (2 frames par seconde)
- Intervalle : 500 ms entre chaque frame
- Comparaison : Vidéo normale = 30 FPS, ici = 2 FPS (15x plus lent)
- Raison : Les frames sont capturées toutes les 2 secondes, donc la lecture à 2 FPS reproduit la vitesse réelle

**Navigation manuelle :**
- Déplacer le slider change `currentFrameIndex`
- La frame correspondante s'affiche immédiatement
- La lecture s'arrête automatiquement si elle était en cours

**Affichage de la frame :**
- Image affichée avec `max-w-full max-h-full object-contain` (proportions conservées)
- Timestamp affiché sous l'image : Format localisé (ex: "25/01/2025, 14:30:45")

**Zone de visualisation :**
- Fond noir
- Centrage de l'image
- Message "Sélectionnez une session" si aucune frame chargée

---

## 4. DÉPANNAGE (TROUBLESHOOTING)

### 4.1 Problèmes d'Installation

**Erreur : `npm ERR! could not determine executable to run`**
- **Cause** : Fichiers de configuration manquants (tailwind.config.js, postcss.config.js)
- **Solution** : Les fichiers sont déjà présents dans le projet. Si erreur, vérifier que vous êtes dans le bon dossier.

**Erreur : `Cannot find module 'react'`**
- **Cause** : Dépendances non installées
- **Solution** : Exécuter `npm install` dans le dossier du projet

**Erreur : Port déjà utilisé**
- **Cause** : Un autre processus utilise le port 5173
- **Solution** : 
  - Arrêter l'autre processus
  - Ou modifier `vite.config.js` pour utiliser un autre port

### 4.2 Problèmes de Caméra

**Message "Caméra inactive" reste affiché**
- **Cause 1** : Permission refusée par l'utilisateur
  - **Solution** : 
    - Aller dans les paramètres du navigateur
    - Autoriser l'accès à la caméra pour le site
    - Recharger la page
- **Cause 2** : Caméra utilisée par une autre application
  - **Solution** : Fermer les autres applications utilisant la caméra (Zoom, Teams, etc.)
- **Cause 3** : Caméra non détectée
  - **Solution** : Vérifier que la caméra est branchée et fonctionne dans d'autres applications
- **Cause 4** : Navigateur ne supporte pas WebRTC
  - **Solution** : Utiliser Chrome, Firefox, Edge, ou Safari récent

**Erreur dans la console : `getUserMedia is not a function`**
- **Cause** : Site non sécurisé (HTTP au lieu de HTTPS)
- **Solution** : 
  - Utiliser `localhost` (toujours considéré comme sécurisé)
  - Ou déployer en HTTPS pour la production

**Caméra démarre mais aucune frame n'est capturée**
- **Cause 1** : Vidéo pas encore prête (`readyState < 2`)
  - **Solution** : Attendre quelques secondes après le démarrage
- **Cause 2** : Dimensions vidéo invalides (0x0)
  - **Solution** : Vérifier que la caméra envoie bien un flux vidéo valide
- **Logs console** : Vérifier les messages "⚠️ Dimensions vidéo invalides" ou "⚠️ Vidéo pas encore prête"

### 4.3 Problèmes Firebase

**Erreur : `permission-denied`**
- **Cause** : Règles Firestore trop restrictives
- **Solution** : 
  1. Aller dans Firebase Console > Firestore Database > Règles
  2. Vérifier que les règles permettent read/write :
     ```
     allow read, write: if true;
     ```
  3. Publier les règles
  4. Recharger la page

**Erreur : `failed-precondition`**
- **Cause** : Firestore Database non activée
- **Solution** : 
  1. Firebase Console > Firestore Database
  2. Cliquer sur "Créer une base de données"
  3. Choisir "Mode test"
  4. Sélectionner une région

**Erreur : `Firebase non configuré (YOUR_PROJECT_ID détecté)`**
- **Cause** : Fichier `firebase.js` contient encore les placeholders
- **Solution** : Remplacer les valeurs dans `firebaseConfig` par vos credentials Firebase

**Erreur : `Timeout Firestore`**
- **Cause** : Connexion lente ou Firestore temporairement indisponible
- **Solution** : 
  - Vérifier la connexion Internet
  - Attendre quelques secondes et réessayer
  - Les frames sont automatiquement sauvegardées en offline en cas d'échec

**Aucune session n'apparaît sur la page Assurance**
- **Cause 1** : Aucune session créée
  - **Solution** : Démarrer un enregistrement sur la page Conducteur
- **Cause 2** : Firestore non configuré
  - **Solution** : Vérifier la configuration Firebase
- **Cause 3** : Règles Firestore bloquent la lecture
  - **Solution** : Vérifier les règles Firestore (voir erreur `permission-denied`)

### 4.4 Problèmes de Stockage

**Erreur : `Image trop grande pour Firestore`**
- **Cause** : Image > 1 MB (limite Firestore par document)
- **Solution** : 
  - Le code compresse déjà à 80% (JPEG quality 0.8)
  - Si erreur persistante, réduire la résolution dans `useDashcam.js` :
    ```javascript
    video: { width: 640, height: 360 } // Au lieu de 1280x720
    ```

**Erreur : `QuotaExceededError` (localStorage plein)**
- **Cause** : localStorage a atteint sa limite (~5-10 MB)
- **Solution** : 
  - Vider localStorage : Console navigateur > `localStorage.clear()`
  - Ou synchroniser les données offline vers Firebase
  - Ou réduire la fréquence de capture (modifier l'intervalle de 2000ms à 5000ms)

**Frames offline ne se synchronisent pas**
- **Cause 1** : Pas de sessionId
  - **Solution** : Démarrer un nouvel enregistrement pour avoir un sessionId
- **Cause 2** : Erreur Firebase lors de la synchronisation
  - **Solution** : Vérifier la console pour les erreurs Firebase
  - Les frames restent dans localStorage jusqu'à synchronisation réussie

### 4.5 Problèmes d'Intégrité

**Toutes les frames affichent "❌ ALTÉRÉ"**
- **Cause 1** : Hash ne match pas (images modifiées)
  - **Vérification** : Regarder les détails "Hash match: ✗"
  - **Solution** : Vérifier que les images n'ont pas été modifiées manuellement dans Firestore
- **Cause 2** : Chaîne cassée (frames manquantes)
  - **Vérification** : Regarder les détails "Chaîne valide: ✗"
  - **Solution** : Vérifier qu'aucune frame n'a été supprimée dans Firestore

**Première frame affiche "Chaîne valide: ✗" avec "Attendu: genesis"**
- **Cause** : La première frame chargée n'est pas vraiment la première (frames manquantes avant)
  - **Solution** : Vérifier dans Firestore qu'il n'y a pas de frames avec un timestamp antérieur
  - Ou supprimer la session et recommencer un enregistrement

**Hash match: ✓ mais Chaîne valide: ✗**
- **Cause** : Les images sont intactes mais l'ordre des frames est incorrect ou des frames manquent
  - **Solution** : Vérifier le tri par timestamp dans Firestore
  - Le code fait déjà un tri supplémentaire, mais vérifier manuellement si nécessaire

### 4.6 Problèmes de Performance

**L'application est lente**
- **Cause 1** : Trop de frames chargées
  - **Solution** : Limiter le nombre de frames par session (ex: arrêter après 30 minutes)
- **Cause 2** : Images trop grandes
  - **Solution** : Réduire la résolution de capture (voir section Stockage)

**La vérification d'intégrité prend trop de temps**
- **Cause** : Nombre élevé de frames (recalcul du hash pour chaque frame)
  - **Solution** : Attendre la fin de la vérification (indicateur "Vérification...")
  - Temps estimé : 1-2 secondes par frame

### 4.7 Problèmes de Navigation

**Les routes ne fonctionnent pas (404)**
- **Cause** : Configuration Vite incorrecte ou build en production
- **Solution** : 
  - En développement : Utiliser `npm run dev`
  - En production : Configurer le serveur pour rediriger toutes les routes vers `index.html`

**Page blanche au chargement**
- **Cause** : Erreur JavaScript non gérée
- **Solution** : 
  1. Ouvrir la console (F12)
  2. Vérifier les erreurs affichées
  3. Vérifier que toutes les dépendances sont installées (`npm install`)

---

## 5. INFORMATIONS TECHNIQUES SUPPLÉMENTAIRES

### 5.1 Structure des Données Firestore

**Collection `sessions` :**
```
sessions/
  └── {sessionId}/
      ├── startTime: number (timestamp)
      ├── status: string ('active' | 'stopped')
      ├── accidentDeclared: boolean
      └── accidentTime: number (timestamp, si déclaré)
```

**Sous-collection `frames` :**
```
sessions/{sessionId}/frames/
  └── {frameId}/
      ├── timestamp: number (timestamp)
      ├── imageBase64: string (data:image/jpeg;base64,...)
      ├── hash: string (SHA-256)
      ├── previousHash: string ('genesis' pour la première)
      ├── status: string ('synced' | 'pending')
      └── imageSize: number (bytes, optionnel)
```

### 5.2 Format localStorage

**Clé :** `dashcam_offline_frames`

**Valeur :** Array JSON de frames
```json
[
  {
    "blob": "data:image/jpeg;base64,/9j/4AAQ...",
    "hash": "1461dcbcdc62bc27...",
    "previousHash": "genesis",
    "timestamp": 1766766444589,
    "sessionId": "session_1766766444589",
    "storedAt": 1766766445000
  }
]
```

### 5.3 Algorithme de Hachage

- **Algorithme** : SHA-256 (via Crypto-JS)
- **Entrée** : ArrayBuffer de l'image (blob converti)
- **Sortie** : String hexadécimale (64 caractères)
- **Exemple** : `1461dcbcdc62bc27a8f8e8c8d8e8f8a8b8c8d8e8f8a8b8c8d8e8f8a8b8c8d8e8f8`

### 5.4 Fréquences et Intervalles

- **Capture de frames** : Toutes les 2 secondes (2000 ms)
- **Première capture** : Après 1 seconde du démarrage
- **Vérification 2 heures** : Toutes les 60 secondes
- **Lecture vidéo** : 2 FPS (500 ms entre frames)
- **Timeout Firestore** : 10 secondes

### 5.5 Limites Techniques

- **Taille max image Firestore** : 1 MB par document
- **Capacité localStorage** : ~5-10 MB (selon navigateur)
- **Résolution capture** : 1280x720 pixels
- **Qualité JPEG** : 80% (0.8)
- **Format image** : JPEG

---

**Fin du document - Informations brutes pour manuel d'utilisation**



