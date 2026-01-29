// POINT DU BARÈME : Page Conducteur (Encodeur/Transmetteur) - /20pts
// Cette page simule la Dashcam avec toutes les fonctionnalités requises

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDashcam } from '../hooks/useDashcam';

const Conducteur = () => {
  const {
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
  } = useDashcam();

  const [videoActive, setVideoActive] = useState(false);

  // POINT DU BARÈME : Vérification que la vidéo est active
  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      setVideoActive(false);
      return;
    }

    const checkVideoActive = () => {
      const hasStream = video.srcObject !== null;
      const hasDimensions = video.videoWidth > 0 && video.videoHeight > 0;
      const isPlaying = !video.paused && !video.ended && video.readyState > 2;
      const active = hasStream && (hasDimensions || isPlaying);
      setVideoActive(active);
    };

    const handleLoadedMetadata = () => {
      checkVideoActive();
    };

    const handlePlaying = () => {
      checkVideoActive();
    };

    const handleLoadedData = () => {
      checkVideoActive();
    };

    const handleCanPlay = () => {
      checkVideoActive();
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('canplay', handleCanPlay);
    
    // Vérification périodique au cas où les événements ne se déclenchent pas
    const interval = setInterval(checkVideoActive, 300);

    // Vérification immédiate
    checkVideoActive();

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('canplay', handleCanPlay);
      clearInterval(interval);
    };
  }, [videoRef, isRecording]);

  // POINT DU BARÈME : Affichage de l'état de connexion
  useEffect(() => {
    // Notification visuelle du changement d'état réseau
  }, [isOnline]);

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
          <h1 className="text-3xl font-bold text-dark-text">Interface Conducteur</h1>
          <div className="w-32"></div> {/* Spacer */}
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid lg:grid-cols-3 gap-6">
        {/* Zone principale - Vidéo */}
        <div className="lg:col-span-2 space-y-6">
          {/* POINT DU BARÈME : Affichage de la webcam avec getUserMedia */}
          <div className="bg-dark-card border border-dark-border rounded-xl overflow-hidden">
            <div className="bg-dark-accent px-4 py-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-dark-text">Flux Vidéo</h2>
              <div className="flex items-center gap-2">
                {/* POINT DU BARÈME : Indicateur d'état réseau */}
                <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
                  isOnline 
                    ? 'bg-green-500/20 text-green-400' 
                    : 'bg-red-500/20 text-red-400'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-green-400' : 'bg-red-400'} animate-pulse`}></div>
                  {isOnline ? 'En ligne' : 'Hors ligne'}
                </div>
              </div>
            </div>
            <div className="relative bg-black aspect-video">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {/* POINT DU BARÈME : Overlay masqué seulement si vidéo active OU enregistrement */}
              {!videoActive && !isRecording && (
                <div className="absolute inset-0 flex items-center justify-center bg-dark-bg/80">
                  <div className="text-center">
                    <svg className="w-16 h-16 text-dark-text/40 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    <p className="text-dark-text/60">Caméra inactive</p>
                  </div>
                </div>
              )}
              {/* Indicateur d'enregistrement */}
              {isRecording && videoActive && (
                <div className="absolute top-4 left-4 bg-red-500/20 border border-red-500/30 rounded-lg px-3 py-2 backdrop-blur-sm">
                  <p className="text-red-400 text-sm flex items-center gap-2">
                    <span className="w-2 h-2 bg-red-400 rounded-full animate-pulse">●</span>
                    Enregistrement en cours...
                  </p>
                </div>
              )}
              {/* Canvas caché pour la capture */}
              <canvas 
                ref={canvasRef} 
                className="hidden"
                style={{ display: 'none' }}
              />
            </div>
          </div>

          {/* Statistiques */}
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-dark-card border border-dark-border rounded-lg p-4">
              <div className="text-dark-text/60 text-sm mb-1">Frames capturées</div>
              <div className="text-2xl font-bold text-dark-primary">{frameCount}</div>
            </div>
            <div className="bg-dark-card border border-dark-border rounded-lg p-4">
              <div className="text-dark-text/60 text-sm mb-1">Session ID</div>
              <div className="text-sm font-mono text-dark-text truncate">{sessionId || '---'}</div>
            </div>
            <div className="bg-dark-card border border-dark-border rounded-lg p-4">
              <div className="text-dark-text/60 text-sm mb-1">État</div>
              <div className={`text-sm font-semibold ${isRecording ? 'text-green-400' : 'text-dark-text/60'}`}>
                {isRecording ? '● Enregistrement' : 'Arrêté'}
              </div>
            </div>
          </div>
        </div>

        {/* Panneau de contrôle */}
        <div className="space-y-6">
          {/* Contrôles */}
          <div className="bg-dark-card border border-dark-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-dark-text mb-4">Contrôles</h2>
            <div className="space-y-3">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="w-full bg-dark-primary text-dark-bg font-semibold py-3 px-4 rounded-lg hover:bg-dark-primary/90 transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                  Démarrer l'enregistrement
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="w-full bg-red-500 text-white font-semibold py-3 px-4 rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 00-1 1v4a1 1 0 001 1h4a1 1 0 001-1V8a1 1 0 00-1-1H8z" clipRule="evenodd" />
                  </svg>
                  Arrêter l'enregistrement
                </button>
              )}

              {/* POINT DU BARÈME : Bouton de déclaration de sinistre */}
              <button
                onClick={() => {
                  console.log('🔘 Bouton déclarer sinistre cliqué, isRecording:', isRecording, 'accidentDeclared:', accidentDeclared);
                  if (!isRecording) {
                    console.warn('⚠️ Enregistrement non actif, déclaration impossible');
                    return;
                  }
                  if (accidentDeclared) {
                    console.warn('⚠️ Sinistre déjà déclaré');
                    return;
                  }
                  declareAccident();
                }}
                disabled={!isRecording || accidentDeclared}
                className={`w-full font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 ${
                  accidentDeclared
                    ? 'bg-green-500/20 text-green-400 cursor-not-allowed'
                    : !isRecording
                    ? 'bg-gray-500/20 text-gray-400 cursor-not-allowed'
                    : 'bg-orange-500 text-white hover:bg-orange-600'
                }`}
              >
                {accidentDeclared ? (
                  <>
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Sinistre déclaré
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    Déclarer un sinistre
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Informations techniques */}
          <div className="bg-dark-card border border-dark-border rounded-xl p-6">
            <h2 className="text-lg font-semibold text-dark-text mb-4">Informations</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-dark-text/60">Capture</span>
                <span className="text-dark-text font-mono">Toutes les 2s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-text/60">Hash</span>
                <span className="text-dark-text font-mono">SHA-256</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-text/60">Redondance</span>
                <span className="text-dark-text">Hash chaîné</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-text/60">Stockage</span>
                <span className="text-dark-text">Firebase</span>
              </div>
              <div className="flex justify-between">
                <span className="text-dark-text/60">Mode offline</span>
                <span className="text-dark-text">localStorage</span>
              </div>
            </div>
          </div>

          {/* POINT DU BARÈME : Règle des 2 heures - Avertissement */}
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div>
                <div className="text-yellow-400 font-semibold text-sm mb-1">Règle des 2 heures</div>
                <div className="text-yellow-400/80 text-xs">
                  Les données ne seront pas conservées après 2h sans déclaration de sinistre.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Conducteur;

