import React, { useState } from 'react';

export default function CreateModule() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [department, setDepartment] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !department) return;

    const token = localStorage.getItem('token');
    const res = await fetch('/api/modules', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token
      },
      body: JSON.stringify({ title, description, department })
    });

    if (res.ok) setSuccess(true);
  };

  return (
    <div className="max-w-xl mx-auto bg-white shadow-md p-6 rounded-xl space-y-4 mt-8">
      <h2 className="text-2xl font-bold text-primary">📘 Modul erstellen</h2>

      {success && <p className="text-green-600">Modul erfolgreich erstellt!</p>}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block font-medium">Titel *</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" required />
        </div>

        <div>
          <label className="block font-medium">Beschreibung *</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows="4" className="w-full border rounded px-3 py-2 mt-1" required />
        </div>

        <div>
          <label className="block font-medium">Fachbereich *</label>
          <select value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full border rounded px-3 py-2 mt-1" required>
            <option value="">-- Fachbereich wählen --</option>
            <option>Informatik</option>
            <option>BWL</option>
            <option>Design</option>
            <option>Elektrotechnik</option>
          </select>
        </div>

        <button type="submit" className="bg-primary text-white px-4 py-2 rounded hover:bg-green-600">
          Modul erstellen
        </button>
      </form>
    </div>
  );
}
