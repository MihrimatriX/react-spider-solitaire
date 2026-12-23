import { useLayoutEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router";
import CardBoard from "./CardBoard";
import Home from "./Home";
import Seo from "./Seo";
import { applyCardStyles } from "../cards/styles";
import { TABLES, usePrefs } from "../prefs";

function Game() {
  const navigate = useNavigate();
  return <CardBoard onHome={() => void navigate("/")} />;
}

export default function App() {
  // Subscribing here re-renders the whole page when a setting changes, the language included.
  const { table, back, fourColour, lang } = usePrefs();

  useLayoutEffect(() => applyCardStyles(back, fourColour), [back, fourColour]);

  useLayoutEffect(() => {
    document.documentElement.dataset.table = table;
    document.documentElement.lang = lang;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", TABLES[table]);
  }, [table, lang]);

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Seo />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/game" element={<Game />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
