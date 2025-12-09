import React, { useEffect, useMemo, useState } from "react";
import MovieCard from "../components/MovieCard";
import { getMovies } from "../services/api";

const fallbackMovies = [
  {
    title: "Kuzu: Reunited",
    trailer: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    genre: "Drama",
    runtime: 118,
    status: "approved",
    description: "A Bhutanese singer comes home to host a community concert.",
    updatedAt: "Synced 3h ago",
  },
  {
    title: "Haa Valley Dhoen",
    trailer: "https://www.youtube.com/",
    genre: "Documentary",
    runtime: 62,
    status: "review",
    description: "Travel filmmakers follow yak herders through winter passes.",
    updatedAt: "Synced yesterday",
  },
];

const MoviesList = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const { data } = await getMovies();
      setMovies(data || []);
      setStatus("");
    } catch (err) {
      console.warn("getMovies failed, showing fallback", err);
      setMovies(fallbackMovies);
      setStatus("Backend unreachable. Showing demo data instead.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  const filteredMovies = useMemo(() => {
    if (!query.trim()) return movies;
    const lower = query.toLowerCase();
    return movies.filter((movie) => movie.title?.toLowerCase().includes(lower));
  }, [movies, query]);

  return (
    <section className="page">
      <div className="section-header">
        <div>
          <p className="eyebrow">Catalog</p>
          <h2>Movies list</h2>
        </div>
        <div className="section-controls">
          <input
            className="field"
            placeholder="Search by title"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button className="ghost-btn" type="button" onClick={fetchMovies} disabled={loading}>
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </div>

      {status ? <p className="inline-status">{status}</p> : null}

      {loading ? (
        <p>Loading movies…</p>
      ) : (
        <div className="movie-grid">
          {filteredMovies.map((movie, index) => (
            <MovieCard key={`${movie.title}-${index}`} movie={movie} />
          ))}
          {!filteredMovies.length && <p>No movies matched your search.</p>}
        </div>
      )}
    </section>
  );
};

export default MoviesList;
