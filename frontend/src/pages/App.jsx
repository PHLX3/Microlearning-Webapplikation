import '../styles/index.css';
import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './Login';
import TeacherDashboard from './TeacherDashboard';
import StudentDashboard from './StudentDashboard';
import CreateModule from './CreateModule';
import ModuleDetail from './ModuleDetail';
import AllModules from './AllModules';
import MyLearning from './MyLearning';
import EditLerninhalt from './EditLerninhalt';
import ViewLerninhalt from './ViewLerninhalt';
import LerninhaltDashboard from './LerninhaltDashboard';
import BadgeOverview from './BadgeOverview';
import AppShell from "./AppShell";
import Ranking from "./Ranking";

export default function App() {
  const [user, setUser] = useState(null);
  const [newBadges, setNewBadges] = useState([]);

  const refreshUser = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const res = await fetch('/api/me', {
        headers: { Authorization: 'Bearer ' + token }
      });
      if (!res.ok) throw new Error('Nicht autorisiert');

      const data = await res.json();
      setUser({
        id: data.id,
        email: data.email,
        role: data.role,
        punkte: data.punkte ?? 0,
        level: data.level ?? 1,
        streak: data.streak ?? 0,
        badges: data.badges,
        totalBadges: data.totalBadges
      });

      if (data.newBadges?.length > 0) {
        setNewBadges(data.newBadges);
      }
    } catch {
      localStorage.removeItem("token");
      setUser(null);
    }
  };

  useEffect(() => {
    refreshUser();
  }, []);

  if (!user) {
    return (
      <Router>
        <Routes>
          <Route path="*" element={<Login setUser={setUser} refreshUser={refreshUser} />} />
        </Routes>
      </Router>
    );
  }

  return (
    <Router>
      <Routes>
        {/* ------- Layout mit Navigation ------- */}
        <Route element={<AppShell refreshUser={refreshUser} />}>
          {/* Dashboard / Start */}
          <Route path="/student" element={<StudentDashboard user={user} newBadges={newBadges} refreshUser={refreshUser} />} />

          {/* Inhalte */}
          <Route path="/all-modules" element={<AllModules />} />
          <Route path="/module/:id" element={<ModuleDetail />} />
          <Route path="/module/:moduleId/abschnitt/:abschnittId/lerninhalte/:lerninhaltId" element={<LerninhaltDashboard />} />
          <Route path="/versuche/:versuchId" element={<ViewLerninhalt />} />

          {/* Badges & Lernen */}
          <Route path="/badges" element={<BadgeOverview />} />
          <Route path="/my-learning" element={<MyLearning />} />
          <Route path="/ranking" element={<Ranking />} />

          {/* Dozent */}
          {user.role === 'dozent' && (
            <Route path="/teacher" element={<TeacherDashboard user={user} />} />
          )}

          {/* Edit/Preview */}
          <Route path="/create-module" element={<CreateModule />} />
          <Route path="/module/:moduleId/abschnitt/:abschnittId/lerninhalte/:lerninhaltId/edit" element={<EditLerninhalt />} />
          <Route path="/module/:moduleId/abschnitt/:abschnittId/lerninhalte/:lerninhaltId/view" element={<ViewLerninhalt />} />

          {/* Fallback innerhalb des Layouts */}
          <Route
            path="/"
            element={<Navigate to={user.role === 'dozent' ? '/teacher' : '/student'} replace />}
          />
        </Route>

        {/* ------- Fallback komplett ------- */}
        <Route
          path="*"
          element={<Navigate to={user.role === 'dozent' ? '/teacher' : '/student'} replace />}
        />
      </Routes>
    </Router>
  );
}
