import { NavLink, Outlet } from "react-router-dom";
import React, { useEffect, useState } from "react";
export default function AppShell({ refreshUser }) {
  
  const [user, setUser] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch("/api/me", { headers: { Authorization: "Bearer " + token } })
      .then(r => r.json())
      .then(setUser)
      .catch(() => setUser(null));
  }, []);  

  return (
    
    
    <div className="min-h-screen bg-gray-50">
      {/* Topbar (nur Desktop) */}
      {user?.role === "student" && (
      <header className="hidden md:flex items-center justify-between px-6 h-14 bg-white/80 backdrop-blur ring-1 ring-black/5 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🎓</span>
          <span className="font-semibold">Microlearning</span>
        </div>
        <nav className="flex items-center gap-4 text-sm">
          <TopLink to="/student" label="Dashboard" onClick={refreshUser} />
          <TopLink to="/all-modules" label="Lernen" />
          <TopLink to="/all-modules" label="Module" />
          <TopLink to="/ranking" label="Rangliste" />
          <TopLink to="/badges" label="Badges" />
          {/* <TopLink to="/profile" label="Profil" /> */}
        </nav>
      </header>
      )}
      
      {user?.role === "student" ? (
        <div className="md:flex md:gap-6 md:px-6">
          <aside className="hidden md:block w-60 shrink-0 pt-4">
            <SideNav refreshUser={refreshUser}/>
          </aside>
          <main className="flex-1 px-4 pb-[76px] md:pb-8 pt-4 md:pt-6 max-w-6xl">
            <Outlet />
          </main>
        </div>
      ) : (
        <main className="px-4 pb-[76px] md:pb-8 pt-4 md:pt-6 max-w-6xl mx-auto">
          <Outlet />
        </main>
      )}


      {/* Bottom Navigation (nur Mobile) */}
      <BottomTabs refreshUser={refreshUser} />
    </div>
  );
}

/* --- Sub-Komponenten --- */

function TopLink({ to, label, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        "px-3 py-1.5 rounded-md " + (isActive ? "bg-emerald-100 text-emerald-700" : "text-gray-600 hover:text-gray-900")
      }
      end
    >
      {label}
    </NavLink>
  );
}

function SideNav({ refreshUser }) {
  const items = [
    { to: "/student", label: "Dashboard", icon: "🏠", onClick: refreshUser },
    { to: "/my-learning", label: "Lernen", icon: "📚" },
    { to: "/all-modules", label: "Module", icon: "📚" },
    { to: "/ranking", label: "Rangliste", icon: "🏆" },
    { to: "/badges", label: "Badges", icon: "🏅" },
    // { to: "/profile", label: "Profil", icon: "👤" },
  ];
  return (
    <nav className="space-y-1">
      {items.map((it) => (
        <NavLink
          key={it.to}
          to={it.to}
          onClick={it.onClick}
          className={({ isActive }) =>
            "flex items-center gap-3 px-3 py-2 rounded-xl text-sm " +
            (isActive
              ? "bg-white shadow-sm ring-1 ring-black/5 text-emerald-700"
              : "text-gray-700 hover:bg-white hover:shadow-sm hover:ring-1 hover:ring-black/5")
          }
          end
        >
          <span className="text-lg">{it.icon}</span>
          <span>{it.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function BottomTabs({ refreshUser }) {
  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur ring-1 ring-black/10"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Hauptnavigation"
    >
      <ul className="grid grid-cols-5">
        <TabItem to="/student" icon="🏠" label="Home" onClick={refreshUser}/>
        <TabItem to="/my-learning" icon="🧠" label="Lernen" />
        <TabItem to="/all-modules" icon="📚" label="Module" />
        <TabItem to="/ranking" icon="🏆" label="Ranks" />
        <TabItem to="/badges" icon="🏅" label="Badges" />
        {/* <TabItem to="/profile" icon="👤" label="Profil" /> */}
      </ul>
    </nav>
  );
}

function TabItem({ to, icon, label, onClick }) {
  return (
    <li>
      <NavLink
        to={to}
        onClick={onClick}
        className={({ isActive }) =>
          "flex flex-col items-center justify-center gap-1 py-2.5 text-xs " +
          (isActive ? "text-emerald-700" : "text-gray-500 hover:text-gray-800")
        }
        end
      >
        <span className="text-[20px]">{icon}</span>
        <span>{label}</span>
      </NavLink>
    </li>
  );
}