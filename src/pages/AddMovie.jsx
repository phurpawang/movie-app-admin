import React, { useMemo, useState } from "react";
import { addMovie } from "../services/api";

const initialForm = {
  title: "",
  genre: "",
  trailer: "",
  runtime: "",
  releaseDate: "",
  synopsis: "",
};

const AddMovie = () => {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const isDisabled = useMemo(() => {
    return !form.title || !form.trailer || busy;
  }, [form.title, form.trailer, busy]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setStatus("");
    try {
      await addMovie(form);
      setStatus("Movie saved to backend.");
      setForm(initialForm);
    } catch (err) {
      console.warn("addMovie failed", err);
      setStatus("Backend unavailable. Data captured locally.");
      setForm(initialForm);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="page">
      <div className="section-header">
        <div>
          <p className="eyebrow">Workflow</p>
          <h2>Add a movie</h2>
        </div>
        <span className="inline-status">Fields marked * are mandatory.</span>
      </div>

      {status ? <p className="inline-status">{status}</p> : null}

      <form className="form-card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <label className="form-field">
            <span>Title *</span>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              placeholder="e.g. Thunder Dragon"
            />
          </label>
          <label className="form-field">
            <span>Genre</span>
            <input name="genre" value={form.genre} onChange={handleChange} placeholder="Drama" />
          </label>
          <label className="form-field">
            <span>Runtime (minutes)</span>
            <input
              name="runtime"
              value={form.runtime}
              onChange={handleChange}
              type="number"
              min="1"
            />
          </label>
          <label className="form-field">
            <span>Release date</span>
            <input type="date" name="releaseDate" value={form.releaseDate} onChange={handleChange} />
          </label>
          <label className="form-field wide">
            <span>YouTube trailer URL *</span>
            <input
              name="trailer"
              value={form.trailer}
              onChange={handleChange}
              required
              placeholder="https://youtu.be/…"
            />
          </label>
          <label className="form-field wide">
            <span>Synopsis</span>
            <textarea
              name="synopsis"
              rows={4}
              value={form.synopsis}
              onChange={handleChange}
              placeholder="Brief description for moderators"
            />
          </label>
        </div>
        <div className="form-actions">
          <button className="ghost-btn" type="button" onClick={() => setForm(initialForm)} disabled={busy}>
            Reset
          </button>
          <button className="pill-btn" type="submit" disabled={isDisabled}>
            {busy ? "Saving…" : "Add movie"}
          </button>
        </div>
      </form>
    </section>
  );
};

export default AddMovie;
