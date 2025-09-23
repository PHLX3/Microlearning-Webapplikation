import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import DailyQuestOverlay from "./DailyQuestOverlay";

function Stat({ icon, label, value }) {
  return (
    <div className="rounded-xl bg-white ring-1 ring-black/5 shadow-sm p-4 flex items-center gap-3">
      <div className="text-xl">{icon}</div>
      <div className="min-w-0">
        <div className="text-xs text-gray-500">{label}</div>
        <div className="text-base font-medium text-gray-900 truncate">{value}</div>
      </div>
    </div>
  );
}

function SectionHeader({ title, to, cta }) {
  return (
    <div className="flex items-center justify-between mb-5">
      <h2 className="text-2xl font-semibold text-gray-900">{title}</h2>
      {to && (
        <Link to={to} className="text-sm font-medium text-emerald-700 hover:underline">
          {cta}
        </Link>
      )}
    </div>
  );
}

function EmptyState({ emoji = "📭", title, subtitle }) {
  return (
    <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center">
      <div className="text-3xl">{emoji}</div>
      <h3 className="mt-2 text-lg font-semibold text-gray-900">{title}</h3>
      <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
    </div>
  );
}

function ModuleCard({ modul, highlight }) {
  return (
    <Link
      to={`/module/${modul.id}`}
      className={[
        "group block rounded-2xl p-5 shadow-sm ring-1 ring-black/5 bg-white hover:shadow-md transition",
        highlight ? "bg-emerald-50 ring-emerald-200" : "bg-white"
      ].join(" ")}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold text-gray-900">{modul.title}</h3>
        <span className="shrink-0 rounded-full bg-gray-100 text-gray-700 text-xs px-2 py-1">
          {modul.department}
        </span>
      </div>
      <p className="mt-2 text-sm text-gray-600 line-clamp-3">{modul.description}</p>
      <div className="mt-4 flex items-center gap-2 text-sm text-emerald-700">
        <span className="opacity-0 group-hover:opacity-100 transition">Weiter lernen</span>
        <span className="opacity-0 group-hover:opacity-100 transition">→</span>
      </div>
    </Link>
  );
}

function BadgePill({ badge }) {
  return (
    <div className="rounded-xl bg-white ring-1 ring-black/5 shadow-sm px-3 py-2 flex items-center gap-2">
      <span className="text-xl">{badge.icon}</span>
      <span className="text-sm font-medium text-gray-800">{badge.name}</span>
    </div>
  );
}

export default function StudentDashboard({ user, newBadges }) {
  const [modules, setModules] = useState([]);
  const [savedModules, setSavedModules] = useState([]);
  const [error, setError] = useState(null);
  const token = localStorage.getItem('token');
  const [showPopup, setShowPopup] = useState(newBadges?.length > 0);
  const [showQuests, setShowQuests] = useState(false);

  const remaining = 100 * (user.level ** 2) - user.punkte;
  const progress = Math.min(100, Math.round((user.punkte / (100 * (user.level ** 2))) * 100));
  const displayName = user.email?.split('@')[0] || user.email;

  // 📚 Alle verfügbaren Module laden
  useEffect(() => {
    if (!token) {
      setError('Kein Token gefunden.');
      return;
    }

    fetch('/api/modules/all', {
      headers: { Authorization: 'Bearer ' + token }
    })
      .then(res => res.json())
      .then((data) => {
        if (data.error) {
          setError(data.error);
        } else if (Array.isArray(data)) {
          setModules(data);
        }
      })
      .catch(() => setError('Fehler beim Laden der Module'));
  }, []);

  // 📌 Gespeicherte Module laden
  useEffect(() => {
    if (!token) return;

    fetch('/api/learning', {
      headers: { Authorization: 'Bearer ' + token }
    })
      .then(res => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setSavedModules(data);
        } else {
          console.error('Unerwartete Antwort:', data);
        }
      })
      .catch(err => console.error('Fehler beim Laden der Lernmodule:', err));
  }, []);

  useEffect(() => {
  if (newBadges?.length > 0) {
    setShowPopup(true);

    const timeout = setTimeout(() => {
      setShowPopup(false);
    }, 5000); // 5 Sekunden

    return () => clearTimeout(timeout);
  }
}, [newBadges]);

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 max-w-6xl mx-auto">
      <header className="mb-8">
        {/* Hauptkarte */}
        <div className="rounded-2xl bg-white shadow-sm ring-1 ring-black/5 overflow-hidden">
          <div className="relative">
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-emerald-50 to-teal-50" />
            <div className="p-6 sm:p-8">
              {/* Kopfzeile: Begrüßung + Badges */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-gray-500">Willkommen zurück</p>
                  <h1 className="text-3xl font-semibold text-gray-900 leading-tight">
                    👋 Hallo, {displayName}
                  </h1>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 text-sm font-medium rounded-full bg-emerald-100 text-emerald-700">
                    🎖️ Level {user.level}
                  </span>
                  <span className="px-3 py-1 text-sm font-medium rounded-full bg-gray-100 text-gray-700">
                    ⭐ {user.punkte} Punkte
                  </span>
                  <span className="px-3 py-1 text-sm font-medium rounded-full bg-orange-100 text-orange-700">
                    🔥 {user.streak} {user.streak === 1 ? 'Tag' : 'Tage'}
                  </span>
                </div>
              </div>

              {/* Progress + Restpunkte */}
              <div className="mt-6">
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Fortschritt zu Level {user.level + 1}</span>
                  <span>Noch {remaining} Punkte</span>
                </div>
                <div className="mt-2 h-3 w-full rounded-full bg-gray-200">
                  <div
                    className="h-3 rounded-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <p className="mt-4 text-gray-600">
                Willkommen in deiner Lernumgebung – entdecke spannende Inhalte.
              </p>
            </div>
          </div>
        </div>

        {/* Optionale Mini-Stats unter der Karte */}
        <div className="mt-4 hidden md:grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Stat icon="🔥" label="Lern‑Streak" value={`${user.streak} ${user.streak === 1 ? 'Tag' : 'Tage'}`} />
          <Stat icon="🏆" label="Aktuelles Level" value={user.level} />
          <Stat icon="⏫" label="Punkte bis Level‑Up" value={remaining} />
        </div>
      </header>

      {/* 📌 Mein Lernbereich */}
      <section className="mb-12">
        <SectionHeader
          title="📌 Mein Lernbereich"
          to={savedModules.length > 0 ? "/my-learning" : undefined}
          cta="Alle gespeicherten Module"
        />

        {savedModules.length === 0 ? (
          <EmptyState
            emoji="📚"
            title="Noch keine Module gespeichert"
            subtitle="Füge Module aus der Übersicht hinzu, um hier schneller weiterzulernen."
          />
        ) : (
          // Horizontal scroll auf Mobile, Grid ab md
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:[&>*]:min-w-0 overflow-x-auto md:overflow-visible pb-1">
            {savedModules.slice(0, 3).map((modul) => (
              <ModuleCard key={modul.id} modul={modul} highlight />
            ))}
          </div>
        )}
      </section>

      {/* 📚 Alle Module */}
      <section>
        <SectionHeader title="📚 Alle verfügbaren Module" />

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
            ⚠️ {error}
          </div>
        )}

        {modules.length === 0 && !error ? (
          <EmptyState
            emoji="🧩"
            title="Noch keine Module vorhanden"
            subtitle="Schau später wieder vorbei – neue Inhalte sind unterwegs."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((modul) => (
              <ModuleCard key={modul.id} modul={modul} />
            ))}
          </div>
        )}
      </section>

       {/* Badges */}   
      <section className="mt-10 max-w-6xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">🏅 Deine Badges</h3>
            <p className="text-sm text-gray-500">
              {user.badges?.length ?? 0} von {user.totalBadges} erhalten
            </p>
          </div>
          <Link
            to="/badges"
            className="rounded-full border border-yellow-300 bg-yellow-100 px-3 py-1 text-sm font-medium text-yellow-900 hover:bg-yellow-200 transition"
          >
            Alle anzeigen
          </Link>
        </div>

        <div className="mt-3 flex flex-wrap gap-3 w-full min-w-0">
          {user.badges?.length > 0 ? (
            user.badges.map((badge, i) => <BadgePill key={i} badge={badge} />)
          ) : (
            <div className="w-full">
              <EmptyState
                emoji="✨"
                title="Noch keine Badges"
                subtitle="Schließe Module und Quests ab, um Auszeichnungen zu erhalten."
              />
            </div>
          )}
        </div>
      </section>

      {/* Daily Quests*/}

      {showPopup && newBadges?.length > 0 && (
        <div className="fixed bottom-6 right-6 z-50">
          <div className="rounded-2xl bg-white/95 backdrop-blur border shadow-xl p-4 w-[280px] animate-fade-in-up">
            <h4 className="font-semibold text-emerald-700 mb-2">🎉 Neue Auszeichnung</h4>
            <div className="space-y-1">
              {newBadges.map((b, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-2xl">{b.icon}</span>
                  <span className="text-sm">{b.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {showQuests && <DailyQuestOverlay onClose={() => setShowQuests(false)} />}

      <button
        onClick={() => setShowQuests(true)}
        className="fixed bottom-24 right-6 z-40 grid place-items-center w-14 h-14 rounded-full bg-emerald-600 text-white shadow-lg ring-1 ring-black/10 hover:bg-emerald-700 transition text-3xl"
        title="Tägliche Quests"
      >
        🎯
      </button>
    </div>
  );
}
