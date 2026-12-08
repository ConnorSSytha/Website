import { Link } from "react-router";
import "../styles/secondary.css";

export default function NotFound() {
  return (
    <section
      className="missing-page secondary-page"
      aria-labelledby="missing-title"
    >
      <p className="study-label">Error 404</p>
      <h1 id="missing-title">Page missing.</h1>
      <p>This address doesn’t lead to a page on my site.</p>
      <Link className="text-link study-action" to="/">
        Back to the homepage
      </Link>
    </section>
  );
}
