
import { useState, useCallback } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [notes, setNotes] = useState([]);
  const [loggedIn, setLoggedIn] = useState(false);
  const [notification, setNotification] = useState("");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const showNotification = (message) => {
    setNotification(message);

    setTimeout(() => {
      setNotification("");
    }, 3000);
  };
  const getToken = () => localStorage.getItem("token");

  const fetchNotes = useCallback(async () => {
    try {
      const response = await axios.get(
        "http://localhost:5001/api/notes",
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );

      setNotes(response.data.notes);
    } catch {
      alert("Could not fetch notes");
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const endpoint = isLogin ? "login" : "register";

      const response = await axios.post(
        `http://localhost:5001/api/auth/${endpoint}`,
        { email, password }
      );

      if (isLogin) {
        localStorage.setItem("token", response.data.token);
        setLoggedIn(true);
        await fetchNotes();
      } else {
        alert(response.data.message);
        setIsLogin(true);
      }
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  const saveNote = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      showNotification("Please enter a note title!");
      return;
    }

    if (!content.trim()) {
      showNotification("Please enter note content!");
      return;
    }

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
      };

      if (editingId !== null) {
        await axios.put(
          `http://localhost:5001/api/notes/${editingId}`,
          { title, content },
          config
        );

        showNotification("Note updated successfully!");
      } else {
        await axios.post(
          "http://localhost:5001/api/notes",
          { title, content },
          config
        );

        showNotification("Note created successfully!");
      }

      setTitle("");
      setContent("");
      setEditingId(null);
      await fetchNotes();
    } catch (error) {
      alert(error.response?.data?.message || "Could not save note");
    }
  };

  const editNote = (note) => {
    setEditingId(note.note_id);
    setTitle(note.title);
    setContent(note.content);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteNote = async (id) => {
    if (!window.confirm("Are you sure you want to delete this note?")) {
      return;
    }

    try {
      await axios.delete(
        `http://localhost:5001/api/notes/${id}`,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        }
      );

      await fetchNotes();
      showNotification("Note deleted successfully!");
    } catch (error) {
      alert(error.response?.data?.message || "Could not delete note");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setLoggedIn(false);
    setNotes([]);
    setTitle("");
    setContent("");
    setEditingId(null);
    setEmail("");
    setPassword("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setTitle("");
    setContent("");
  };



  const filteredNotes = notes.filter((note) =>
    `${note.title} ${note.content}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  if (!loggedIn) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="brand-icon">N</div>
          <h1>Notespace</h1>
          <p className="auth-subtitle">
            Your thoughts, organized in one place.
          </p>

          <h2>{isLogin ? "Welcome back" : "Create your account"}</h2>
          <p className="auth-description">
            {isLogin
              ? "Sign in to continue to your notes."
              : "Get started with your personal notes space."}
          </p>

          <form onSubmit={handleSubmit} className="auth-form">
            <label>Email address</label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button className="primary-button" type="submit">
              {isLogin ? "Sign In" : "Create Account"}
            </button>
          </form>

          <p className="auth-switch">
            {isLogin ? "Don't have an account?" : "Already have an account?"}
            <button onClick={() => setIsLogin(!isLogin)}>
              {isLogin ? "Sign up" : "Sign in"}
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      {notification && (
        <div className="toast">
          <span>✓</span> {notification}
        </div>
      )}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">N</div>
          <span>Notespace</span>
        </div>

        <p className="sidebar-label">WORKSPACE</p>
        <div className="sidebar-link active">
          <span>▤</span> All Notes
        </div>

        <div className="sidebar-bottom">
          <div className="user-avatar">
            {email.charAt(0).toUpperCase()}
          </div>
          <div className="user-info">
            <strong>{email}</strong>
            <span>Personal workspace</span>
          </div>
          <button className="logout-button" onClick={logout}>
            ↪
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <p className="welcome-text">YOUR PERSONAL WORKSPACE</p>
            <h1>My Notes</h1>
          </div>

          <button className="logout-mobile" onClick={logout}>
            Logout
          </button>
        </header>

        <section className="dashboard-stats">
          <div className="stat-card">
            <span className="stat-icon">▤</span>
            <div>
              <p>Total Notes</p>
              <h2>{notes.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <span className="stat-icon">✎</span>
            <div>
              <p>Workspace</p>
              <h2>Personal</h2>
            </div>
          </div>
        </section>

        <section className="editor-card">
          <div className="section-heading">
            <div>
              <h2>{editingId !== null ? "Edit Note" : "Create a Note"}</h2>
              <p>Capture your thoughts and ideas.</p>
            </div>
          </div>

          <form onSubmit={saveNote} className="note-form" noValidate>
            <input
              className="title-input"
              type="text"
              placeholder="Give your note a title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <textarea
              placeholder="Start writing your thoughts here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows="4"
              required
            />

            <div className="form-actions">
              {editingId !== null && (
                <button
                  type="button"
                  className="secondary-button"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              )}

              <button className="primary-button" type="submit">
                {editingId !== null ? "Save Changes" : "+ Add Note"}
              </button>
            </div>
          </form>
        </section>

        <section className="notes-section">
          <div className="notes-heading">
            <div>
              <h2>Your Notes</h2>
              <p>{notes.length} notes in your workspace</p>
            </div>

            <input
              className="search-input"
              type="search"
              placeholder="Search notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {filteredNotes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">▤</div>
              <h3>{search ? "No matching notes" : "No notes yet"}</h3>
              <p>
                {search
                  ? "Try searching with another keyword."
                  : "Create your first note to get started."}
              </p>
            </div>
          ) : (
            <div className="notes-grid">
              {filteredNotes.map((note) => (
                <article className="note-card" key={note.note_id}>

                 <div className="note-card-top">
                  <span className="note-dot"></span>
                  <span className="note-label">PERSONAL NOTE</span>
                </div>

                <h3>{note.title}</h3>

                <p className="note-content">{note.content}</p>

                <div className="note-dates">
                  <span>
                    Created: {new Date(note.created_at).toLocaleDateString()}
                  </span>

                  <span>
                    Updated: {new Date(note.updated_at).toLocaleDateString()}
                  </span>
                </div>
                  <div className="note-actions">
                    <button onClick={() => editNote(note)}>
                      Edit
                    </button>
                    <button
                      className="delete-action"
                      onClick={() => deleteNote(note.note_id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
