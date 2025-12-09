import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, token } = useAuth();
  const [form, setForm] = useState({ username: "admin", password: "admin123" });
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const destination = location.state?.from?.pathname || "/";

  useEffect(() => {
    if (token) {
      navigate(destination, { replace: true });
    }
  }, [destination, navigate, token]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    try {
      await login(form);
      navigate(destination, { replace: true });
    } catch (err) {
      console.warn("login failed", err);
      setStatus("Invalid credentials or server offline.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <p className="eyebrow">Bhutan Movie App</p>
        <h1>Admin console</h1>
        <p className="auth-copy">Sign in with your admin credentials to manage the catalog.</p>
        {status ? <p className="inline-status">{status}</p> : null}
        <form onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Username</span>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              autoComplete="username"
              required
            />
          </label>
          <label className="form-field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              autoComplete="current-password"
              required
            />
          </label>
          <button className="pill-btn" type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
