/**
 * Single-page build of DIY for hosting as one HTML file.
 * The Next.js app is two routes, "/" and "/board"; here they are two hash views,
 * "#board" and everything else, so the whole thing runs from one document.
 */
import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import LandingPage from "../app/page";
import Board from "../app/board/page";

function App() {
  const read = () => (typeof location !== "undefined" && location.hash === "#board" ? "board" : "app");
  const [view, setView] = useState(read);
  useEffect(() => {
    const on = () => setView(read());
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return view === "board" ? <Board /> : <LandingPage />;
}

createRoot(document.getElementById("root")!).render(<App />);
