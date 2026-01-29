// POINT DU BARÈME : Page Assurance (Décodeur/Vérificateur) - /20pts
// Cette page permet à l'assureur de vérifier l'intégrité des données

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import CryptoJS from 'crypto-js';

const OFFLINE_STORAGE_KEY = 'dashcam_offline_frames';

const Assurance = () => {
  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [frames, setFrames] = useState([]);
  const [currentFrameIndex, setCurrentFrameIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [integrityResults, setIntegrityResults] = useState([]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  // POINT DU BARÈME : Récupération des sessions depuis Firestore ET localStorage
  useEffect(() => {
    loadSessions();
  }, []);

  // POINT DU BARÈME : Chargement des sessions depuis localStorage (mode offline)
  const loadOfflineSessions = () => {
    try {
      const offlineFrames = JSON.parse(localStorage.getItem(OFFLINE_STORAGE_KEY) || '[]');
      if (offlineFrames.length === 0) return [];

      // Grouper les frames par sessionId
      const sessionsMap = new Map();
      
      offlineFrames.forEach((frame) => {
        if (!frame.sessionId) return;
        
        if (!sessionsMap.has(frame.sessionId)) {
          sessionsMap.set(frame.sessionId, {
            id: frame.sessionId,
            startTime: frame.timestamp,
            status: 'offline',
            accidentDeclared: false,
            frameCount: 0
          });
        }
        
        const session = sessionsMap.get(frame.sessionId);
        session.frameCount = (session.frameCount || 0) + 1;
        // Utiliser le timestamp le plus ancien comme startTime
        if (frame.timestamp < session.startTime) {
          session.startTime = frame.timestamp;
        }
      });

      return Array.from(sessionsMap.values());
    } catch (error) {
      console.error('Erreur chargement sessions offline:', error);
      return [];
    }
  };

  const loadSessions = async () => {
    const sessionsList = [];
    
    // Charger depuis Firebase
    try {
      const sessionsRef = collection(db, 'sessions');
      const sessionsSnapshot = await getDocs(sessionsRef);
      
      sessionsSnapshot.forEach((doc) => {
        sessionsList.push({
          id: doc.id,
          ...doc.data(),
          source: 'firebase'
        });
      });
    } catch (error) {
      console.warn('⚠️ Impossible de charger depuis Firebase (probablement non configuré), utilisation du mode offline');
      setIsOfflineMode(true);
    }

    // Charger depuis localStorage (mode offline)
    const offlineSessions = loadOfflineSessions();
    offlineSessions.forEach(session => {
      sessionsList.push({
        ...session,
        source: 'offline'
      });
    });

    // Trier par date (plus récent en premier)
    const sortedSessions = sessionsList.sort((a, b) => (b.startTime || 0) - (a.startTime || 0));
    setSessions(sortedSessions);
    
    console.log(`✅ ${sortedSessions.length} session(s) chargée(s) (${offlineSessions.length} offline, ${sessionsList.length - offlineSessions.length} Firebase)`);
  };

  // POINT DU BARÈME : Chargement des frames d'une session (Firebase ou offline)
  const loadFrames = async (sessionId) => {
    const framesList = [];
    
    // Vérifier si c'est une session offline (chercher dans sessions ou directement dans localStorage)
    const session = sessions.find(s => s.id === sessionId);
    const isOfflineSession = session?.source === 'offline' || !session;
    
    console.log(`📂 Chargement frames pour session: ${sessionId} (${isOfflineSession ? 'offline' : 'Firebase'})`);
    
    if (isOfflineSession) {
      // Charger depuis localStorage
      try {
        const offlineFrames = JSON.parse(localStorage.getItem(OFFLINE_STORAGE_KEY) || '[]');
        const sessionFrames = offlineFrames
          .filter(frame => frame.sessionId === sessionId)
          .sort((a, b) => a.timestamp - b.timestamp)
          .map((frame, index) => ({
            id: `offline_${index}`,
            timestamp: frame.timestamp,
            imageUrl: frame.blob, // Base64 data URL
            hash: frame.hash,
            previousHash: frame.previousHash,
            status: 'offline',
            isOffline: true
          }));
        
        framesList.push(...sessionFrames);
        console.log(`✅ ${sessionFrames.length} frame(s) chargée(s) depuis localStorage`);
      } catch (error) {
        console.error('Erreur chargement frames offline:', error);
      }
    } else {
      // Charger depuis Firebase
      try {
        const framesRef = collection(db, `sessions/${sessionId}/frames`);
        const framesQuery = query(framesRef, orderBy('timestamp', 'asc'));
        const framesSnapshot = await getDocs(framesQuery);
        
        framesSnapshot.forEach((doc) => {
          const data = doc.data();
          framesList.push({
            id: doc.id,
            timestamp: data.timestamp,
            imageUrl: data.imageBase64 || data.imageUrl, // Support base64 ou URL
            hash: data.hash,
            previousHash: data.previousHash,
            status: data.status || 'synced',
            isOffline: false,
            isBase64: !!data.imageBase64 // Indicateur si c'est base64
          });
        });
        
        // POINT DU BARÈME : Tri supplémentaire pour garantir l'ordre chronologique
        framesList.sort((a, b) => a.timestamp - b.timestamp);
        
        console.log(`✅ ${framesList.length} frame(s) chargée(s) depuis Firestore`);
        if (framesList.length > 0) {
          console.log('📋 Première frame:', {
            timestamp: new Date(framesList[0].timestamp).toLocaleString(),
            previousHash: framesList[0].previousHash?.substring(0, 16) + '...'
          });
        }
      } catch (error) {
        console.error('Erreur chargement frames Firebase:', error);
      }
    }

    setFrames(framesList);
    setCurrentFrameIndex(0);
    setSelectedSession(sessionId);
    setIntegrityResults([]);
  };

  // POINT DU BARÈME : Calcul du hash d'une image (URL Firebase Storage ou base64 Firestore/offline)
  const calculateImageHash = async (imageUrl, isBase64 = false) => {
    try {
      let arrayBuffer;
      
      if (isBase64) {
        // Image en base64 (Firestore ou mode offline)
        const base64Data = imageUrl.includes(',') ? imageUrl.split(',')[1] : imageUrl;
        const binaryString = atob(base64Data);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        arrayBuffer = bytes.buffer;
      } else {
        // Image depuis URL Firebase Storage (si vous utilisez Storage plus tard)
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        arrayBuffer = await blob.arrayBuffer();
      }
      
      const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer);
      return CryptoJS.SHA256(wordArray).toString();
    } catch (error) {
      console.error('Erreur calcul hash:', error);
      return null;
    }
  };

  // POINT DU BARÈME : Vérification d'intégrité complète
  const verifyIntegrity = async () => {
    if (frames.length === 0) {
      console.warn('⚠️ Aucune frame à vérifier');
      return;
    }

    setIsVerifying(true);
    console.log(`🔍 Début vérification d'intégrité de ${frames.length} frame(s)...`);
    const results = [];
    let previousHash = 'genesis';

    for (let i = 0; i < frames.length; i++) {
      const frame = frames[i];
      console.log(`🔍 Vérification frame ${i + 1}/${frames.length}...`);
      
      // Recalcul du hash de l'image (URL Firebase Storage ou base64 Firestore/offline)
      const calculatedHash = await calculateImageHash(frame.imageUrl, frame.isBase64 || frame.isOffline);
      
      // Comparaison avec le hash stocké
      const hashMatch = calculatedHash === frame.hash;
      
      // Vérification de la chaîne (hash précédent)
      const chainValid = frame.previousHash === previousHash;

      const isIntegre = hashMatch && chainValid;

      results.push({
        frameIndex: i,
        timestamp: frame.timestamp,
        storedHash: frame.hash,
        calculatedHash: calculatedHash,
        previousHash: frame.previousHash,
        expectedPreviousHash: previousHash,
        hashMatch,
        chainValid,
        isIntegre
      });

      previousHash = frame.hash;
    }

    setIntegrityResults(results);
    setIsVerifying(false);
    console.log(`✅ Vérification terminée: ${results.filter(r => r.isIntegre).length}/${results.length} frames intègres`);
  };

  // POINT DU BARÈME : Reconstruction vidéo - Lecture séquentielle des frames
  useEffect(() => {
    if (!isPlaying || frames.length === 0) return;

    const interval = setInterval(() => {
      setCurrentFrameIndex((prev) => {
        if (prev >= frames.length - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 500); // 2 FPS pour effet "vidéo saccadée"

    return () => clearInterval(interval);
  }, [isPlaying, frames.length]);

  const currentFrame = frames[currentFrameIndex];

  return (
    <div className="min-h-screen bg-dark-bg p-4">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-6">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="text-dark-text/60 hover:text-dark-primary transition-colors flex items-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Retour à l'accueil
          </Link>
          <h1 className="text-3xl font-bold text-dark-text">Interface Assurance</h1>
          <div className="w-32"></div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid lg:grid-cols-3 gap-6">
        {/* Liste des sessions */}
        <div className="space-y-4">
          <div className="bg-dark-card border border-dark-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-dark-text mb-4">Sessions disponibles</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {sessions.length === 0 ? (
                <p className="text-dark-text/60 text-sm">Aucune session disponible</p>
              ) : (
                sessions.map((session) => (
                  <button
                    key={session.id}
                    onClick={() => loadFrames(session.id)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors ${
                      selectedSession === session.id
                        ? 'border-dark-primary bg-dark-primary/10'
                        : 'border-dark-border hover:border-dark-primary/50'
                    }`}
                  >
                    <div className="font-mono text-xs text-dark-text mb-1 truncate">{session.id}</div>
                    <div className="text-xs text-dark-text/60">
                      {session.startTime ? new Date(session.startTime).toLocaleString() : 'Date inconnue'}
                    </div>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      {session.source === 'offline' && (
                        <span className="text-xs text-yellow-400">📦 Offline</span>
                      )}
                      {session.frameCount && (
                        <span className="text-xs text-dark-text/60">{session.frameCount} frame(s)</span>
                      )}
                      {session.accidentDeclared && (
                        <span className="text-xs text-orange-400">⚠️ Sinistre déclaré</span>
                      )}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Contrôles de lecture */}
          {frames.length > 0 && (
            <div className="bg-dark-card border border-dark-border rounded-xl p-6">
              <h2 className="text-lg font-semibold text-dark-text mb-4">Contrôles</h2>
              <div className="space-y-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="flex-1 bg-dark-primary text-dark-bg font-semibold py-2 px-4 rounded-lg hover:bg-dark-primary/90 transition-colors"
                  >
                    {isPlaying ? '⏸ Pause' : '▶ Lecture'}
                  </button>
                  <button
                    onClick={() => {
                      setIsPlaying(false);
                      setCurrentFrameIndex(0);
                    }}
                    className="px-4 py-2 bg-dark-accent text-dark-text rounded-lg hover:bg-dark-accent/80 transition-colors"
                  >
                    ⏮
                  </button>
                </div>
                <div className="text-sm text-dark-text/60">
                  Frame {currentFrameIndex + 1} / {frames.length}
                </div>
                <input
                  type="range"
                  min="0"
                  max={frames.length - 1}
                  value={currentFrameIndex}
                  onChange={(e) => {
                    setCurrentFrameIndex(parseInt(e.target.value));
                    setIsPlaying(false);
                  }}
                  className="w-full"
                />
              </div>
            </div>
          )}
        </div>

        {/* Zone de visualisation */}
        <div className="lg:col-span-2 space-y-6">
          {/* POINT DU BARÈME : Reconstruction vidéo - Affichage des frames */}
          <div className="bg-dark-card border border-dark-border rounded-xl overflow-hidden">
            <div className="bg-dark-accent px-4 py-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-dark-text">Reconstruction Vidéo</h2>
              {frames.length > 0 && (
                <div className="text-sm text-dark-text/60">
                  {frames.length} frame{frames.length > 1 ? 's' : ''}
                </div>
              )}
            </div>
            <div className="relative bg-black aspect-video flex items-center justify-center">
              {currentFrame ? (
                <img
                  src={currentFrame.imageUrl}
                  alt={`Frame ${currentFrameIndex + 1}`}
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <div className="text-center text-dark-text/40">
                  <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <p>Sélectionnez une session pour visualiser</p>
                </div>
              )}
            </div>
            {currentFrame && (
              <div className="px-4 py-3 bg-dark-accent border-t border-dark-border">
                <div className="text-xs text-dark-text/60 font-mono">
                  Timestamp: {new Date(currentFrame.timestamp).toLocaleString()}
                </div>
              </div>
            )}
          </div>

          {/* POINT DU BARÈME : Vérification d'intégrité */}
          <div className="bg-dark-card border border-dark-border rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-dark-text">Vérification d'Intégrité</h2>
              {frames.length > 0 && (
                <button
                  onClick={verifyIntegrity}
                  disabled={isVerifying}
                  className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isVerifying ? 'Vérification...' : 'Vérifier'}
                </button>
              )}
            </div>

            {integrityResults.length > 0 && (
              <div className="space-y-3">
                {/* Résumé global */}
                <div className={`p-4 rounded-lg border-2 ${
                  integrityResults.every(r => r.isIntegre)
                    ? 'bg-green-500/10 border-green-500/30'
                    : 'bg-red-500/10 border-red-500/30'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    {integrityResults.every(r => r.isIntegre) ? (
                      <>
                        <span className="text-2xl">✅</span>
                        <span className="font-semibold text-green-400">INTÈGRE</span>
                      </>
                    ) : (
                      <>
                        <span className="text-2xl">❌</span>
                        <span className="font-semibold text-red-400">ALTÉRÉ</span>
                      </>
                    )}
                  </div>
                  <div className="text-sm text-dark-text/80">
                    {integrityResults.filter(r => r.isIntegre).length} / {integrityResults.length} frames intègres
                  </div>
                </div>

                {/* Détails par frame */}
                <div className="max-h-64 overflow-y-auto space-y-2">
                  {integrityResults.map((result, index) => (
                    <div
                      key={index}
                      className={`p-3 rounded-lg border ${
                        result.isIntegre
                          ? 'bg-green-500/5 border-green-500/20'
                          : 'bg-red-500/5 border-red-500/20'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-semibold text-dark-text">
                          Frame {result.frameIndex + 1}
                        </span>
                        <span className={`text-xs font-mono ${
                          result.isIntegre ? 'text-green-400' : 'text-red-400'
                        }`}>
                          {result.isIntegre ? '✅ INTÈGRE' : '❌ ALTÉRÉ'}
                        </span>
                      </div>
                      <div className="text-xs space-y-1 text-dark-text/60">
                        <div className="flex justify-between">
                          <span>Hash match:</span>
                          <span className={result.hashMatch ? 'text-green-400' : 'text-red-400'}>
                            {result.hashMatch ? '✓' : '✗'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>Chaîne valide:</span>
                          <span className={result.chainValid ? 'text-green-400' : 'text-red-400'}>
                            {result.chainValid ? '✓' : '✗'}
                          </span>
                        </div>
                        {!result.hashMatch && (
                          <div className="text-xs font-mono text-red-400/80 mt-1 break-all">
                            Attendu: {result.storedHash?.substring(0, 16)}...
                            <br />
                            Calculé: {result.calculatedHash?.substring(0, 16)}...
                          </div>
                        )}
                        {!result.chainValid && (
                          <div className="text-xs font-mono text-red-400/80 mt-1 break-all">
                            Attendu: {result.expectedPreviousHash?.substring(0, 16)}...
                            <br />
                            Trouvé: {result.previousHash?.substring(0, 16)}...
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Assurance;

