import Button from "../components/Button";
export default function NotFound() {
  return (
    <section className="not-found container">
      <p className="eyebrow">404</p>
      <h1>That page isn’t here.</h1>
      <p>You can find my work and contact details on the homepage.</p>
      <Button to="/">Return Home</Button>
    </section>
  );
}
