import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useNavigate } from "react-router-dom";

function SectionHeader({ title, subtitle }) {
  return (
    <div className="mb-5">
      <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900">{title}</h1>
      {subtitle && <p className="text-gray-600 mt-1">{subtitle}</p>}
    </div>
  );
}

function SavedModuleCard({ modul, onRemove }) {
  return (
    <div className="group rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 hover:shadow-md transition">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link to={`/module/${modul.id}`} className="block">
            <h3 className="text-lg font-semibold text-gray-900 group-hover:underline">
              {modul.title}
            </h3>
          </Link>
          {modul.description && (
            <p className="mt-1 text-sm text-gray-600 line-clamp-2">{modul.description}</p>
          )}
          <div className="mt-2">
            <span className="inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
              {modul.department}
            </span>
          </div>
        </div>

        {/* Remove Button */}
        <button
          onClick={onRemove}
          className="shrink-0 rounded-lg px-2.5 py-1.5 text-sm bg-white ring-1 ring-black/10 hover:bg-gray-50 text-red-600"
          title="Aus Lernbereich entfernen"
        >
          ✖
        </button>
      </div>

      {/* Footer zuletzt gelernt ) */}
      {/* <div className="mt-3 text-xs text-gray-500">Zuletzt geöffnet: …</div> */}
    </div>
  );
}

function EmptyState() {
  const navigate = useNavigate();
  return (
    <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
      <div className="text-3xl">📭</div>
      <h3 className="mt-2 text-lg font-semibold text-gray-900">Noch keine Lernmodule gespeichert</h3>
      <p className="mt-1 text-sm text-gray-600">
        Füge Module aus der Übersicht hinzu, um hier schnell weiterzulernen.
      </p>
      <button
        onClick={() => navigate("/all-modules")}
        className="mt-4 inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700"
      >
        📚 Module entdecken
      </button>
    </div>
  );
}

export default function MyLearning() {
  const [modules, setModules] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      setError('Kein Token gefunden');
      return;
    }

    fetch('/api/learning', {
      headers: {
        Authorization: 'Bearer ' + token
      }
    })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setModules(data);
        } else {
          setError('Unerwartete Antwort vom Server');
          console.error('Fehler:', data);
        }
      })
      .catch(err => {
        console.error('Netzwerkfehler:', err);
        setError('Netzwerkfehler beim Laden der Lernmodule');
      });
  }, []);

  const handleRemove = (id) => {
    const token = localStorage.getItem('token');
    if (!window.confirm('Möchtest du dieses Modul wirklich entfernen?')) return;

    fetch(`/api/learning/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: 'Bearer ' + token
      }
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setModules(prev => prev.filter(m => m.id !== id));
        } else {
          setError('Fehler beim Entfernen');
          console.error(data);
        }
      })
      .catch(err => {
        console.error('Netzwerkfehler beim Entfernen:', err);
        setError('Netzwerkfehler beim Entfernen des Moduls');
      });
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-6">
      <SectionHeader
        title="📌 Meine gespeicherten Lernmodule"
        subtitle="Deine persönlichen Favoriten auf einen Blick."
      />

      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700">
          ⚠️ {error}
        </div>
      )}

      {modules.length === 0 ? (
        <EmptyState onBrowse={() => navigate('/all-modules')} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {modules.map((modul) => (
            <SavedModuleCard
              key={modul.id}
              modul={modul}
              onRemove={() => handleRemove(modul.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
