import { BrowserRouter, Route, Routes } from "react-router";
import CardBoard from "./CardBoard";
import Home from "./Home";
import Seo from "./Seo";

export default function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Seo />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/game" element={<CardBoard />} />
      </Routes>
    </BrowserRouter>
  );
}
