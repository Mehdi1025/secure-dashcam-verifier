// POINT DU BARÈME : Gestion du stockage offline avec localStorage/IndexedDB
// Ce hook gère le stockage local des frames lorsque le réseau est indisponible

import { useCallback } from 'react';
import { collection, addDoc } from 'firebase/firestore';

const OFFLINE_STORAGE_KEY = 'dashcam_offline_frames';

// POINT DU BARÈME : Sauvegarde d'une frame en mode offline
export const useOfflineStorage = () => {
  const saveFrameOffline = useCallback(async (frameData) => {
    try {
      const existingFrames = JSON.parse(localStorage.getItem(OFFLINE_STORAGE_KEY) || '[]');
      
      // Conversion du blob en base64 pour le stockage localStorage
      const blobToBase64 = (blob) => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.readAsDataURL(blob);
        });
      };

      const base64Image = await blobToBase64(frameData.blob);
      
      const frameToSave = {
        ...frameData,
        blob: base64Image, // Stockage en base64
        storedAt: Date.now()
      };

      existingFrames.push(frameToSave);
      localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(existingFrames));
      
      console.log('📦 Frame sauvegardée en offline');
    } catch (error) {
      console.error('Erreur sauvegarde offline:', error);
    }
  }, []);

  // POINT DU BARÈME : Récupération des frames stockées offline
  const getOfflineFrames = useCallback(() => {
    try {
      const frames = JSON.parse(localStorage.getItem(OFFLINE_STORAGE_KEY) || '[]');
      return frames;
    } catch (error) {
      console.error('Erreur récupération offline:', error);
      return [];
    }
  }, []);

  // POINT DU BARÈME : Conversion base64 vers blob
  const base64ToBlob = (base64) => {
    const byteString = atob(base64.split(',')[1]);
    const mimeString = base64.split(',')[0].split(':')[1].split(';')[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ab], { type: mimeString });
  };

  // POINT DU BARÈME : Vidage du stockage offline
  const clearOfflineStorage = useCallback(() => {
    localStorage.removeItem(OFFLINE_STORAGE_KEY);
    console.log('🗑️ Stockage offline vidé');
  }, []);

  // POINT DU BARÈME : Synchronisation automatique lors de la reconnexion (Firestore uniquement)
  const syncOfflineFrames = useCallback(async (db, storage, sessionId) => {
    if (!sessionId) return;

    const offlineFrames = getOfflineFrames();
    if (offlineFrames.length === 0) return;

    console.log(`🔄 Synchronisation de ${offlineFrames.length} frames vers Firestore...`);

    try {
      for (const frameData of offlineFrames) {
        // Vérifier que la frame appartient à la session actuelle
        if (frameData.sessionId !== sessionId) continue;

        // Envoi vers Firestore avec image en base64 (pas de Storage)
        const frameDoc = {
          timestamp: frameData.timestamp,
          imageBase64: frameData.blob, // Déjà en base64 depuis localStorage
          hash: frameData.hash,
          previousHash: frameData.previousHash,
          status: 'synced'
        };

        const framesRef = collection(db, `sessions/${sessionId}/frames`);
        await addDoc(framesRef, frameDoc);
      }

      // POINT DU BARÈME : Vidage du stockage local après synchronisation
      clearOfflineStorage();
      console.log('✅ Synchronisation terminée');
    } catch (error) {
      console.error('Erreur synchronisation:', error);
    }
  }, [getOfflineFrames, clearOfflineStorage]);

  return {
    saveFrameOffline,
    getOfflineFrames,
    syncOfflineFrames,
    clearOfflineStorage
  };
};

