import React from "react";

const MovieCard = ({ movie }) => {
  return (
    <article className="movie-card">
      <header>
        <h3>{movie.title}</h3>
        <span className={`pill ${movie.status || "draft"}`}>{movie.status || "draft"}</span>
      </header>
      <p className="movie-card__meta">
        {movie.genre ? `${movie.genre} • ` : ""}
        {movie.runtime ? `${movie.runtime} min` : "Fan upload"}
      </p>
      {movie.description ? <p className="movie-card__description">{movie.description}</p> : null}
      <footer>
        <a href={movie.trailer} target="_blank" rel="noreferrer">Watch trailer</a>
        <span>{movie.updatedAt || "Pending sync"}</span>
      </footer>
    </article>
  );
};

export default MovieCard;
