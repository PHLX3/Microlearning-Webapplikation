import { useEffect, useState } from "react";

export default function Ranking() {
  const [rows, setRows] = useState([]);
  const [me, setMe] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const headers = { Authorization: "Bearer " + token };

    Promise.all([
      fetch("/api/leaderboard?limit=50", { headers }).then(async (r) => {
        if (!r.ok) throw new Error("Leaderboard HTTP " + r.status);
        return r.json();
      }),
      fetch("/api/leaderboard/me", { headers }).then(async (r) => {
        if (r.status === 401) return { me: null }; 
        if (!r.ok) throw new Error("Me HTTP " + r.status);
        return r.json();
      }),
    ])
      .then(([lb, meRes]) => {
        setRows(lb.leaderboard || []);
        setMe(meRes.me || null);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-6">⏳ Lade Rangliste…</div>;
  if (error) return <div className="p-6 text-red-700">Fehler: {error}</div>;

  const inTop = me && rows.some((r) => r.userId === me.userId);

  return (
    <div className="px-4 py-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-semibold text-gray-900 mb-4">🏆 Rangliste</h1>

      <div className="rounded-2xl bg-white shadow-sm ring-1 ring-black/5 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="text-left px-4 py-2 w-16">Platz</th>
              <th className="text-left px-4 py-2">—</th>
              <th className="text-right px-4 py-2">Level</th>
              <th className="text-right px-4 py-2">Badges</th>
              <th className="text-right px-4 py-2">Punkte</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const isMe = me && r.userId === me.userId;
              return (
                <tr
                  key={r.userId}
                  className={
                    "border-t last:border-b " +
                    (isMe ? "bg-emerald-50" : "bg-white hover:bg-gray-50")
                  }
                >
                  <td className="px-4 py-3 font-semibold">{medal(r.rank)}</td>
                  <td className="px-4 py-3 text-gray-500">
                    {isMe ? <span className="text-emerald-700 font-medium">Du</span> : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">{r.level}</td>
                  <td className="px-4 py-3 text-right">{r.badges}</td>
                  <td className="px-4 py-3 text-right font-medium">{r.punkte}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* eigene Platzierung, falls nicht in Top-N */}
      {me && !inTop && (
        <div className="mt-4 rounded-xl bg-white shadow-sm ring-1 ring-black/5 p-4">
          <div className="text-sm text-gray-600 mb-1">Deine Platzierung</div>
          <div className="flex items-center justify-between">
            <div className="font-semibold">{medal(me.rank)}</div>
            <div className="text-emerald-700 font-medium">Du</div>
            <div className="text-right">
              <div className="text-sm">Level {me.level}</div>
              <div className="text-sm">{me.badges} Badges</div>
            </div>
            <div className="text-right font-semibold">{me.punkte} Punkte</div>
          </div>
        </div>
      )}
    </div>
  );
}

function medal(rank) {
  if (rank === 1) return "🥇 1";
  if (rank === 2) return "🥈 2";
  if (rank === 3) return "🥉 3";
  return `#${rank}`;
}
