import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

export default function TeacherDashboard({ user }) {
  const [modules, setModules] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch('/api/modules', {
      headers: {
        Authorization: 'Bearer ' + token
      }
    })
      .then(res => res.json())
      .then(setModules);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Begrüßung */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900">
          👋 Hallo, {user.email}
        </h2>
        <p className="text-gray-600 mt-1">
          Willkommen zurück! Erstelle neue Module oder verwalte bestehende.
        </p>
      </div>

      {/* Button Neues Modul */}
      <Link
        to="/create-module"
        className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg shadow transition mb-8"
      >
        ➕ <span className="font-medium">Neues Modul erstellen</span>
      </Link>

      {/* Module-Grid */}
      {modules.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-300 rounded-xl p-10 text-center shadow-sm">
          <div className="text-3xl mb-2">📭</div>
          <h3 className="text-lg font-semibold text-gray-900">
            Noch keine Module vorhanden
          </h3>
          <p className="text-sm text-gray-500">
            Erstelle dein erstes Modul, um zu starten.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((modul) => (
            <div
              key={modul.id}
              className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-lg transition overflow-hidden flex flex-col"
            >
              {/* Card Header */}
              <div className="bg-emerald-50 px-4 py-3 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-emerald-700">
                  <Link
                    to={`/module/${modul.id}`}
                    className="hover:underline"
                  >
                    {modul.title}
                  </Link>
                </h3>
              </div>

              {/* Card Body */}
              <div className="p-4 flex-1">
                <p className="text-sm text-gray-700 line-clamp-3">
                  {modul.description}
                </p>
              </div>

              {/* Card Footer */}
              <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-500">
                Fachbereich: {modul.department}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
