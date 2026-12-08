import { Navigate, Route, Routes, useLocation } from "react-router";
import { m as Motion, useReducedMotion } from "framer-motion";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import RouteEffects from "./components/RouteEffects";
import Home from "./pages/Home";
import DanceVisionProject from "./pages/DanceVisionProject";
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
        initial={reduced ? false : { y: 4 }}
        animate={{ y: 0 }}
        transition={{ duration: reduced ? 0 : 0.18, ease: "easeOut" }}
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/projects/dance-vision"
            element={<DanceVisionProject />}
          />
          <Route
            path="/projects/butter-paws"
            element={<Navigate to="/#projects" replace />}
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Motion.main>
      <RouteEffects />
      <Footer />
    </>
  );
}
