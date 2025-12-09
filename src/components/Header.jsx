import React from "react";

const Header = ({ onSync = () => {}, onAnnouncement = () => {} }) => {
  return (
    <header className="global-header">
      <div className="global-header__titles">
        <p className="eyebrow">Bhutan Movie App</p>
        <h1>Creator Control Center</h1>
        <span>Monitor uploads, moderate content, and keep the library healthy.</span>
      </div>
      <div className="global-header__actions">
        <button className="ghost-btn" type="button" onClick={onSync}>
          Sync now
        </button>
        <button className="pill-btn" type="button" onClick={onAnnouncement}>
          New announcement
        </button>
      </div>
    </header>
  );
};

export default Header;
