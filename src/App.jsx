import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { LoginPage } from './pages/LoginPage';
import { ServicesPage } from './pages/ServicesPage';
import './App.css';

export function App() {
  const [user, setUser] = useState(() => {
    const saved = sessionStorage.getItem('endsol_user');
    return saved ? JSON.parse(saved) : null;
  });

  const handleLogin = (loggedInUser) => {
    sessionStorage.setItem('endsol_user', JSON.stringify(loggedInUser));
    setUser(loggedInUser);
  };

  const handleLogout = () => {
    sessionStorage.removeItem('endsol_user');
    setUser(null);
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/services" replace />
            ) : (
              <LoginPage onLogin={handleLogin} />
            )
          }
        />
        <Route
          path="/services"
          element={
            user ? (
              <div className="dashboard-layout">
                <Sidebar user={user} onLogout={handleLogout} />
                <main className="dashboard-main">
                  <ServicesPage />
                </main>
              </div>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="*"
          element={<Navigate to={user ? '/services' : '/login'} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
