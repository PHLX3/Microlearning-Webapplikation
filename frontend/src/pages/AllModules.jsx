import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

export default function AllModules() {
  const [modules, setModules] = useState([]);
  const [q, setQ] = useState("");
  const [dep, setDep] = useState("ALL"); 
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch("/api/modules/all", { headers: { Authorization: "Bearer " + token } })
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then((arr) => {
        const normalized = (arr || []).map((m) => ({
          id: m.id,
          title: m.title ?? m.titel ?? "Ohne Titel",
          description: m.description ?? m.beschreibung ?? "",
          department: m.department ?? m.fachbereich ?? "—",
        }));
        setModules(normalized);
      })
      .catch((e) => setError(e.message));
  }, []);

  // Alle verfügbaren Fachbereiche aus den Daten ableiten
  const departments = useMemo(() => {
    const set = new Set(modules.map(m => m.department).filter(Boolean));
    return ["ALL", ...Array.from(set).sort()]; // "ALL" = kein Filter
  }, [modules]);

  // Suche + Filter kombinieren
  const filtered = modules.filter(m => {
    const matchesDep = dep === "ALL" || m.department === dep;
    const text = [m.title, m.description, m.department].join(" ").toLowerCase();
    const matchesQ = text.includes(q.toLowerCase());
    return matchesDep && matchesQ;
  });

  return (
    <div className="px-4 py-6">
      {/* Header mit Suche + Filter */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-semibold text-gray-900">Alle Module</h1>

        <div className="flex items-center gap-3 sm:ml-auto">
          {/* Fachbereich-Filter */}
          <select
            value={dep}
            onChange={(e) => setDep(e.target.value)}
            className="rounded-lg border-gray-300 text-sm focus:border-emerald-500 focus:ring-emerald-500"
          >
            {departments.map(d => (
              <option key={d} value={d}>
                {d === "ALL" ? "Alle Fachbereiche" : d}
              </option>
            ))}
          </select>

          {/* Suche */}
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Suchen…"
            className="w-56 rounded-lg border-gray-300 text-sm focus:border-emerald-500 focus:ring-emerald-500"
          />
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-red-700">⚠️ {error}</div>
      )}

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-center text-gray-600">
          Keine Module gefunden.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((m) => (
            <Link
              key={m.id}
              to={`/module/${m.id}`}
              className="block rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 hover:shadow-md transition"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-semibold text-gray-900">{m.title}</h3>
                <span className="shrink-0 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
                  {m.department}
                </span>
              </div>
              {m.description && (
                <p className="mt-2 text-sm text-gray-600 line-clamp-3">{m.description}</p>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
