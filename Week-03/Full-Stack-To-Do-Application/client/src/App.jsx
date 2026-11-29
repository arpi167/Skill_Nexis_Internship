import { useCallback, useEffect, useState } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./auth/AuthContext.jsx";
import ProtectedRoute from "./auth/ProtectedRoute.jsx";

function AppFrame({ children }) {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link className="brand" to="/">
          <span className="brand-mark" aria-hidden="true">d</span>
          daymark<span className="brand-period">.</span>
        </Link>
        <nav className="top-nav" aria-label="Main navigation">
          {user ? (
            <>
              <Link to="/tasks">My tasks</Link>
              <span className="user-greeting">Hi, {user.name}</span>
              <button className="nav-logout" onClick={logout}>Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login">Sign in</Link>
              <Link className="nav-cta" to="/register">Get started</Link>
            </>
          )}
        </nav>
      </header>
      {children}
    </div>
  );
}

function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const { user, login, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) {
    return <Navigate to="/tasks" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const credentials = { email, password };
      if (isRegister) {
        credentials.name = name;
        await register(credentials);
      } else {
        await login(credentials);
      }
      navigate(location.state?.from || "/tasks", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-layout">
      <section className="auth-intro">
        <p className="eyebrow">YOUR DAY, WITH A LITTLE MORE CLARITY</p>
        <h1>Make room for what matters.</h1>
        <p>One calm place to capture your next steps and celebrate the little wins.</p>
        <div className="intro-note">
          <span className="note-icon" aria-hidden="true">✦</span>
          <span>Small steps add up to big things.</span>
        </div>
      </section>
      <section className="auth-card" aria-labelledby="auth-title">
        <p className="eyebrow">{isRegister ? "START FRESH" : "WELCOME BACK"}</p>
        <h2 id="auth-title">{isRegister ? "Create your account" : "Sign in to Daymark"}</h2>
        <p className="muted">
          {isRegister ? "A clear head starts with a simple list." : "Your next step is waiting."}
        </p>
        <form className="auth-form" onSubmit={handleSubmit}>
          {isRegister && (
            <label>
              Your name
              <input
                autoComplete="name"
                maxLength={80}
                minLength={1}
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            </label>
          )}
          <label>
            Email address
            <input
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label>
            Password
            <input
              autoComplete={isRegister ? "new-password" : "current-password"}
              minLength={8}
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button" disabled={busy} type="submit">
            {busy ? "Please wait…" : isRegister ? "Create account" : "Sign in"}
          </button>
        </form>
        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "New to Daymark?"}{" "}
          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </section>
    </main>
  );
}

function TaskCard({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [busy, setBusy] = useState(false);

  async function saveEdit(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const saved = await onUpdate(task._id, { title, description });
      if (saved) {
        setEditing(false);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className={`task-card${task.completed ? " task-done" : ""}`}>
      <button
        aria-label={task.completed ? `Mark ${task.title} as active` : `Complete ${task.title}`}
        className={`task-check${task.completed ? " checked" : ""}`}
        onClick={() => onUpdate(task._id, { completed: !task.completed })}
        type="button"
      >
        {task.completed ? "✓" : ""}
      </button>
      {editing ? (
        <form className="edit-task-form" onSubmit={saveEdit}>
          <input
            aria-label="Task title"
            maxLength={120}
            minLength={1}
            onChange={(event) => setTitle(event.target.value)}
            required
            value={title}
          />
          <textarea
            aria-label="Task description"
            maxLength={1000}
            onChange={(event) => setDescription(event.target.value)}
            value={description}
          />
          <div className="task-actions">
            <button className="text-button" disabled={busy} type="submit">Save</button>
            <button className="text-button muted-button" onClick={() => setEditing(false)} type="button">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="task-copy">
            <h3>{task.title}</h3>
            {task.description && <p>{task.description}</p>}
            <span className="task-date">
              Added {new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(task.createdAt))}
            </span>
          </div>
          <div className="task-actions">
            <button className="text-button" onClick={() => setEditing(true)} type="button">Edit</button>
            <button className="text-button delete-button" onClick={() => onDelete(task._id)} type="button">
              Delete
            </button>
          </div>
        </>
      )}
    </article>
  );
}

function TasksPage() {
  const { request } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState("all");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = filter === "all" ? "" : `?completed=${filter === "completed"}`;
      const result = await request(`/api/tasks${query}`);
      setTasks(result);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [filter, request]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function createTask(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await request("/api/tasks", {
        method: "POST",
        body: { title, description },
      });
      setTitle("");
      setDescription("");
      await loadTasks();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function updateTask(id, fields) {
    setError("");
    try {
      await request(`/api/tasks/${id}`, { method: "PATCH", body: fields });
      await loadTasks();
      return true;
    } catch (requestError) {
      setError(requestError.message);
      return false;
    }
  }

  async function deleteTask(id) {
    setError("");
    try {
      await request(`/api/tasks/${id}`, { method: "DELETE" });
      await loadTasks();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <main className="tasks-page">
      <section className="welcome-row">
        <div>
          <p className="eyebrow">A FRESH PAGE</p>
          <h1>Your tasks, <span>your pace.</span></h1>
          <p className="muted">A little progress is still progress.</p>
        </div>
        <div className="task-count">
          <strong>{tasks.length}</strong>
          <span>
            {filter === "all" ? "tasks" : filter === "active" ? "open tasks" : "done tasks"}
          </span>
        </div>
      </section>

      <form className="new-task-form" onSubmit={createTask}>
        <div className="form-leading" aria-hidden="true">＋</div>
        <div className="new-task-fields">
          <input
            aria-label="Task title"
            maxLength={120}
            minLength={1}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What would you like to get done?"
            required
            value={title}
          />
          <input
            aria-label="Task description"
            maxLength={1000}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add a note (optional)"
            value={description}
          />
        </div>
        <button className="primary-button add-button" disabled={busy} type="submit">
          {busy ? "Adding…" : "Add task"}
        </button>
      </form>

      <section className="task-list-section" aria-labelledby="list-title">
        <div className="list-heading">
          <div>
            <p className="eyebrow">YOUR LIST</p>
            <h2 id="list-title">A good place to start</h2>
          </div>
          <div className="filter-tabs" aria-label="Filter tasks" role="group">
            {[
              ["all", "All"],
              ["active", "Open"],
              ["completed", "Done"],
            ].map(([value, label]) => (
              <button
                aria-pressed={filter === value}
                className={filter === value ? "filter-active" : ""}
                key={value}
                onClick={() => setFilter(value)}
                type="button"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="form-error" role="alert">{error}</p>}
        {loading ? (
          <p className="empty-state">Loading your list…</p>
        ) : tasks.length ? (
          <div className="task-list">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                onDelete={deleteTask}
                onUpdate={updateTask}
                task={task}
              />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon" aria-hidden="true">✳</span>
            <h3>{filter === "completed" ? "Nothing checked off yet" : "Your list is clear"}</h3>
            <p>{filter === "active" ? "Enjoy the breathing room, or add a new task above." : "Add one small thing you would like to do today."}</p>
          </div>
        )}
      </section>
      <footer className="app-footer">Made for thoughtful progress <span aria-hidden="true">✦</span></footer>
    </main>
  );
}

function AppRoutes() {
  return (
    <AppFrame>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/register" element={<AuthPage mode="register" />} />
        <Route
          path="/tasks"
          element={
            <ProtectedRoute>
              <TasksPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppFrame>
  );
}

function HomeRedirect() {
  const { user, ready } = useAuth();
  if (!ready) {
    return <p className="page-message">Checking your session…</p>;
  }
  return <Navigate to={user ? "/tasks" : "/login"} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
