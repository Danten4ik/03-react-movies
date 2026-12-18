import { useRef, useState } from "react";
import { Toaster, toast } from "sonner";
import { ErrorMessage } from "@/components/ErrorMessage/ErrorMessage";
import { Loader } from "@/components/Loader/Loader";
import { MovieGrid } from "@/components/MovieGrid/MovieGrid";
import { MovieModal } from "@/components/MovieModal/MovieModal";
import { SearchBar } from "@/components/SearchBar/SearchBar";
import { fetchMovies } from "@/services/movieService";
import type { Movie } from "@/types/movie";
import styles from "./App.module.css";

export function App() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isError, setIsError] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const latestRequest = useRef(0);

  async function searchMovies(query: string) {
    const requestId = ++latestRequest.current;
    setMovies([]);
    setIsError(false);
    setIsLoading(true);

    try {
      const results = await fetchMovies(query);
      if (requestId !== latestRequest.current) return;

      if (results.length === 0) {
        toast.error("No movies found for your request.");
      }
      setMovies(results);
    } catch {
      if (requestId === latestRequest.current) {
        setIsError(true);
      }
    } finally {
      if (requestId === latestRequest.current) {
        setIsLoading(false);
      }
    }
  }

  function selectMovie(movie: Movie) {
    setSelectedMovie(movie);
  }

  function closeModal() {
    setSelectedMovie(null);
  }

  return (
    <div className={styles.app}>
      <SearchBar onSubmit={searchMovies} />
      <main className={styles.container}>
        {isLoading && <Loader />}
        {isError && <ErrorMessage />}
        {movies.length > 0 && (
          <MovieGrid movies={movies} onSelect={selectMovie} />
        )}
      </main>
      {selectedMovie !== null && (
        <MovieModal movie={selectedMovie} onClose={closeModal} />
      )}
      <Toaster />
    </div>
  );
}
