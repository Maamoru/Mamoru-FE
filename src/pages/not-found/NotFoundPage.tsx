import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <Link to="/" className="text-sm font-medium underline">
        Back to home
      </Link>
    </section>
  );
}
