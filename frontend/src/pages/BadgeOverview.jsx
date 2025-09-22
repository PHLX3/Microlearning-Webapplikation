import { useEffect, useState } from 'react';

export default function BadgeOverview() {
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch('/api/badges/overview', {
      headers: { Authorization: 'Bearer ' + token }
    })
      .then(res => res.json())
      .then(setBadges)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-center mt-6">⏳ Lade Badges...</p>;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">🏅 Alle Badges</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
        {badges.map((badge) => (
          <div
            key={badge.id}
            className={`p-4 rounded-xl border text-center shadow-sm transition duration-200 ${
              badge.erhalten
                ? 'bg-green-50 border-green-300'
                : 'bg-gray-100 border-gray-300 opacity-60'
            }`}
          >
            <div className="text-4xl mb-2">{badge.icon}</div>
            <p className="font-semibold text-sm">{badge.name}</p>
            <p className="text-xs text-gray-500 mt-1">
              {badge.erhalten ? '✔️ Erhalten' : '🔒 Noch nicht erhalten'}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}