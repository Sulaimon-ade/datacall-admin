import React, { useState, useEffect, createContext, useContext } from 'react';
import { Routes, Route, Navigate, NavLink, useNavigate } from 'react-router-dom';
import { api } from './api';
import Login from './pages/Login';
import Overview from './pages/Overview';
import Users from './pages/Users';
import Calls from './pages/Calls';

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export default function App() {
  const [user, setUser] = useState(undefined); // undefined = loading

  useEffect(() => {
    const token = localStorage.getItem('dc_admin_token');
    if (!token) { setUser(null); return; }
    api.me()
      .then(u => setUser(u.is_admin ? u : null))
      .catch(() => { localStorage.removeItem('dc_admin_token'); setUser(null); });
  }, []);

  if (user === undefined) return <div className="loading">Loading…</div>;

  return (
    <AuthCtx.Provider value={{ user, setUser }}>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
        <Route path="/*" element={user ? <Shell /> : <Navigate to="/login" replace />} />
      </Routes>
    </AuthCtx.Provider>
  );
}

function Shell() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem('dc_admin_token');
    setUser(null);
    navigate('/login');
  }

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>DataCall Nigeria</h1>
          <span>Admin Dashboard</span>
        </div>
        <nav className="sidebar-nav">
          <NavLink to="/"      end className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
            <span className="nav-icon">📊</span> Overview
          </NavLink>
          <NavLink to="/users"    className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
            <span className="nav-icon">👥</span> Users
          </NavLink>
          <NavLink to="/calls"    className={({ isActive }) => 'nav-item' + (isActive ? ' active' : '')}>
            <span className="nav-icon">📞</span> Call Logs
          </NavLink>
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">Signed in as<br /><strong>{user.full_name}</strong></div>
          <button className="btn-logout" onClick={logout}>Sign out</button>
        </div>
      </aside>
      <main className="main">
        <Routes>
          <Route index        element={<Overview />} />
          <Route path="users" element={<Users />} />
          <Route path="calls" element={<Calls />} />
        </Routes>
      </main>
    </div>
  );
}
