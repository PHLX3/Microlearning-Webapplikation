import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

export default function ModuleDetail() {
  const { id } = useParams();
  const [modul, setModul] = useState(null);
  const [user, setUser] = useState(null);
  const [message, setMessage] = useState('');
  const [abschnitte, setAbschnitte] = useState([]);
  const [newTitle, setNewTitle] = useState('');
  const [lernInhalte, setLernInhalte] = useState({});
  const [formInputs, setFormInputs] = useState({});

  useEffect(() => {
    const token = localStorage.getItem('token');

    fetch('/api/me', {
      headers: { Authorization: 'Bearer ' + token }
    })
      .then(res => res.json())
      .then(setUser)
      .catch(() => setUser(null));

    fetch(`/api/modules/${id}`, {
      headers: { Authorization: 'Bearer ' + token }
    })
      .then(res => res.json())
      .then(setModul)
      .catch(err => console.error('Fehler beim Laden:', err));

    fetch(`/api/module/${id}/abschnitte`, {
      headers: { Authorization: 'Bearer ' + token }
    })
      .then(res => res.json())
      .then(setAbschnitte);
  }, [id]);

  const handleAddToLearning = () => {
    const token = localStorage.getItem('token');
    fetch('/api/learning', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token
      },
      body: JSON.stringify({ moduleId: modul.id })
    })
      .then(res => {
        if (!res.ok) throw new Error('Fehler beim Hinzufügen');
        return res.json();
      })
      .then(() => setMessage('✅ Zum Lernbereich hinzugefügt!'))
      .catch(err => setMessage('❌ ' + err.message));
  };

  const handleAddAbschnitt = async () => {
    const token = localStorage.getItem('token');
    if (!newTitle.trim()) return;

    const res = await fetch(`/api/module/${id}/abschnitt`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token
      },
      body: JSON.stringify({ titel: newTitle })
    });
    const abschnitt = await res.json();
    setAbschnitte([...abschnitte, abschnitt]);
    setNewTitle('');
  };

  const loadLerninhalte = (abschnittId) => {
    const token = localStorage.getItem('token');
    fetch(`/api/abschnitt/${abschnittId}/lerninhalte`, {
      headers: { Authorization: 'Bearer ' + token }
    })
      .then(res => res.json())
      .then(data =>
        setLernInhalte(prev => ({
          ...prev,
          [abschnittId]: Array.isArray(data)
            ? data.sort((a, b) => a.reihenfolge - b.reihenfolge)
            : []
        }))
      );
  };

  const handleAddLerninhalt = async (abschnittId) => {
    const token = localStorage.getItem('token');
    const { titel, typ, beschreibung } = formInputs[abschnittId] || {};
    if (!titel || !typ || !beschreibung) return;

    await fetch(`/api/abschnitt/${abschnittId}/lerninhalte`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token
      },
      body: JSON.stringify({ titel, typ, beschreibung })
    });

    loadLerninhalte(abschnittId);

    setFormInputs(prev => ({ ...prev, [abschnittId]: { titel: '', typ: '', beschreibung: '' } }));
  };

  const updateReihenfolge = async (id, neueReihenfolge, abschnittId) => {
    const token = localStorage.getItem('token');
    await fetch(`/api/lerninhalte/${id}/reihenfolge`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token
      },
      body: JSON.stringify({ reihenfolge: neueReihenfolge })
    });
    loadLerninhalte(abschnittId);
  };

  if (!modul) return <p>⏳ Modul wird geladen...</p>;

  return (
    //Header
    <div className="max-w-3xl mx-auto">
      <div className="rounded-2xl bg-white shadow-sm ring-1 ring-black/5 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">{modul.title}</h1>
            <p className="mt-1 text-gray-600">{modul.description}</p>
            <p className="mt-1 text-sm text-gray-500 italic">Fachbereich: {modul.department}</p>
          </div>

          {user?.role === 'student' && (
            <button
              className="shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition"
              onClick={handleAddToLearning}
            >
              <span>+</span> Zum Lernbereich
            </button>
          )}
        </div>

        {message && <p className="mt-4 text-sm text-emerald-700">{message}</p>}
      </div>

       {/* Abschnitte */}          
      <div className="mt-8">
        <h2 className="text-xl font-semibold text-gray-900 mb-3">Abschnitte</h2>

        {abschnitte.length === 0 && (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-600">
            📭 Noch keine Abschnitte vorhanden.
          </div>
        )}

        <div className="space-y-3">
          {abschnitte.map((a) => (
            <details
              key={a.id}
              className="group rounded-2xl bg-white shadow-sm ring-1 ring-black/5 overflow-hidden"
              onToggle={(e) => {
                if (e.currentTarget.open) loadLerninhalte(a.id);
              }}
            >
              {/* Summary-Kopf */}
              <summary className="flex items-center justify-between gap-4 cursor-pointer select-none px-4 py-3 bg-gray-50/80 hover:bg-gray-100">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 text-sm">
                    {a.titel?.[0]?.toUpperCase() || "A"}
                  </span>
                  <span className="font-medium text-gray-900">{a.titel}</span>
                </div>
                <span className="transition-transform group-open:rotate-180">▼</span>
              </summary>

              {/* Inhalt */}
              <div className="p-4 sm:p-5">
                <h3 className="text-sm font-semibold text-gray-700 mb-2">Lerninhalte</h3>

                <div className="space-y-3">
                  {(lernInhalte[a.id] || []).map((l) => (
                    <div key={l.id} className="rounded-xl ring-1 ring-black/5 bg-gray-50 p-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <strong className="text-gray-900">{l.titel}</strong>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200 text-gray-700">{l.typ}</span>
                          </div>
                          {l.beschreibung && (
                            <p className="mt-1 text-sm text-gray-600 line-clamp-2">{l.beschreibung}</p>
                          )}

                          {user?.role === 'student' && (
                            <a
                              href={`/module/${id}/abschnitt/${a.id}/lerninhalte/${l.id}`}
                              className="inline-flex items-center gap-2 mt-2 text-sm font-medium text-emerald-700 hover:underline"
                            >
                              📘 Lernen starten
                            </a>
                          )}
                        </div>

                        {user?.role === 'dozent' && (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={() => updateReihenfolge(l.id, l.reihenfolge - 1, a.id)}
                              className="px-2 py-1 text-sm rounded-lg bg-white ring-1 ring-black/5 hover:bg-gray-50"
                              title="Nach oben"
                            >
                              ⬆️
                            </button>
                            <button
                              onClick={() => updateReihenfolge(l.id, l.reihenfolge + 1, a.id)}
                              className="px-2 py-1 text-sm rounded-lg bg-white ring-1 ring-black/5 hover:bg-gray-50"
                              title="Nach unten"
                            >
                              ⬇️
                            </button>
                            <a
                              href={`/module/${id}/abschnitt/${a.id}/lerninhalte/${l.id}/edit`}
                              className="px-2 py-1 text-sm rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                              title="Bearbeiten"
                            >
                              🖉
                            </a>
                            <a
                              href={`/module/${id}/abschnitt/${a.id}/lerninhalte/${l.id}/view`}
                              className="px-2 py-1 text-sm rounded-lg bg-white ring-1 ring-black/5 hover:bg-gray-50"
                              title="Ansehen"
                            >
                              🔎
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Dozent: Formular zum Hinzufügen */}
                {user?.role === 'dozent' && (
                  <div className="mt-4 rounded-xl bg-gray-50 p-4 ring-1 ring-black/5">
                    <h4 className="text-sm font-semibold text-gray-700 mb-2">Neuen Lerninhalt hinzufügen</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Titel"
                        value={formInputs[a.id]?.titel || ''}
                        onChange={(e) =>
                          setFormInputs((prev) => ({ ...prev, [a.id]: { ...prev[a.id], titel: e.target.value } }))
                        }
                        className="w-full rounded-lg border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                      />
                      <input
                        type="text"
                        placeholder="Typ (Quiz, Text, Video)"
                        value={formInputs[a.id]?.typ || ''}
                        onChange={(e) =>
                          setFormInputs((prev) => ({ ...prev, [a.id]: { ...prev[a.id], typ: e.target.value } }))
                        }
                        className="w-full rounded-lg border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                      />
                      <button
                        onClick={() => handleAddLerninhalt(a.id)}
                        className="rounded-lg bg-emerald-600 text-white px-4 py-2 font-medium hover:bg-emerald-700"
                      >
                        Hinzufügen
                      </button>
                    </div>
                    <textarea
                      placeholder="Beschreibung"
                      value={formInputs[a.id]?.beschreibung || ''}
                      onChange={(e) =>
                        setFormInputs((prev) => ({ ...prev, [a.id]: { ...prev[a.id], beschreibung: e.target.value } }))
                      }
                      className="mt-3 w-full rounded-lg border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
                      rows={3}
                    />
                  </div>
                )}
              </div>
            </details>
          ))}
        </div>

        {/* Dozent: neuen Abschnitt erstellen */}
        {user?.role === 'dozent' && (
          <div className="mt-4 flex gap-2">
            <input
              className="flex-1 rounded-lg border-gray-300 focus:border-emerald-500 focus:ring-emerald-500"
              placeholder="Neuer Abschnittstitel"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <button
              onClick={handleAddAbschnitt}
              className="rounded-lg bg-blue-600 text-white px-4 py-2 font-medium hover:bg-blue-700"
            >
              Hinzufügen
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
