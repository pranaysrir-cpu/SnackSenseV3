import { useState } from "react";
import { useAuth } from "@/lib/auth-context";

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    await new Promise((r) => setTimeout(r, 400)); // simulate brief loading

    const result =
      mode === "login"
        ? login(username, password)
        : register(username, password);

    if (!result.success) {
      setError(result.error || "Something went wrong");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-5" style={{ background: "var(--bg-primary)" }}>
      {/* Decorative gradient blobs */}
      <div
        className="fixed top-0 left-0 w-80 h-80 rounded-full opacity-30 blur-3xl pointer-events-none"
        style={{ background: "linear-gradient(135deg, #A78BFA, #7C5CFC)", transform: "translate(-30%, -30%)" }}
      />
      <div
        className="fixed bottom-0 right-0 w-96 h-96 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ background: "linear-gradient(135deg, #F97316, #FBBF24)", transform: "translate(30%, 30%)" }}
      />

      <div className="w-full max-w-sm relative z-10">
        {/* Logo / Brand */}
        <div className="text-center mb-8 animate-fade-up">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-purple shadow-lg mb-4">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            NutriScan
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>
            Snap. Track. Transform.
          </p>
        </div>

        {/* Auth card */}
        <div className="card-elevated p-6 animate-fade-up" style={{ animationDelay: "80ms" }}>
          {/* Mode toggle */}
          <div
            className="flex rounded-xl p-1 mb-6"
            style={{ background: "var(--bg-secondary)" }}
          >
            <button
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                mode === "login"
                  ? "bg-white shadow-sm"
                  : ""
              }`}
              style={{ color: mode === "login" ? "var(--accent-purple)" : "var(--text-muted)" }}
              onClick={() => { setMode("login"); setError(""); }}
            >
              Sign In
            </button>
            <button
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                mode === "register"
                  ? "bg-white shadow-sm"
                  : ""
              }`}
              style={{ color: mode === "register" ? "var(--accent-purple)" : "var(--text-muted)" }}
              onClick={() => { setMode("register"); setError(""); }}
            >
              Create Account
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{
                  background: "var(--bg-input)",
                  border: "1px solid var(--border-light)",
                  color: "var(--text-primary)",
                }}
                onFocus={(e) => (e.target.style.borderColor = "var(--accent-purple)")}
                onBlur={(e) => (e.target.style.borderColor = "var(--border-light)")}
                data-testid="input-username"
                autoComplete="username"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "register" ? "Create a password (4+ chars)" : "Enter your password"}
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{
                  background: "var(--bg-input)",
                  border: "1px solid var(--border-light)",
                  color: "var(--text-primary)",
                }}
                onFocus={(e) => (e.target.style.borderColor = "var(--accent-purple)")}
                onBlur={(e) => (e.target.style.borderColor = "var(--border-light)")}
                data-testid="input-password"
                autoComplete={mode === "register" ? "new-password" : "current-password"}
              />
            </div>

            {error && (
              <div
                className="px-4 py-2.5 rounded-xl text-xs font-medium animate-shake"
                style={{ background: "rgba(239, 68, 68, 0.08)", color: "var(--accent-red)" }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl text-white text-sm font-semibold transition-all scale-press disabled:opacity-60"
              style={{
                background: "linear-gradient(135deg, #7C5CFC, #A78BFA)",
                boxShadow: "var(--shadow-purple)",
              }}
              data-testid="button-submit"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  {mode === "login" ? "Signing in..." : "Creating account..."}
                </span>
              ) : (
                mode === "login" ? "Sign In" : "Create Account"
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs mt-6 animate-fade-up" style={{ color: "var(--text-muted)", animationDelay: "160ms" }}>
          {mode === "login"
            ? "Don't have an account? Tap 'Create Account' above."
            : "Already have an account? Tap 'Sign In' above."}
        </p>

        <p className="text-center text-xs mt-3" style={{ color: "var(--text-muted)" }}>
          Free forever · No subscriptions
        </p>
      </div>
    </div>
  );
}
