import { useState, useEffect } from "react";
import api from "../Services/api";
import "./Movielist.css";
import LogoutButton from "../components/LogoutButton";
import "../App.css";
export default function Movielist() {
  const [title, setTitle] = useState("");
  const [genre, setGenre] = useState("");
  const [rating, setRating] = useState("");
  const [status, setStatus] = useState("Watching");
  const [movies, setMovies] = useState([]);
  const [editId, setEditId] = useState(null);
  const [poster, setPoster] = useState(null);
  const [search, setSearch] = useState("");
  const [showChat, setShowChat] = useState(false);
const [messages, setMessages] = useState([
  { sender: "bot", text: "Hi! I'm your Movie Assistant 🤖" }
]);
const [input, setInput] = useState("");
const [darkMode, setDarkMode] = useState(false);
  useEffect(() => {
    fetchMovies();
  }, []);
  const fetchMovies = async (search = "") => {
  const res = await api.get(`/api/movies?search=${search}`);
  setMovies(res.data);
};
  const saveMovie = async () => {
  if (!title || !genre || !rating) {
    alert("Fill all fields");
    return;
  }

  const formData = new FormData();
  formData.append("title", title);
  formData.append("genre", genre);
  formData.append("rating", Number(rating));
  formData.append("status", status);

  if (poster) {
    formData.append("poster", poster);
  }

  try {
    if (editId) {
      await api.put(`/api/movies/${editId}`, formData);
      setEditId(null);
    } else {
      await api.post("/api/movies", formData);
    }

    fetchMovies();
    setEditId(null);
    setTitle("");
    setGenre("");
    setRating("");
    setPoster(null);
    setStatus("Watching");
  } catch (err) {
    console.log(err);
    alert("Movie not added");
  }
};
  const editMovie = (movie) => {
    setEditId(movie.id);
    setTitle(movie.title);
    setGenre(movie.genre);
    setRating(movie.rating);
    setStatus(movie.status || "Watching");
  };
  const deleteMovie = async (id) => {
    if (!window.confirm("Delete this movie?")) return;
    await api.delete(`/api/movies/${id}`);
    fetchMovies();
  };
  const toggleFavorite = async (movie) => {
    await api.put(`/api/movies/favorite/${movie.id}`, {
      currentValue: movie.isFavorite,
    });
    fetchMovies();
  };
  const stars = (n) => "⭐".repeat(n);
  const filteredMovies = movies.filter((m) =>
    m.title.toLowerCase().includes(search.toLowerCase())
  );
  const averageRating =
    movies.reduce((sum, m) => sum + Number(m.rating), 0)

    const handleSend = () => {
  if (!input.trim()) return;

  const userMessage = input.toLowerCase();
  const newMessages = [...messages, { sender: "user", text: input }];

  let reply = "Hmm 🤔 Try asking about total, average, watched, or recommendations!";

  if (userMessage.includes("hi") || userMessage.includes("hello")) {
    reply = "Hey bro 😎 Ask me anything about your movies!";
  }

  else if (userMessage.includes("total")) {
    reply = `You have ${movies.length} movies in your list.`;
  }

  else if (userMessage.includes("average")) {
    const avg =
      movies.reduce((sum, m) => sum + m.rating, 0) / movies.length || 0;
    reply = `Your average rating is ${avg.toFixed(1)} ⭐`;
  }

  else if (userMessage.includes("watched")) {
    const count = movies.filter(m => m.status === "Watched").length;
    reply = `You have watched ${count} movies.`;
  }

  else if (userMessage.includes("watching")) {
    const count = movies.filter(m => m.status === "Watching").length;
    reply = `You are currently watching ${count} movies.`;
  }

  else if (
    userMessage.includes("recommend") ||
    userMessage.includes("suggest") ||
    userMessage.includes("what movie") ||
    userMessage.includes("feeling") ||
    userMessage.includes("low")
  ) {
    if (movies.length === 0) {
      reply = "Add some movies first 😅";
    } else {
      const topMovie = movies.reduce((a, b) =>
        a.rating > b.rating ? a : b
      );
      reply = `You should watch "${topMovie.title}" ⭐ (${topMovie.rating}) 🔥`;
    }
  }

  setMessages([...newMessages, { sender: "bot", text: reply }]);
  setInput("");
};
  return (
    <div className={`page-center ${darkMode ? "dark" : "light"}`}>
      <div className="movies-container">
        <div className="top-bar">
         <button
  onClick={() => setDarkMode(!darkMode)}
  style={{
    marginRight: "10px",
    padding: "6px 10px",
    cursor: "pointer",
  }}
>
  {darkMode ? "🌙 Dark" : "☀️ Light"}
</button> <LogoutButton />
        </div>

        <h2>🎬 Movie Tracker Dashboard</h2>

        {/* 🔍 SEARCH */}
        <input
          type="text"
          placeholder="🔍 Search movie..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ marginBottom: "20px", padding: "8px", width: "60%" }}
        />

        <div className="stats">
  <h3>Total Movies: {movies.length}</h3>
  <h3>
  Average Rating:
  {movies.length > 0
    ? (movies.reduce((a, b) => a + b.rating, 0) / movies.length).toFixed(1)
    : "0"}
</h3>
</div>
        {/* ➕ ADD MOVIE */}
        <div className="add-movie">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Movie name"
          />
          <input
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            placeholder="Genre"
          />
          <input
  type="number"
  value={rating}
  onChange={(e) => setRating(Number(e.target.value))}
  placeholder="Rating"
/>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option>Watching</option>
            <option>Watched</option>
            <option>Plan to Watch</option>
          </select>
          <input
            type="file"
            onChange={(e) => setPoster(e.target.files[0])}
          />
          <button onClick={saveMovie}>
            {editId ? "Update" : "Add"}
          </button>
        </div>
        {/* 🎬 MOVIE GRID */}
        <div className="movie-grid">
          {filteredMovies.map((m) => (
            <div className="movie-card" key={m.id}>
              {m.poster && (
                <img
                  src={`http://localhost:4000/uploads/${m.poster}`}
                  alt="poster"
                  className="poster-img"
                />
              )}
              <h3>{m.title}</h3>
              <p>{m.genre}</p>
              <p>Status: {m.status}</p>
              <div className="stars">{stars(m.rating)}</div>
              <div className="card-actions">
                <button onClick={() => toggleFavorite(m)}>
                  {m.isFavorite ? "❤️" : "🤍"}
                </button>

                <button className="edit" onClick={() => editMovie(m)}>
                  ✏️
                </button>

                <button className="delete" onClick={() => deleteMovie(m.id)}>
                  ❌
                </button>
              </div>
            </div>
          ))}
        </div>
        {/* 🤖 Chat Button */}
<div
  style={{
    position: "fixed",
    bottom: "20px",
    right: "20px",
    background: "#222",
    color: "white",
    padding: "12px",
    borderRadius: "50%",
    cursor: "pointer",
    zIndex: 9999
  }}
  onClick={() => setShowChat(!showChat)}
>
  🤖
</div>

{/* Chat Box */}
{showChat && (
  <div
    style={{
      position: "fixed",
      bottom: "80px",
      right: "20px",
      width: "300px",
      height: "400px",
      background: "white",
      border: "1px solid #ccc",
      borderRadius: "10px",
      display: "flex",
      flexDirection: "column",
      padding: "10px",
    }}
  >
    <div style={{ flex: 1, overflowY: "auto" }}>
      {messages.map((msg, index) => (
        <div
          key={index}
          style={{
            textAlign: msg.sender === "user" ? "right" : "left",
            marginBottom: "8px",
          }}
        >
          <span
            style={{
              background:
                msg.sender === "user" ? "#007bff" : "#eee",
              color: msg.sender === "user" ? "white" : "black",
              padding: "6px 10px",
              borderRadius: "10px",
              display: "inline-block",
            }}
          >
            {msg.text}
          </span>
        </div>
      ))}
    </div>

    <div style={{ display: "flex", gap: "5px" }}>
      <input
        style={{ flex: 1 }}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Ask something..."
      />
      <button onClick={handleSend}>Send</button>
    </div>
  </div>
)}
      </div>
    </div>
  );
}