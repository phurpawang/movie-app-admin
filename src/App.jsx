import React, { useEffect, useRef, useState } from "react";
import { Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";
import MoviesList from "./pages/MoviesList";
import AddMovie from "./pages/AddMovie";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

function App() {
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const pushToast = (message, tone = "info") => {
    setToast({ message, tone });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => () => toastTimer.current && clearTimeout(toastTimer.current), []);

  const handleSync = () => {
    pushToast("Syncing latest catalog…", "info");
    setTimeout(() => pushToast("Catalog synced successfully", "success"), 1400);
  };

  const handleAnnouncement = () => {
    pushToast("Announcement composer coming soon.");
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="app-main">
        <Header onSync={handleSync} onAnnouncement={handleAnnouncement} />
        <div className="app-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/movies" element={<MoviesList />} />
            <Route path="/add-movie" element={<AddMovie />} />
          </Routes>
        </div>
        {toast ? (
          <div className={`toast toast--${toast.tone}`}>{toast.message}</div>
        ) : null}
      </div>
    </div>
  );
}

export default App;
