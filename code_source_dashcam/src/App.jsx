// POINT DU BARÈME : Configuration du routing avec react-router-dom
// Ce fichier configure les routes de l'application

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Conducteur from './pages/Conducteur';
import Assurance from './pages/Assurance';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/conducteur" element={<Conducteur />} />
        <Route path="/assurance" element={<Assurance />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
