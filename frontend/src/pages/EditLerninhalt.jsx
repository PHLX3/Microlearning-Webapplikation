import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import BlockToolbar from "./BlockToolbar";

export default function EditLerninhalt() {
  const { lerninhaltId } = useParams();
  const [titel, setTitel] = useState('');
  const [typ, setTyp] = useState('');
  const [blocks, setBlocks] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch(`/api/lerninhalte/${lerninhaltId}`, {
      headers: { Authorization: 'Bearer ' + token }
    })
      .then(res => res.json())
      .then(data => {
        setTitel(data.titel || '');
        setTyp(data.typ || '');
        try {
          const parsed = data.inhalt ? JSON.parse(data.inhalt) : [];
          setBlocks(Array.isArray(parsed) ? parsed : []);
        } catch {
          setBlocks([]);
        }
      });
  }, [lerninhaltId]);

  const addBlock = (type) => {
    const newBlock = {
      id: Date.now(),
      type,
      ...(type === 'text' && { content: '' }),
      ...(type === 'quiz' && { question: '', options: ['', ''], solution: 0 }),
      ...(type === 'video' && { url: '' }),
      ...(type === 'info' && { style: 'info', content: '' }),
      ...(type === 'code' && { language: 'javascript', code: '' }),
      ...(type === 'heading' && { text: '' }),
      ...(type === 'multipleChoice' && { question: '', options: ['', '', ''], correctAnswers: [] }),
      ...(type === 'fillInTheBlank' && { text: '', blanks: [] }),
      ...(type === 'image' && { url: '', file: null })
    };
    setBlocks([...blocks, newBlock]);
  };

  const handleSave = async () => {
    const token = localStorage.getItem('token');
    try{
      const res = await fetch(`/api/lerninhalte/${lerninhaltId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Bearer ' + token
        },
        body: JSON.stringify({
          titel,
          typ,
          inhalt: JSON.stringify(blocks)
        })
      });
      if (!res.ok) throw new Error("Fehler beim Speichern");

      setMessage("✅ Speicherung erfolgreich!");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
    console.error("Speichern fehlgeschlagen:", err);
    setMessage("❌ Fehler beim Speichern!");
    setTimeout(() => setMessage(""), 3000);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <BlockToolbar addBlock={addBlock} onSave={handleSave} />
    <div className="p-4 max-w-3xl mx-auto space-y-4">
      <h2 className="text-xl font-semibold">Lerninhalt bearbeiten</h2>

      {blocks.map((block, index) => (
        <div key={block.id} className="border p-4 rounded bg-gray-50 space-y-2">
          <div className="font-semibold">Typ: {block.type}</div>
          <div className="flex justify-end gap-2">
            <button
              onClick={() => {
                if (index === 0) return;
                const newBlocks = [...blocks];
                const temp = newBlocks[index - 1];
                newBlocks[index - 1] = newBlocks[index];
                newBlocks[index] = temp;
                setBlocks(newBlocks);
              }}
              className="text-sm bg-gray-200 px-2 py-1 rounded"
            >
              ⬆️
            </button>
            <button
              onClick={() => {
                if (index === blocks.length - 1) return;
                const newBlocks = [...blocks];
                const temp = newBlocks[index + 1];
                newBlocks[index + 1] = newBlocks[index];
                newBlocks[index] = temp;
                setBlocks(newBlocks);
              }}
              className="text-sm bg-gray-200 px-2 py-1 rounded"
            >
              ⬇️
            </button>
            <button
              onClick={() => {
                if (!window.confirm("Block wirklich löschen?")) return;
                const newBlocks = blocks.filter((_, i) => i !== index);
                setBlocks(newBlocks);
              }}
              className="text-sm bg-red-500 text-white px-2 py-1 rounded"
            >
              🗑️
            </button>
          </div>

          {block.type === 'text' && (
            <textarea
              className="w-full border p-2"
              value={block.content}
              onChange={(e) => {
                const newBlocks = [...blocks];
                newBlocks[index].content = e.target.value;
                setBlocks(newBlocks);
              }}
            />
          )}

          {block.type === 'quiz' && (
            <div className="space-y-2">
              <input
                className="w-full border p-2"
                placeholder="Frage"
                value={block.question}
                onChange={(e) => {
                  const newBlocks = [...blocks];
                  newBlocks[index].question = e.target.value;
                  setBlocks(newBlocks);
                }}
              />
              {block.options.map((opt, i) => (
                <input
                  key={i}
                  className="w-full border p-2"
                  placeholder={`Antwort ${i + 1}`}
                  value={opt}
                  onChange={(e) => {
                    const newBlocks = [...blocks];
                    newBlocks[index].options[i] = e.target.value;
                    setBlocks(newBlocks);
                  }}
                />
              ))}
              <select
                className="border p-2"
                value={block.solution}
                onChange={(e) => {
                  const newBlocks = [...blocks];
                  newBlocks[index].solution = parseInt(e.target.value);
                  setBlocks(newBlocks);
                }}
              >
                {block.options.map((_, i) => (
                  <option key={i} value={i}>Richtige Antwort {i + 1}</option>
                ))}
              </select>
            </div>
          )}

          {block.type === 'video' && (
            <input
              className="w-full border p-2"
              placeholder="Video-URL (YouTube oder MP4-Link)"
              value={block.url}
              onChange={(e) => {
                const newBlocks = [...blocks];
                newBlocks[index].url = e.target.value;
                setBlocks(newBlocks);
              }}
            />
          )}

          {block.type === 'info' && (
            <>
              <select
                className="border p-2"
                value={block.style}
                onChange={(e) => {
                  const newBlocks = [...blocks];
                  newBlocks[index].style = e.target.value;
                  setBlocks(newBlocks);
                }}
              >
                <option value="info">ℹ️ Info</option>
                <option value="warning">⚠️ Warnung</option>
                <option value="tip">💡 Tipp</option>
              </select>
              <textarea
                className="w-full border p-2"
                placeholder="Text der Info-Box"
                value={block.content}
                onChange={(e) => {
                  const newBlocks = [...blocks];
                  newBlocks[index].content = e.target.value;
                  setBlocks(newBlocks);
                }}
              />
            </>
          )}

          {block.type === 'code' && (
            <>
              <select
                className="border p-2"
                value={block.language}
                onChange={(e) => {
                  const newBlocks = [...blocks];
                  newBlocks[index].language = e.target.value;
                  setBlocks(newBlocks);
                }}
              >
                <option value="javascript">JavaScript</option>
                <option value="python">Python</option>
                <option value="html">HTML</option>
                <option value="css">CSS</option>
              </select>
              <textarea
                className="w-full border p-2 font-mono"
                rows={6}
                placeholder="Code eingeben..."
                value={block.code}
                onChange={(e) => {
                  const newBlocks = [...blocks];
                  newBlocks[index].code = e.target.value;
                  setBlocks(newBlocks);
                }}
              />
            </>
          )}

          {block.type === 'heading' && (
            <input
              type="text"
              className="w-full border p-2 font-bold"
              placeholder="Zwischenüberschrift (z. B. Aufgabe 1)"
              value={block.text}
              onChange={(e) => {
                const newBlocks = [...blocks];
                newBlocks[index].text = e.target.value;
                setBlocks(newBlocks);
              }}
            />
          )}

          {block.type === 'multipleChoice' && (
            <div>
              <input
                className="w-full border p-2 mb-2"
                placeholder="Frage"
                value={block.question}
                onChange={(e) => {
                  const newBlocks = [...blocks];
                  newBlocks[index].question = e.target.value;
                  setBlocks(newBlocks);
                }}
              />
              {block.options.map((opt, i) => (
                <div key={i} className="flex items-center gap-2 mb-1">
                  <input
                    className="border p-2 w-full"
                    placeholder={`Antwortoption ${i + 1}`}
                    value={opt}
                    onChange={(e) => {
                      const newBlocks = [...blocks];
                      newBlocks[index].options[i] = e.target.value;
                      setBlocks(newBlocks);
                    }}
                  />
                  <input
                    type="checkbox"
                    checked={block.correctAnswers.includes(i)}
                    onChange={(e) => {
                      const newBlocks = [...blocks];
                      const isChecked = e.target.checked;
                      if (isChecked) {
                        newBlocks[index].correctAnswers.push(i);
                      } else {
                        newBlocks[index].correctAnswers = newBlocks[index].correctAnswers.filter(val => val !== i);
                      }
                      setBlocks(newBlocks);
                    }}
                  />
                  <label>✅</label>
                </div>
              ))}
              <button
                onClick={() => {
                  const newBlocks = [...blocks];
                  newBlocks[index].options.push('');
                  setBlocks(newBlocks);
                }}
                className="text-sm bg-gray-200 px-2 py-1 rounded"
              >
                + Option
              </button>
            </div>
          )}

          {block.type === 'fillInTheBlank' && (
            <div className="space-y-2">
              <textarea
                className="w-full border p-2"
                placeholder='Text mit Platzhaltern, z. B.: "Die Hauptstadt von ___ ist ___."'
                value={block.text}
                onChange={(e) => {
                  const newText = e.target.value;
                  const blanks = (newText.match(/___/g) || []).map(() => '');
                  const newBlocks = [...blocks];
                  newBlocks[index].text = newText;
                  newBlocks[index].blanks = blanks;
                  setBlocks(newBlocks);
                }}
              />
              {block.blanks.map((answer, i) => (
                <input
                  key={i}
                  className="w-full border p-2"
                  placeholder={`Lösung für Lücke ${i + 1}`}
                  value={answer}
                  onChange={(e) => {
                    const newBlocks = [...blocks];
                    newBlocks[index].blanks[i] = e.target.value;
                    setBlocks(newBlocks);
                  }}
                />
              ))}
            </div>
          )}

          {block.type === 'image' && (
            <div className="space-y-2">
              <p className="font-semibold">Bild-Block</p>

              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      const newBlocks = [...blocks];
                      newBlocks[index].url = reader.result; // base64 URL
                      setBlocks(newBlocks);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />

              <p className="text-sm text-gray-600">Oder Bild-URL angeben:</p>
              <input
                className="w-full border p-2"
                placeholder="https://..."
                value={block.url}
                onChange={(e) => {
                  const newBlocks = [...blocks];
                  newBlocks[index].url = e.target.value;
                  setBlocks(newBlocks);
                }}
              />

              {block.url && (
                <img
                  src={block.url}
                  alt="Vorschau"
                  className="max-w-full h-auto border rounded mt-2"
                />
              )}
            </div>
          )}

        </div>
      ))}

      <button onClick={handleSave} className="bg-blue-600 text-white px-4 py-2 rounded">
        Speichern
      </button>
      {message && (
        <p className="mt-3 text-sm font-medium text-emerald-700">{message}</p>
      )}
    </div>
    </div>
  );
}
