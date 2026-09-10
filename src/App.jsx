import { Routes, Route, useLocation } from "react-router";
import { m as Motion, useReducedMotion } from "framer-motion";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import RouteEffects from "./components/RouteEffects";
import Home from "./pages/Home";
import ButterPaws from "./pages/ButterPaws";
import NotFound from "./pages/NotFound";
export default function App() {
  const location = useLocation();
  const reduced = useReducedMotion();
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Navbar />
      <Motion.main
        id="main"
        tabIndex={-1}
        key={location.pathname}
        initial={reduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduced ? 0 : 0.3, ease: "easeOut" }}
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects/butter-paws" element={<ButterPaws />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Motion.main>
      <RouteEffects />
      <Footer />
    </>
  );
}
