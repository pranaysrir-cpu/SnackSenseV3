import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-5">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gradient-purple mb-3">404</h1>
        <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
          Page not found
        </p>
        <Link href="/">
          <button className="px-6 py-3 rounded-xl text-white text-sm font-semibold gradient-purple scale-press"
            style={{ boxShadow: "var(--shadow-purple)" }}>
            Go Home
          </button>
        </Link>
      </div>
    </div>
  );
}
