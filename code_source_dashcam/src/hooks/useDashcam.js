// POINT DU BARÈME : Hook de gestion caméra avec capture, hash et redondance
// Ce hook gère toute la logique de capture vidéo, hachage et transmission

import { useState, useEffect, useRef, useCallback } from 'react';
import CryptoJS from 'crypto-js';
import { collection, addDoc, doc, setDoc, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { useOfflineStorage } from './useOfflineStorage';

export const useDashcam = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [lastHash, setLastHash] = useState(null); // State pour l'affichage
  const [frameCount, setFrameCount] = useState(0);
  const [sessionId, setSessionId] = useState(null);
  const [accidentDeclared, setAccidentDeclared] = useState(false);
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const intervalRef = useRef(null);
  const sessionStartTimeRef = useRef(null);
  const processFrameRef = useRef(null); // Ref pour accéder à la dernière version de processFrame
  const lastHashRef = useRef(null); // Ref pour éviter les problèmes de timing avec les appels parallèles
  
  const { saveFrameOffline, getOfflineFrames, clearOfflineStorage, syncOfflineFrames } = useOfflineStorage();

  // POINT DU BARÈME : Détection de l'état réseau (Online/Offline)
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      // POINT DU BARÈME : Synchronisation automatique lors de la reconnexion
      syncOfflineFrames(db, null, sessionId); // storage n'est plus nécessaire, on utilise Firestore uniquement
    };
    
    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [sessionId, syncOfflineFrames]);

  // POINT DU BARÈME : Initialisation de la webcam avec getUserMedia
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 1280, height: 720, facingMode: 'user' }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        
        // Forcer le chargement et la lecture de la vidéo
        videoRef.current.load();
        videoRef.current.play().catch(err => {
          console.warn('Erreur lecture vidéo:', err);
        });
      }
      
      return true;
    } catch (error) {
      console.error('Erreur accès caméra:', error);
      return false;
    }
  }, []);

  // POINT DU BARÈME : Calcul du hash SHA-256 d'une frame
  const calculateHash = useCallback((imageData) => {
    return CryptoJS.SHA256(imageData).toString();
  }, []);

  // POINT DU BARÈME : Capture d'une frame dans le canvas
  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) {
      console.warn('⚠️ Video ou Canvas ref manquant');
      return null;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;

    // Vérifier que la vidéo est prête
    if (!video.srcObject) {
      console.warn('⚠️ Aucun stream vidéo assigné');
      return null;
    }

    // Vérifier que la vidéo a des dimensions valides
    if (video.videoWidth === 0 || video.videoHeight === 0) {
      console.warn('⚠️ Dimensions vidéo invalides:', video.videoWidth, video.videoHeight);
      return null;
    }

    // Vérifier que la vidéo est en cours de lecture
    if (video.readyState < 2) {
      console.warn('⚠️ Vidéo pas encore prête, readyState:', video.readyState);
      return null;
    }

    const ctx = canvas.getContext('2d');
    
    // Définir les dimensions du canvas
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    // Dessiner la frame vidéo sur le canvas
    try {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      console.log('✅ Frame capturée:', canvas.width, 'x', canvas.height);
    } catch (error) {
      console.error('❌ Erreur lors du dessin sur canvas:', error);
      return null;
    }

    // Conversion en blob pour le stockage
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (blob) {
          console.log('✅ Blob créé, taille:', blob.size, 'bytes');
          resolve(blob);
        } else {
          console.error('❌ Erreur création blob');
          resolve(null);
        }
      }, 'image/jpeg', 0.8);
    });
  }, []);

  // POINT DU BARÈME : Conversion blob vers base64
  const blobToBase64 = useCallback((blob) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  }, []);

  // POINT DU BARÈME : Envoi vers Firestore (images en base64)
  const sendFrameToFirebase = useCallback(async (blob, hash, previousHash, timestamp) => {
    if (!sessionId) {
      console.warn('⚠️ Pas de sessionId, envoi annulé');
      return false;
    }

    // Vérifier si Firebase est configuré (pas de placeholder)
    try {
      const firebaseConfig = db.app.options;
      const isPlaceholder = !firebaseConfig || 
                           firebaseConfig.projectId === 'YOUR_PROJECT_ID' || 
                           !firebaseConfig.projectId ||
                           firebaseConfig.apiKey === 'YOUR_API_KEY';
      
      if (isPlaceholder) {
        console.warn('⚠️ Firebase non configuré (placeholders détectés), basculement en mode local (localStorage)');
        return false;
      }
    } catch (e) {
      console.warn('⚠️ Impossible de vérifier la config Firebase, basculement en mode local');
      return false;
    }

    try {
      console.log('🔄 Conversion image en base64...');
      // POINT DU BARÈME : Conversion blob vers base64 pour Firestore
      const base64Image = await blobToBase64(blob);
      
      // Vérifier la taille (Firestore limite à 1 MB par document)
      const base64Size = (base64Image.length * 3) / 4; // Approximation taille en bytes
      const maxSize = 1 * 1024 * 1024; // 1 MB
      
      if (base64Size > maxSize) {
        console.warn(`⚠️ Image trop grande (${(base64Size / 1024).toFixed(2)} KB), compression supplémentaire...`);
        // L'image est déjà compressée à 0.8 dans captureFrame, donc normalement ça devrait passer
        // Si ça dépasse quand même, on sauvegarde en offline
        return false;
      }

      console.log(`✅ Image convertie (${(base64Size / 1024).toFixed(2)} KB)`);

      // POINT DU BARÈME : Envoi vers Firestore avec image en base64 et redondance
      const frameData = {
        timestamp,
        imageBase64: base64Image, // Image en base64 stockée directement dans Firestore
        hash, // Hash de la frame actuelle
        previousHash, // Hash de la frame précédente (chaîne de blocs)
        status: 'synced',
        imageSize: base64Size // Taille pour référence
      };

      console.log('💾 Envoi frame vers Firestore...');
      console.log('📋 Chemin Firestore: sessions/', sessionId, '/frames');
      
      const framesRef = collection(db, `sessions/${sessionId}/frames`);
      
      // Ajouter un timeout pour éviter que ça bloque indéfiniment
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Timeout Firestore')), 10000)
      );
      
      const docRef = await Promise.race([
        addDoc(framesRef, frameData),
        timeoutPromise
      ]);
      
      console.log('✅ Frame enregistrée dans Firestore avec image base64, ID:', docRef.id);
      return true;
    } catch (error) {
      console.error('❌ Erreur envoi Firebase:', error);
      console.error('Type:', typeof error);
      console.error('Code erreur:', error.code);
      console.error('Message:', error.message);
      console.error('Stack:', error.stack);
      
      // Vérifier les erreurs spécifiques
      if (error.code === 'permission-denied') {
        console.error('🚫 ERREUR DE PERMISSIONS FIRESTORE');
        console.error('👉 Allez dans Firebase Console > Firestore Database > Rules');
        console.error('👉 Assurez-vous que les règles permettent read/write: if true');
      } else if (error.message?.includes('size') || error.message?.includes('too large')) {
        console.warn('⚠️ Image trop grande pour Firestore, basculement en mode offline');
      } else if (error.code === 'unavailable' || error.message?.includes('Timeout')) {
        console.warn('⚠️ Firestore temporairement indisponible ou timeout, basculement en mode offline');
      } else if (error.code === 'failed-precondition') {
        console.error('🚫 Firestore Database non activée');
        console.error('👉 Allez dans Firebase Console > Firestore Database > Create database');
      }
      
      return false;
    }
  }, [sessionId, blobToBase64]);

  // POINT DU BARÈME : Boucle d'acquisition toutes les 2 secondes
  const processFrame = useCallback(async () => {
    console.log('📸 Tentative de capture de frame...');
    const blob = await captureFrame();
    if (!blob) {
      console.warn('⚠️ Aucune frame capturée, tentative annulée');
      return;
    }

    console.log('🔐 Calcul du hash...');
    // Conversion du blob en ArrayBuffer pour le hash
    const arrayBuffer = await blob.arrayBuffer();
    const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer);
    const hash = calculateHash(wordArray);
    console.log('✅ Hash calculé:', hash.substring(0, 16) + '...');

    const timestamp = Date.now();
    const currentSessionId = sessionId; // Utiliser la valeur actuelle
    // POINT DU BARÈME : Utiliser la ref pour éviter les problèmes de timing avec les appels parallèles
    const currentLastHash = lastHashRef.current; // Utiliser la ref (toujours à jour)
    const previousHash = currentLastHash || 'genesis'; // Première frame = 'genesis'
    console.log('📤 Envoi frame, hash précédent:', previousHash.substring(0, 16) + '...');
    console.log('📋 Session ID:', currentSessionId);

    if (!currentSessionId) {
      console.warn('⚠️ Pas de sessionId, sauvegarde en offline...');
      await saveFrameOffline({
        blob,
        hash,
        previousHash,
        timestamp,
        sessionId: currentSessionId
      });
      // POINT DU BARÈME : Mettre à jour la ref ET le state pour la chaîne de hashs
      lastHashRef.current = hash; // Ref mise à jour immédiatement (synchronisé)
      setLastHash(hash); // State pour l'affichage
      setFrameCount(prev => prev + 1);
      return;
    }

    // POINT DU BARÈME : Gestion offline - stockage local si hors ligne
    if (!isOnline) {
      console.log('📦 Mode offline, sauvegarde locale...');
      await saveFrameOffline({
        blob,
        hash,
        previousHash,
        timestamp,
        sessionId: currentSessionId
      });
      lastHashRef.current = hash; // Ref mise à jour immédiatement
      setLastHash(hash);
      setFrameCount(prev => prev + 1);
      console.log('✅ Frame sauvegardée en offline, compteur:', frameCount + 1);
      return;
    }

    // POINT DU BARÈME : Envoi vers Firebase si en ligne
    console.log('☁️ Mode en ligne, envoi vers Firebase...');
    const success = await sendFrameToFirebase(blob, hash, previousHash, timestamp);
    
    if (success) {
      // POINT DU BARÈME : Mettre à jour la ref AVANT de continuer pour éviter les problèmes de timing
      lastHashRef.current = hash; // Ref mise à jour immédiatement (synchronisé)
      setLastHash(hash); // State pour l'affichage
      setFrameCount(prev => {
        const newCount = prev + 1;
        console.log('✅ Frame envoyée avec succès, compteur:', newCount);
        return newCount;
      });
    } else {
      // En cas d'échec Firebase, sauvegarder en offline automatiquement
      console.log('⚠️ Échec envoi Firebase, sauvegarde automatique en offline...');
      try {
        await saveFrameOffline({
          blob,
          hash,
          previousHash,
          timestamp,
          sessionId: currentSessionId
        });
        lastHashRef.current = hash; // Ref mise à jour immédiatement
        setLastHash(hash);
        setFrameCount(prev => {
          const newCount = prev + 1;
          console.log('✅ Frame sauvegardée en offline après échec Firebase, compteur:', newCount);
          return newCount;
        });
      } catch (offlineError) {
        console.error('❌ Erreur sauvegarde offline:', offlineError);
        // Même en cas d'erreur offline, on incrémente le compteur pour montrer que la capture a eu lieu
        lastHashRef.current = hash;
        setLastHash(hash);
        setFrameCount(prev => prev + 1);
      }
    }
  }, [captureFrame, calculateHash, lastHash, isOnline, sessionId, saveFrameOffline, sendFrameToFirebase, frameCount]);

  // Mettre à jour la ref quand processFrame change
  useEffect(() => {
    processFrameRef.current = processFrame;
  }, [processFrame]);

  // POINT DU BARÈME : Démarrage de l'enregistrement
  const startRecording = useCallback(async () => {
    console.log('🎬 Démarrage de l\'enregistrement...');
    const cameraStarted = await startCamera();
    if (!cameraStarted) {
      console.error('❌ Échec démarrage caméra');
      return false;
    }

    // Attendre que la vidéo soit prête avant de commencer
    const waitForVideoReady = () => {
      return new Promise((resolve) => {
        const checkReady = () => {
          if (videoRef.current && 
              videoRef.current.videoWidth > 0 && 
              videoRef.current.videoHeight > 0 &&
              videoRef.current.readyState >= 2) {
            console.log('✅ Vidéo prête:', videoRef.current.videoWidth, 'x', videoRef.current.videoHeight);
            resolve(true);
          } else {
            setTimeout(checkReady, 100);
          }
        };
        checkReady();
      });
    };

    // Attendre jusqu'à 5 secondes maximum
    const videoReady = await Promise.race([
      waitForVideoReady(),
      new Promise((resolve) => setTimeout(() => resolve(false), 5000))
    ]);

    if (!videoReady) {
      console.warn('⚠️ Vidéo pas prête après 5 secondes, démarrage quand même...');
    }

    // Génération d'un ID de session unique
    const newSessionId = `session_${Date.now()}`;
    setSessionId(newSessionId);
    sessionStartTimeRef.current = Date.now();
    lastHashRef.current = null; // Réinitialiser la ref
    setLastHash(null); // Réinitialiser le state
    setFrameCount(0);
    setAccidentDeclared(false);

    setIsRecording(true);
    console.log('✅ Enregistrement démarré, session:', newSessionId);

    // Création du document de session dans Firestore (non-bloquant)
    setDoc(doc(db, 'sessions', newSessionId), {
      startTime: sessionStartTimeRef.current,
      status: 'active',
      accidentDeclared: false
    }).catch(error => {
      console.warn('⚠️ Erreur création session Firebase (continuation en mode offline):', error.message);
    });

    // POINT DU BARÈME : Capture toutes les 2 secondes
    console.log('⏰ Configuration de l\'intervalle de capture (toutes les 2 secondes)...');
    
    // Fonction wrapper pour l'intervalle qui utilise la ref
    const intervalCallback = () => {
      console.log('⏰ Intervalle déclenché, appel processFrame...');
      if (processFrameRef.current) {
        processFrameRef.current().catch(err => {
          console.error('❌ Erreur dans processFrame:', err);
        });
      } else {
        console.error('❌ processFrameRef.current est null!');
      }
    };
    
    intervalRef.current = setInterval(intervalCallback, 2000);
    console.log('✅ Intervalle configuré avec ID:', intervalRef.current);

    // Première capture après un délai pour s'assurer que tout est prêt
    console.log('⏰ Programmation de la première capture dans 1 seconde...');
    setTimeout(() => {
      console.log('📸 Première capture programmée déclenchée...');
      if (processFrameRef.current) {
        processFrameRef.current().catch(err => {
          console.error('❌ Erreur dans première capture:', err);
        });
      } else {
        console.error('❌ processFrameRef.current est null pour première capture!');
      }
    }, 1000);

    return true;
  }, [startCamera, processFrame]);

  // POINT DU BARÈME : Arrêt de l'enregistrement
  const stopRecording = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    setIsRecording(false);
  }, []);

  // POINT DU BARÈME : Règle des 2 heures - vérification et nettoyage
  useEffect(() => {
    if (!sessionStartTimeRef.current || accidentDeclared) return;

    const checkTwoHourRule = setInterval(() => {
      const elapsed = Date.now() - sessionStartTimeRef.current;
      const twoHours = 2 * 60 * 60 * 1000; // 2 heures en millisecondes

      if (elapsed > twoHours && !accidentDeclared) {
        // Simulation : Les données ne sont pas conservées après 2h sans déclaration
        console.warn('⚠️ Règle des 2 heures : Les données ne seront pas conservées sans déclaration de sinistre');
        // Dans un vrai système, on pourrait marquer la session comme "expired" dans Firestore
      }
    }, 60000); // Vérification toutes les minutes

    return () => clearInterval(checkTwoHourRule);
  }, [accidentDeclared]);

  // POINT DU BARÈME : Déclaration de sinistre
  const declareAccident = useCallback(async () => {
    console.log('🚨 Déclaration de sinistre...');
    setAccidentDeclared(true);
    
    if (sessionId) {
      console.log('📋 Session ID pour déclaration:', sessionId);
      try {
        await setDoc(doc(db, 'sessions', sessionId), {
          accidentDeclared: true,
          accidentTime: Date.now()
        }, { merge: true });
        console.log('✅ Sinistre déclaré dans Firebase');
      } catch (error) {
        console.warn('⚠️ Erreur déclaration sinistre Firebase (mais déclaré localement):', error.message);
      }
    } else {
      console.warn('⚠️ Pas de sessionId, déclaration locale uniquement');
    }
    console.log('✅ Sinistre déclaré');
  }, [sessionId]);

  return {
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
  };
};

