import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useNavigate } from 'react-router-dom';

export default function ViewLerninhalt() {
  const { versuchId, lerninhaltId } = useParams();
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const [popup, setPopup] = useState(null);

  const saveProgress = (updatedBlocks) => {
  const token = localStorage.getItem('token');
  fetch(`/api/versuche/${versuchId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + token
    },
    body: JSON.stringify({
      blocks: updatedBlocks,
    })
  });
};

  useEffect(() => {
  const token = localStorage.getItem('token');

  const loadFromVersuch = async () => {
    const res = await fetch(`/api/versuche/${versuchId}`, {
      headers: { Authorization: 'Bearer ' + token }
    });
    const data = await res.json();
    console.log("📦 Versuch geladen:", data);

    if (!data.blocks) {
      setError('❌ Blocks fehlen im Versuch.');
      return;
    }

    const parsed = typeof data.blocks === 'string' ? JSON.parse(data.blocks) : data.blocks;

    if (!Array.isArray(parsed)) {
      setError('❌ Blocks sind kein Array.');
      return;
    }

    setBlocks(parsed);
  };

  const loadFromLerninhalt = async () => {
    const res = await fetch(`/api/lerninhalte/${lerninhaltId}`, {
      headers: { Authorization: 'Bearer ' + token }
    });
    const data = await res.json();
    console.log("📦 Lerninhalt geladen (Vorschau):", data);

    if (!data.inhalt) {
      setError('❌ Inhalt fehlt im Lerninhalt.');
      return;
    }

    const parsed = typeof data.inhalt === 'string' ? JSON.parse(data.inhalt) : data.inhalt;

    if (!Array.isArray(parsed)) {
      setError('❌ Inhalt ist kein Array.');
      return;
    }

    setBlocks(parsed);
  };

  if (versuchId) {
    loadFromVersuch().catch(() => setError('❌ Fehler beim Laden des Versuchs.'));
  } else if (lerninhaltId) {
    loadFromLerninhalt().catch(() => setError('❌ Fehler beim Laden des Lerninhalts.'));
  } else {
    setError('❌ Keine gültige ID in der URL.');
  }

  setLoading(false);
}, [versuchId, lerninhaltId]);

  if (loading) return <p className="p-4">⏳ Lade Inhalt...</p>;
  if (error) return <p className="p-4 text-red-600">❌ {error}</p>;
  // Blöcke gruppieren nach 'heading'
  const groupedBlocks = [];
  let currentGroup = [];

  blocks.forEach(block => {
    if (block.type === 'heading') {
      if (currentGroup.length) {
        groupedBlocks.push(currentGroup);
      }
      currentGroup = [block];
    } else {
      currentGroup.push(block);
    }
  });

  if (currentGroup.length) {
    groupedBlocks.push(currentGroup);
  }

  return (
    <div className="p-4 max-w-3xl mx-auto space-y-6">
      {popup && (
        <div className="fixed top-5 left-1/2 transform -translate-x-1/2 bg-green-500 text-white px-6 py-3 rounded shadow-lg z-50 animate-fade-in-out">
          {popup}
        </div>
      )}
      {groupedBlocks.map((group, i) => (
        <div key={i} className="border rounded overflow-hidden shadow-sm">
          {group.map((block, index) => (
            <div
              key={block.id}
              className={`p-4 ${block.type === 'heading' ? 'bg-gray-100 font-bold text-lg' : 'bg-white border-t'}`}
            >
              {block.type === 'heading' && <div>{block.text}</div>}

              {block.type === 'text' && <p className="whitespace-pre-line">{block.content}</p>}

              {block.type === 'quiz' && (
                <div className="space-y-2">
                  <p className="font-semibold">{block.question}</p>

                  {block.options.map((opt, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={`quiz-${block.id}`}
                        id={`quiz-${block.id}-${i}`}
                        disabled={block.submitted}
                        onChange={() => {
                          const updatedBlocks = [...blocks];
                          const current = updatedBlocks.find(b => b.id === block.id);
                          current.userAnswer = i;
                          setBlocks(updatedBlocks);
                          saveProgress(updatedBlocks);
                        }}
                        checked={block.userAnswer === i}
                      />
                      <label htmlFor={`quiz-${block.id}-${i}`}>{opt}</label>
                    </div>
                  ))}

                  {!block.submitted && (
                    <button
                      onClick={() => {
                        const updatedBlocks = [...blocks];
                        const current = updatedBlocks.find(b => b.id === block.id);
                        current.submitted = true;
                        setBlocks(updatedBlocks);
                        saveProgress(updatedBlocks);
                      }}
                      disabled={typeof block.userAnswer !== 'number'}
                      className="mt-2 px-4 py-1 bg-blue-600 text-white rounded disabled:opacity-50"
                    >
                      Überprüfen
                    </button>
                  )}

                  {block.submitted && (
                    <p className="text-sm mt-2 font-medium text-gray-700">
                      {block.userAnswer === block.solution
                        ? '✅ Richtig!'
                        : `❌ Falsch. Richtige Antwort: ${block.options[block.solution]}`}
                    </p>
                  )}
                </div>
              )}

              {/* Videoblock */}
              {block.type === 'video' && (
                block.url.includes('youtube.com') || block.url.includes('youtu.be') ? (
                  <div className="aspect-video">
                    <iframe
                      src={block.url.replace('watch?v=', 'embed/')}
                      title="Video"
                      allowFullScreen
                      className="w-full h-full rounded"
                    />
                  </div>
                ) : (
                  <video controls className="w-full rounded">
                    <source src={block.url} />
                    Dein Browser unterstützt dieses Video nicht.
                  </video>
                )
              )}

              {block.type === 'info' && (
                <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-900 p-2 rounded">
                  {block.content}
                </div>
              )}

              {block.type === 'code' && (
                <pre className="bg-black text-white text-sm p-3 rounded overflow-x-auto">
                  <code>{block.code}</code>
                </pre>
              )}

              {block.type === 'multipleChoice' && (
                <div className="space-y-2">
                  <p className="font-semibold">{block.question}</p>

                  {block.options.map((opt, i) => {
                    const isSelected = block.userAnswers?.includes(i);
                    const isSubmitted = block.submitted;
                    const isCorrect = block.correctAnswers?.includes(i);

                    let bg = 'bg-white';
                    if (isSubmitted) {
                      if (isCorrect && isSelected) bg = 'bg-green-200';
                      else if (!isCorrect && isSelected) bg = 'bg-red-200';
                      else if (isCorrect) bg = 'bg-green-100';
                    } else if (isSelected) {
                      bg = 'bg-blue-100';
                    }

                    return (
                      <div
                        key={i}
                        className={`border rounded px-3 py-2 cursor-pointer ${bg}`}
                        onClick={() => {
                          if (block.submitted) return;

                          const updatedBlocks = [...blocks];
                          const current = updatedBlocks.find(b => b.id === block.id);
                          if (!current.userAnswers) current.userAnswers = [];

                          if (current.userAnswers.includes(i)) {
                            current.userAnswers = current.userAnswers.filter(a => a !== i);
                          } else {
                            current.userAnswers.push(i);
                          }

                          setBlocks(updatedBlocks);
                          saveProgress(updatedBlocks);
                        }}
                      >
                        {opt}
                      </div>
                    );
                  })}

                  {!block.submitted && (
                    <button
                      onClick={() => {
                        const updatedBlocks = [...blocks];
                        const current = updatedBlocks.find(b => b.id === block.id);
                        current.submitted = true;
                        setBlocks(updatedBlocks);
                        saveProgress(updatedBlocks);
                      }}
                      className="mt-2 px-4 py-2 bg-blue-600 text-white rounded"
                    >
                      Überprüfen
                    </button>
                  )}

                  {block.submitted && (
                    <div className="text-sm text-gray-600">
                      Richtige Antwort(en):{' '}
                      {block.correctAnswers.map(i => block.options[i]).join(', ')}
                    </div>
                  )}
                </div>
              )}

              {block.type === 'fillInTheBlank' && (
                <div className="space-y-2">
                  <p className="text-gray-800">
                    {block.text.split('___').map((part, i) => (
                      <span key={i}>
                        {part}
                        {i < block.blanks.length && (
                          <input
                            type="text"
                            className={`border-b mx-1 px-1 w-28 inline-block ${
                              block.submitted
                                ? block.userAnswers?.[i]?.trim().toLowerCase() === block.blanks[i].trim().toLowerCase()
                                  ? 'border-green-500'
                                  : 'border-red-500'
                                : 'border-black'
                            }`}
                            value={block.userAnswers?.[i] || ''}
                            onChange={(e) => {
                              const updatedBlocks = [...blocks];
                              const current = updatedBlocks.find(b => b.id === block.id);
                              if (!current.userAnswers) current.userAnswers = [];
                              current.userAnswers[i] = e.target.value;
                              setBlocks(updatedBlocks);
                              saveProgress(updatedBlocks);
                            }}
                            disabled={block.submitted}
                          />
                        )}
                      </span>
                    ))}
                  </p>

                  {!block.submitted && (
                    <button
                      onClick={() => {
                        const updatedBlocks = [...blocks];
                        const current = updatedBlocks.find(b => b.id === block.id);
                        current.submitted = true;
                        setBlocks(updatedBlocks);
                        saveProgress(updatedBlocks);
                      }}
                      className="mt-2 px-4 py-2 bg-blue-600 text-white rounded"
                    >
                      Überprüfen
                    </button>
                  )}

                  {block.submitted && (
                    <div className="text-sm text-gray-700 mt-2">
                      {block.userAnswers?.every((ans, i) =>
                        ans.trim().toLowerCase() === block.blanks[i].trim().toLowerCase()
                      )
                        ? '✅ Alles korrekt!'
                        : '❌ Einige Antworten sind falsch.'}
                    </div>
                  )}
                </div>
              )}

              {block.type === 'image' && block.url && (
                <div className="space-y-2 text-center">
                  <img
                    src={block.url}
                    alt="Bildinhalt"
                    className="mx-auto max-w-full rounded shadow"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      ))}

      {/* ✅ Versuch abschließen-Button */}
      <div className="pt-8">
        <button
          onClick={async () => {
            const token = localStorage.getItem('token');
            await fetch(`/api/versuche/${versuchId}`, {
              method: 'PATCH',
              headers: {
                'Content-Type': 'application/json',
                Authorization: 'Bearer ' + token
              },
              body: JSON.stringify({ abgeschlossen: true, blocks })
            });

            setPopup("🎉 Versuch abgeschlossen! Punkte wurden gutgeschrieben.");
            setTimeout(() => navigate(-1), 3000); // automatisch zurück nach 3 Sekunden
          }}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          ✅ Versuch abschließen
        </button>
      </div>
    </div>
  );
}