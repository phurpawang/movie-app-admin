import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const links = [
  { label: "Dashboard", to: "/" },
  { label: "Movies", to: "/movies" },
  { label: "Add movie", to: "/add-movie" },
];

const Sidebar = () => {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <div className="sidebar__logo">🎬</div>
        <div>
          <p className="eyebrow">Admin</p>
          <strong>Bhutan Movie App</strong>
        </div>
      </div>
      <nav>
        <ul className="nav-list">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `nav-link${isActive ? " nav-link--active" : ""}`
                }
                end={link.to === "/"}
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="sidebar__profile">
        <div>
          <p>{admin?.name || "Admin"}</p>
          <span>{admin?.email || "admin@example.com"}</span>
        </div>
        <button className="sidebar__logout" type="button" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
