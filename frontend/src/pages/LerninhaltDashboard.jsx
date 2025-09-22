import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

function StatusPill({ done }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] sm:text-xs
      ${done ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"}`}>
      {done ? "✅ Abgeschlossen" : "🟡 Offen"}
    </span>
  );
}

function ActionButton({ onClick, children, variant="primary", className="" }) {
  const base = "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-medium transition";
  const styles = {
    primary: "bg-blue-600 text-white hover:bg-blue-700",
    warn: "bg-orange-500 text-white hover:bg-orange-600",
    ghost: "bg-white ring-1 ring-black/10 hover:bg-gray-50"
  }[variant];
  return <button onClick={onClick} className={`${base} ${styles} ${className}`}>{children}</button>;
}

function AttemptCard({ v, index, total, openAttempt, erfolgText }) {
  const num = total - index;
  const done = v.abgeschlossen;
  return (
    <li className="rounded-xl bg-white ring-1 ring-black/5 p-4 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        {/* Left */}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-semibold text-gray-900">
              {v.wiederholung && "🔁 Wiederholung · "}Versuch #{num}
            </p>
            <StatusPill done={done} />
          </div>
          <p className="mt-1 text-sm text-gray-600">
            {erfolgText(v)} · zuletzt am {new Date(v.updatedAt).toLocaleDateString()}
          </p>
        </div>

        {/* Right: Button -> unten auf Mobile, rechts auf Desktop */}
        <div className="sm:shrink-0">
          <ActionButton variant="ghost" onClick={() => openAttempt(v.id)} className="w-full sm:w-auto">
            Öffnen →
          </ActionButton>
        </div>
      </div>
    </li>
  );
}

export default function LerninhaltDashboard() {
  const { lerninhaltId } = useParams();
  const [lerninahlt, setLerninhalt] = useState(null);
  const [versuche, setVersuche] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");

    fetch(`/api/lerninhalte/${lerninhaltId}`, {
      headers: { Authorization: "Bearer " + token }
    })
      .then(res => res.json())
      .then(setLerninhalt)
      .catch(() => setLerninhalt(null));

    fetch(`/api/lerninhalte/${lerninhaltId}/versuche`, {
      headers: { Authorization: 'Bearer ' + token }
    })
      .then(res => res.json())
      .then(setVersuche);
  }, [lerninhaltId]);

  const handleNeuenVersuchStarten = async () => {
    const token = localStorage.getItem("token");

    try {
      const res = await fetch('/api/versuche', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token
        },
        body: JSON.stringify({ lerninhaltId })
      });

      if (!res.ok) throw new Error('Fehler beim Starten des Versuchs');
      const data = await res.json();
      navigate(`/versuche/${data.id}`);
    } catch (err) {
      console.error(err);
      alert('❌ Versuch konnte nicht gestartet werden');
    }
  };

  const berechneErfolg = (versuch) => {
  const bewertet = versuch.blocks?.filter(b => b.submitted && (
    'solution' in b || 'correctAnswers' in b || b.type === 'fillInTheBlank'
  ));

  const korrekt = bewertet?.filter(b => {
    if (b.solution !== undefined) {
      return b.userAnswer === b.solution;
    } else if (b.correctAnswers) {
      return Array.isArray(b.userAnswers)
        && JSON.stringify(b.userAnswers.sort()) === JSON.stringify(b.correctAnswers.sort());
    } else if (b.type === 'fillInTheBlank') {
      if (!Array.isArray(b.userAnswers) || !Array.isArray(b.blanks)) return false;
      return b.userAnswers.every((ans, i) =>
        ans.trim().toLowerCase() === b.blanks[i].trim().toLowerCase()
      );
    }
    return false;
  });

  const prozent = bewertet?.length ? Math.round((korrekt.length / bewertet.length) * 100) : null;
  return prozent !== null ? `${prozent}% korrekt` : 'Keine Bewertung';
};

const handleNurFehlerWiederholen = async () => {
  const token = localStorage.getItem("token");
  try {
    const res = await fetch('/api/versuche/only-wrong', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + token
      },
      body: JSON.stringify({ lerninhaltId })
    });

    const data = await res.json();

    if (!res.ok) throw new Error(data.error || 'Fehler beim Wiederholen');

    navigate(`/versuche/${data.id}`);
  } catch (err) {
    console.error(err);
    alert('❌ Wiederholung konnte nicht gestartet werden: ' + err.message);
  }
};

  if (!lerninahlt) return <p>⏳ Lade Daten...</p>;

  return (
    <div className="max-w-2xl mx-auto p-6">
      {/* Header-Card */}
      <div className="rounded-2xl bg-white shadow-sm ring-1 ring-black/5 p-6">
        <h1 className="text-2xl font-semibold text-gray-900">{lerninahlt.titel}</h1>
        {lerninahlt.beschreibung && (
          <p className="mt-1 text-gray-600">{lerninahlt.beschreibung}</p>
        )}

        {/* Button-Gruppe */}
        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <ActionButton onClick={handleNeuenVersuchStarten} className="w-full sm:w-auto">
            🧠 Neuen Versuch starten
          </ActionButton>

          {versuche.some(v => v.abgeschlossen) && (
            <ActionButton variant="warn" onClick={handleNurFehlerWiederholen} className="w-full sm:w-auto">
              🔁 Wiederhole nur falsche Aufgaben
            </ActionButton>
          )}
        </div>
      </div>

      {/* Vergangene Versuche */}
      <section className="mt-6 rounded-xl bg-white shadow-sm ring-1 ring-black/5 p-4 sm:p-6">
        <div className="flex items-center gap-2 mb-3">
          <span>🧪</span>
          <h2 className="text-lg font-semibold text-gray-900">Vergangene Versuche</h2>
        </div>

        {versuche.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center text-gray-600">
            📭 Noch keine Versuche durchgeführt.
          </div>
        ) : (
          <ul className="space-y-3">
            {versuche.map((v, i) => (
              <AttemptCard
                key={v.id}
                v={v}
                index={i}
                total={versuche.length}
                openAttempt={(id) => navigate(`/versuche/${id}`)}
                erfolgText={berechneErfolg}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
