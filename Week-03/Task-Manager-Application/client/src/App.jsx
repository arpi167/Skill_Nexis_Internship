import { useCallback, useEffect, useMemo, useState } from "react";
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
    <div className="manager-shell">
      <header className="manager-header">
        <Link className="manager-brand" to="/">
          <span className="brand-icon" aria-hidden="true">M</span>
          momentum
        </Link>
        <nav className="manager-nav" aria-label="Main navigation">
          {user ? (
            <>
              <Link to="/tasks">Workspace</Link>
              <span className="manager-user">Hi, {user.name}</span>
              <button onClick={logout} type="button">Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login">Sign in</Link>
              <Link className="manager-nav-cta" to="/register">Create account</Link>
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

  async function submit(event) {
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
    <main className="manager-auth">
      <div className="auth-message">
        <p className="manager-kicker">PLAN WITH PURPOSE</p>
        <h1>Turn your to-dos into <span>done.</span></h1>
        <p>Keep priorities clear, deadlines visible, and the next step within reach.</p>
      </div>
      <section className="manager-auth-card">
        <p className="manager-kicker">{isRegister ? "START YOUR WORKSPACE" : "WELCOME BACK"}</p>
        <h2>{isRegister ? "Create an account" : "Sign in"}</h2>
        <form className="manager-auth-form" onSubmit={submit}>
          {isRegister && (
            <label>
              Name
              <input
                autoComplete="name"
                maxLength={80}
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            </label>
          )}
          <label>
            Email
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
          {error && <p className="manager-error" role="alert">{error}</p>}
          <button className="manager-primary" disabled={busy} type="submit">
            {busy ? "Please wait…" : isRegister ? "Create workspace" : "Sign in"}
          </button>
        </form>
        <p className="manager-auth-switch">
          {isRegister ? "Already have an account?" : "New to Momentum?"}{" "}
          <Link to={isRegister ? "/login" : "/register"}>
            {isRegister ? "Sign in" : "Create account"}
          </Link>
        </p>
      </section>
    </main>
  );
}

function ManagerTask({ task, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description);
  const [busy, setBusy] = useState(false);

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    try {
      if (await onUpdate(task._id, { title, description })) {
        setEditing(false);
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="manager-task">
      <div className={`priority-mark priority-${task.priority}`} aria-hidden="true" />
      {editing ? (
        <form className="manager-edit-form" onSubmit={save}>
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
          <div className="manager-task-actions">
            <button className="manager-text-button" disabled={busy} type="submit">Save</button>
            <button className="manager-text-button subdued" onClick={() => setEditing(false)} type="button">
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="manager-task-copy">
            <h3>{task.title}</h3>
            {task.description && <p>{task.description}</p>}
            <div className="manager-task-meta">
              <span className={`priority-label priority-${task.priority}`}>{task.priority} priority</span>
              {task.dueDate && (
                <span>Due {new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date(task.dueDate))}</span>
              )}
            </div>
          </div>
          <div className="manager-task-controls">
            <label className="visually-hidden" htmlFor={`status-${task._id}`}>Status for {task.title}</label>
            <select
              id={`status-${task._id}`}
              onChange={(event) => onUpdate(task._id, { status: event.target.value })}
              value={task.status}
            >
              <option value="todo">To do</option>
              <option value="in-progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
            <button className="manager-text-button" onClick={() => setEditing(true)} type="button">Edit</button>
            <button className="manager-text-button remove-task" onClick={() => onDelete(task._id)} type="button">
              Delete
            </button>
          </div>
        </>
      )}
    </article>
  );
}

function TaskManagerPage() {
  const { request } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState("all");
  const [priority, setPriority] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [newPriority, setNewPriority] = useState("medium");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (status !== "all") params.set("status", status);
    if (priority !== "all") params.set("priority", priority);
    if (search.trim()) params.set("search", search.trim());
    const queryString = params.toString();
    return queryString ? `?${queryString}` : "";
  }, [priority, search, status]);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setTasks(await request(`/api/tasks${query}`));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, [query, request]);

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
        body: {
          title,
          description,
          priority: newPriority,
          dueDate: dueDate || null,
        },
      });
      setTitle("");
      setDescription("");
      setDueDate("");
      setNewPriority("medium");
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

  const completedCount = tasks.filter((task) => task.status === "completed").length;

  return (
    <main className="manager-dashboard">
      <section className="manager-intro">
        <div>
          <p className="manager-kicker">YOUR WORKSPACE</p>
          <h1>Make today <span>count.</span></h1>
          <p>Plan the work. Find your focus. Keep moving forward.</p>
        </div>
        <div className="manager-summary">
          <span>VISIBLE TASKS</span>
          <strong>{tasks.length}</strong>
          <small>{completedCount} completed</small>
        </div>
      </section>

      <form className="manager-create-card" onSubmit={createTask}>
        <div className="create-heading">
          <span className="create-plus" aria-hidden="true">＋</span>
          <div>
            <h2>Add a task</h2>
            <p>Give your next step a name.</p>
          </div>
        </div>
        <div className="manager-create-fields">
          <input
            aria-label="Task title"
            maxLength={120}
            minLength={1}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Prepare the project demo"
            required
            value={title}
          />
          <textarea
            aria-label="Task description"
            maxLength={1000}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Add a few details (optional)"
            value={description}
          />
          <div className="manager-create-options">
            <label>
              Priority
              <select onChange={(event) => setNewPriority(event.target.value)} value={newPriority}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </label>
            <label>
              Due date
              <input onChange={(event) => setDueDate(event.target.value)} type="date" value={dueDate} />
            </label>
            <button className="manager-primary" disabled={busy} type="submit">
              {busy ? "Adding…" : "Add to my list"}
            </button>
          </div>
        </div>
      </form>

      <section className="manager-list" aria-labelledby="manager-list-title">
        <div className="manager-list-heading">
          <div>
            <p className="manager-kicker">THE PLAN</p>
            <h2 id="manager-list-title">Task board</h2>
          </div>
          <form
            className="manager-search"
            onSubmit={(event) => {
              event.preventDefault();
              setSearch(searchInput);
            }}
          >
            <input
              aria-label="Search tasks"
              maxLength={80}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search tasks…"
              value={searchInput}
            />
            <button type="submit">Search</button>
          </form>
        </div>
        <div className="manager-filters">
          <label>
            Status
            <select onChange={(event) => setStatus(event.target.value)} value={status}>
              <option value="all">All statuses</option>
              <option value="todo">To do</option>
              <option value="in-progress">In progress</option>
              <option value="completed">Completed</option>
            </select>
          </label>
          <label>
            Priority
            <select onChange={(event) => setPriority(event.target.value)} value={priority}>
              <option value="all">All priorities</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>
          {(search || status !== "all" || priority !== "all") && (
            <button
              className="clear-filters"
              onClick={() => {
                setStatus("all");
                setPriority("all");
                setSearch("");
                setSearchInput("");
              }}
              type="button"
            >
              Clear filters
            </button>
          )}
        </div>
        {error && <p className="manager-error" role="alert">{error}</p>}
        {loading ? (
          <p className="manager-empty">Loading tasks…</p>
        ) : tasks.length ? (
          <div className="manager-task-list">
            {tasks.map((task) => (
              <ManagerTask
                key={task._id}
                onDelete={deleteTask}
                onUpdate={updateTask}
                task={task}
              />
            ))}
          </div>
        ) : (
          <div className="manager-empty">
            <span aria-hidden="true">✳</span>
            <h3>No matching tasks</h3>
            <p>Add a task or try clearing your filters.</p>
          </div>
        )}
      </section>
      <footer className="manager-footer">One step at a time <span aria-hidden="true">✦</span></footer>
    </main>
  );
}

function HomeRedirect() {
  const { user, ready } = useAuth();
  if (!ready) return <p className="manager-empty">Checking your session…</p>;
  return <Navigate to={user ? "/tasks" : "/login"} replace />;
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
              <TaskManagerPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppFrame>
  );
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
