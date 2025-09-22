import { useEffect, useState } from "react";

export default function DailyQuestOverlay({ onClose }) {
  const [quests, setQuests] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch("/api/quests/today", {
      headers: { Authorization: "Bearer " + token },
    })
      .then((res) => res.json())
      .then(setQuests)
      .catch((err) => console.error("Fehler beim Laden der Quests:", err));
  }, []);

  return (
    <div className="fixed bottom-20 right-6 bg-white border rounded-xl shadow-lg w-80 max-h-[80vh] overflow-auto z-50">
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="text-lg font-semibold">📅 Tägliche Quests</h2>
        <button onClick={onClose} className="text-gray-500 hover:text-black">✖</button>
      </div>
      <ul className="p-4 space-y-3">
        {quests.map((q) => (
          <li key={q.id} className="border rounded px-3 py-2 flex justify-between items-center">
            <div>
              <p className="font-medium">{q.quest.text}</p>
              <p className="text-sm text-gray-500">{q.quest.points} Punkte</p>
            </div>
            {q.abgeschlossen ? (
              <span className="text-green-500 font-bold">✅</span>
            ) : (
              <span className="text-yellow-400 font-bold">🔒</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
