import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function Login({ setUser }) {
  const [mode, setMode] = useState("login"); // "login" | "register"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const navigate = useNavigate();

  const isRegister = mode === "register";

  async function handleSubmit(e) {
    e.preventDefault();
    setErr("");
    setOk("");
    setLoading(true);

    try {
      const endpoint = isRegister ? "/api/register" : "/api/login";
      const body = isRegister ? { email, password, role } : { email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Fehler");

      if (isRegister) {
        setOk("Registrierung erfolgreich! Bitte einloggen.");
        setMode("login");
        return;
      }

      // Login: Token speichern & direkt /api/me laden → sofortige Daten im Dashboard
      if (!data.token) throw new Error("Kein Token erhalten");
      localStorage.setItem("token", data.token);

      const meRes = await fetch("/api/me", {
        headers: { Authorization: "Bearer " + data.token },
      });
      const me = await meRes.json();
      if (!meRes.ok) throw new Error(me.error || "Profil konnte nicht geladen werden");

      setUser({
        id: me.id,
        email: me.email,
        role: me.role,
        punkte: me.punkte ?? 0,
        level: me.level ?? 1,
        streak: me.streak ?? 0,
        badges: me.badges ?? [],
        totalBadges: me.totalBadges ?? 0,
      });

      navigate(me.role === "dozent" ? "/teacher" : "/student", { replace: true });
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-gradient-to-br from-emerald-50 via-white to-teal-50 px-4 py-8">
      <div className="w-full max-w-md">
        {/* Logo / Intro */}
        <div className="text-center mb-6">
          <div className="mx-auto grid place-items-center h-14 w-14 rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
            <span className="text-2xl">🎓</span>
          </div>
          <h1 className="mt-3 text-2xl font-semibold text-gray-900">Microlearning</h1>
          <p className="text-sm text-gray-600">Schnell einloggen & direkt weiterlernen.</p>
        </div>

        {/* Card */}
        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
          {/* Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-lg bg-gray-100 text-sm mb-5">
            <button
              className={`py-2 rounded-md transition ${
                !isRegister ? "bg-white shadow-sm" : "text-gray-600"
              }`}
              onClick={() => setMode("login")}
              type="button"
            >
              Anmelden
            </button>
            <button
              className={`py-2 rounded-md transition ${
                isRegister ? "bg-white shadow-sm" : "text-gray-600"
              }`}
              onClick={() => setMode("register")}
              type="button"
            >
              Registrieren
            </button>
          </div>

          {/* Alerts */}
          {err && (
            <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {err}
            </div>
          )}
          {ok && (
            <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {ok}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">E‑Mail</label>
              <input
                type="email"
                autoComplete="email"
                className="mt-1 w-full rounded-lg border border-gray-300 bg-gray-50 focus:border-emerald-500 focus:ring-emerald-500 px-3 py-2"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Passwort</label>
              <div className="mt-1 flex rounded-lg ring-1 ring-inset ring-gray-300 focus-within:ring-emerald-500">
                <input
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  className="w-full rounded-l-lg border-0 bg-transparent focus:ring-0 px-3 py-2"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="px-3 text-sm text-gray-600 hover:text-gray-900"
                  aria-label="Passwort anzeigen"
                >
                  {showPw ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            {isRegister && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Rolle</label>
                <select
                  className="mt-1 w-full rounded-lg border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="student">Student</option>
                  <option value="dozent">Dozent</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-emerald-600 py-2.5 text-white font-medium hover:bg-emerald-700 disabled:opacity-60"
            >
              {loading ? "Bitte warten…" : isRegister ? "Konto erstellen" : "Einloggen"}
            </button>

            {!isRegister && (
              <div className="text-center">
                <button
                  type="button"
                  className="text-sm text-gray-500 hover:text-gray-800"
                  onClick={() => alert("Passwort-Reset noch nicht implementiert.")}
                >
                  Passwort vergessen?
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-gray-500">
          Mit dem Login akzeptierst du unsere Nutzungsbedingungen.
        </p>
      </div>
    </div>
  );
}
