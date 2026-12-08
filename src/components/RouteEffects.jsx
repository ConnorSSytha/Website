import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router";
export default function RouteEffects() {
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const legacyAnchors = {
      "#butter-paws-case-study": "/#projects",
      "#experience": "/#about",
    };
    if (location.pathname === "/" && legacyAnchors[location.hash]) {
      navigate(legacyAnchors[location.hash], { replace: true });
      return;
    }
    const pageTitles = {
      "/": "Connor Sytha — Portfolio",
      "/projects/dance-vision": "Dance Vision — Connor Sytha",
    };
    document.title =
      pageTitles[location.pathname.replace(/\/$/, "") || "/"] ||
      "Page not found — Connor Sytha";
    const frame = requestAnimationFrame(() => {
      const target = location.hash
        ? document.getElementById(location.hash.slice(1))
        : document.querySelector("h1");
      if (location.hash && target)
        target.scrollIntoView({ behavior: "instant", block: "start" });
      else window.scrollTo({ top: 0, behavior: "instant" });
      if (target) {
        target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [location.key, location.pathname, location.hash, navigate]);
  return null;
}
