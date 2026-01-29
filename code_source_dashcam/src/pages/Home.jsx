// POINT DU BARÈME : Page d'accueil avec menu de sélection
// Cette page permet de choisir entre l'interface Conducteur et Assurance

import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-bg via-dark-accent to-dark-bg flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-dark-primary to-purple-500 bg-clip-text text-transparent">
            DASHCAM BLACK BOX
          </h1>
          <p className="text-dark-text/70 text-lg">
            Système de surveillance et vérification d'intégrité pour assurance
          </p>
        </div>

        {/* Menu de sélection */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Carte Conducteur */}
          <Link
            to="/conducteur"
            className="group relative bg-dark-card border-2 border-dark-border rounded-xl p-8 hover:border-dark-primary transition-all duration-300 hover:shadow-lg hover:shadow-dark-primary/20"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-dark-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"></div>
            <div className="relative z-10">
              <div className="w-16 h-16 bg-dark-primary/20 rounded-lg flex items-center justify-center mb-4 group-hover:bg-dark-primary/30 transition-colors">
                <svg className="w-8 h-8 text-dark-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold mb-2 text-dark-text">Interface Conducteur</h2>
              <p className="text-dark-text/60 mb-4">
                Encodeur et transmetteur de données. Capture vidéo, hachage et transmission vers le cloud.
              </p>
              <div className="flex items-center text-dark-primary font-semibold">
                Accéder
                <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </Link>

          {/* Carte Assurance */}
          <Link
            to="/assurance"
            className="group relative bg-dark-card border-2 border-dark-border rounded-xl p-8 hover:border-purple-500 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/20"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"></div>
            <div className="relative z-10">
              <div className="w-16 h-16 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4 group-hover:bg-purple-500/30 transition-colors">
                <svg className="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold mb-2 text-dark-text">Interface Assurance</h2>
              <p className="text-dark-text/60 mb-4">
                Décodeur et vérificateur. Visualisation des séquences et vérification d'intégrité des données.
              </p>
              <div className="flex items-center text-purple-500 font-semibold">
                Accéder
                <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </Link>
        </div>

        {/* Footer info */}
        <div className="mt-12 text-center text-dark-text/50 text-sm">
          <p>POC - Projet Universitaire | Système de Black Box pour Assurance</p>
        </div>
      </div>
    </div>
  );
};

export default Home;

