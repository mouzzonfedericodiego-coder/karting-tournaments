import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Tournaments from "./pages/Tournaments";
import TournamentDetail from "./pages/TournamentDetail";
import RaceDetail from "./pages/RaceDetail";
import ImportOcr from "./pages/ImportOcr";



export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/tournaments" element={<Tournaments />} />
      <Route path="/tournaments/:id" element={<TournamentDetail />} />
      <Route path="*" element={<div className="k-grid" style={{ padding: 18 }}>404</div>} />
      <Route path="/tournaments/:tournamentId/races/:raceId" element={<RaceDetail />} />
      <Route path="/tournaments/:tournamentId/races/:raceId/ocr" element={<ImportOcr />} />
    </Routes>
  );
}
