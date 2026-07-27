import { useState, useEffect } from "react";
import axios from "axios";
import { Toaster, toast } from "react-hot-toast";

function App() {
  const [search, setSearch] = useState("");
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [loading, setLoading] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);
  useEffect(() => {
    if (debouncedSearch.trim() !== "") {
      handleSearch();
    }
  }, [debouncedSearch]);

  async function handleSearch() {
    const movieName = debouncedSearch.trim() || search.trim();

    if (!movieName) {
      toast.error("Please enter a movie name.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.get(
        `https://www.omdbapi.com/?apikey=2faa6803&s=${encodeURIComponent(
          movieName,
        )}`,
      );

      const data = response.data;

      if (data.Response === "True") {
        setMovies(data.Search);
        toast.success("Movies loaded successfully!");
      } else {
        setMovies([]);
        toast.error(data.Error);
      }
    } catch (error) {
      console.log(error);
      toast.error("Unable to load movie details.");
    } finally {
      setLoading(false);
    }
  }
  async function handleViewDetails(imdbID) {
    try {
      const response = await axios.get(
        `https://www.omdbapi.com/?apikey=2faa6803&i=${imdbID}`,
      );

      setSelectedMovie(response.data);
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 text-white px-5 py-10">
      <Toaster position="top-right" />

      {/* Heading */}

      <h1 className="text-center text-6xl font-bold text-red-500 mb-10">
        MovieMania
      </h1>

      {/* Search */}

      <div className="flex flex-col md:flex-row gap-4 max-w-4xl mx-auto">
        <input
          type="text"
          placeholder="Search movies..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleSearch();
            }
          }}
          className="flex-1 p-4 rounded-xl border-2 border-red-500 bg-black text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500 text-lg"
        />

        <button
          onClick={handleSearch}
          disabled={loading}
          className="bg-red-600 hover:bg-red-700 disabled:bg-gray-500 hover:scale-105 transition-all duration-300 px-8 py-4 rounded-xl font-semibold"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {/* Loading */}

      {loading && <p className="text-center text-xl mt-10">Loading...</p>}

      {/* Default Message */}

      {!loading && movies.length === 0 && (
        <h2 className="text-center text-4xl mt-16 text-gray-300">
          Search a movie...
        </h2>
      )}

      {/* Movies */}

      {!loading && movies.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mt-12 max-w-7xl mx-auto">
          {movies.map((movie) => (
            <div
              key={movie.imdbID}
              className="bg-white text-black rounded-2xl overflow-hidden shadow-xl hover:scale-105 hover:-translate-y-2 transition-all duration-300"
            >
              <img
                src={
                  movie.Poster !== "N/A"
                    ? movie.Poster
                    : "https://via.placeholder.com/300x450?text=No+Image"
                }
                alt={movie.Title}
                className="w-full h-80 object-cover"
              />

              <div className="p-4">
                <h2 className="font-bold text-xl">{movie.Title}</h2>

                <p className="text-gray-600 mt-2">{movie.Year}</p>

                <p className="text-gray-600 capitalize">{movie.Type}</p>

                <button
                  onClick={() => handleViewDetails(movie.imdbID)}
                  className="mt-5 w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg transition"
                >
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Popup */}

      {selectedMovie && (
        <div className="fixed inset-0 bg-black/80 flex justify-center items-center p-5">
          <div className="bg-white text-black rounded-2xl max-w-5xl w-full p-6 relative flex flex-col md:flex-row gap-8">
            <button
              onClick={() => setSelectedMovie(null)}
              className="absolute top-3 right-5 text-3xl font-bold"
            >
              ×
            </button>

            <img
              src={selectedMovie.Poster}
              alt={selectedMovie.Title}
              className="w-full md:w-72 rounded-xl"
            />

            <div>
              <h1 className="text-4xl font-bold mb-4">{selectedMovie.Title}</h1>

              <p className="mb-5">{selectedMovie.Plot}</p>

              <p>
                <b>Genre:</b> {selectedMovie.Genre}
              </p>

              <p>
                <b>Director:</b> {selectedMovie.Director}
              </p>

              <p>
                <b>Actors:</b> {selectedMovie.Actors}
              </p>

              <p>
                <b>Year:</b> {selectedMovie.Year}
              </p>

              <p>
                <b>Runtime:</b> {selectedMovie.Runtime}
              </p>

              <p>
                <b>Language:</b> {selectedMovie.Language}
              </p>

              <p>
                <b>IMDb Rating:</b> {selectedMovie.imdbRating}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
