import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { BrowserRouter, NavLink, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, FolderKanban, CheckSquare, Columns3, CalendarDays, Users,
  ChartNoAxesCombined, Settings, LogOut, Bell, Search, Plus, ChevronRight,
  Clock3, CircleCheck, AlertCircle, Menu, X, MoreHorizontal, ArrowUpRight
} from "lucide-react";
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors, useDroppable, useDraggable
} from "@dnd-kit/core";
import { BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { api } from "./api";
import "./App.css";

const AuthContext = createContext(null);
function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("taskflow_user") || "null"));
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!localStorage.getItem("taskflow_token")) { setLoading(false); return; }
    api("/auth/me").then((data) => setUser(data.user)).catch(() => {
      localStorage.removeItem("taskflow_token"); localStorage.removeItem("taskflow_user"); setUser(null);
    }).finally(() => setLoading(false));
  }, []);
  const login = (data) => {
    localStorage.setItem("taskflow_token", data.token); localStorage.setItem("taskflow_user", JSON.stringify(data.user)); setUser(data.user);
  };
  const logout = () => {
    localStorage.removeItem("taskflow_token"); localStorage.removeItem("taskflow_user"); setUser(null);
  };
  return <AuthContext.Provider value={{ user, login, logout, loading }}>{children}</AuthContext.Provider>;
}
const useAuth = () => useContext(AuthContext);

function Protected({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading TaskFlow...</div>;
  return user ? children : <Navigate to="/login" replace />;
}

function AuthPage({ mode }) {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const data = await api(`/auth/${mode}`, { method: "POST", body: JSON.stringify(form) });
      login(data); navigate("/");
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  return (
    <div className="auth-shell">
      <div className="auth-brand"><div className="brand-mark">T</div><span>TaskFlow</span></div>
      <div className="auth-card">
        <div className="auth-heading"><p>{mode === "login" ? "Welcome back" : "Create your workspace"}</p><h1>{mode === "login" ? "Sign in to TaskFlow" : "Start managing work"}</h1></div>
        {error && <div className="alert error"><AlertCircle size={16}/>{error}</div>}
        <form onSubmit={submit}>
          {mode === "register" && <label>Full name<input value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} placeholder="Alex Morgan" required /></label>}
          <label>Email address<input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} placeholder="you@company.com" required /></label>
          <label>Password<input type="password" value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} placeholder="At least 8 characters" required /></label>
          {mode === "register" && <label>Confirm password<input type="password" value={form.confirmPassword} onChange={(e) => setForm({...form, confirmPassword: e.target.value})} placeholder="Repeat password" required /></label>}
          <button className="primary-btn auth-submit" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}</button>
        </form>
        <p className="auth-switch">{mode === "login" ? "New to TaskFlow?" : "Already have an account?"} <button onClick={() => navigate(mode === "login" ? "/register" : "/login")}>{mode === "login" ? "Create account" : "Sign in"}</button></p>
      </div>
    </div>
  );
}

const nav = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/projects", icon: FolderKanban, label: "Projects" },
  { to: "/tasks", icon: CheckSquare, label: "My Tasks" },
  { to: "/board", icon: Columns3, label: "Kanban Board" },
  { to: "/calendar", icon: CalendarDays, label: "Calendar" },
  { to: "/team", icon: Users, label: "Team" },
  { to: "/analytics", icon: ChartNoAxesCombined, label: "Analytics" },
];

function Shell() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  useEffect(() => { api("/notifications").then((d) => setNotifications(d.notifications)).catch(() => {}); }, []);
  return (
    <div className="app-shell">
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-brand"><div className="brand-mark">T</div><strong>TaskFlow</strong><button className="mobile-close" onClick={() => setOpen(false)}><X size={18}/></button></div>
        <nav>{nav.map(({to, icon: Icon, label}) => <NavLink key={to} to={to} end={to === "/"} onClick={() => setOpen(false)}><Icon size={18}/><span>{label}</span></NavLink>)}</nav>
        <div className="sidebar-bottom">
          <NavLink to="/settings"><Settings size={18}/><span>Settings</span></NavLink>
          <button onClick={logout}><LogOut size={18}/><span>Logout</span></button>
        </div>
      </aside>
      {open && <button className="sidebar-overlay" aria-label="Close menu" onClick={() => setOpen(false)} />}
      <div className="main-shell">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setOpen(true)}><Menu size={20}/></button>
          <div className="search-box"><Search size={17}/><input placeholder="Search projects and tasks..." /></div>
          <div className="top-actions">
            <button className="icon-btn"><Bell size={18}/>{notifications.some((n) => !n.read) && <i/>}</button>
            <div className="profile-chip"><div className="avatar" style={{background: user.avatarColor}}>{user.name?.charAt(0)}</div><div><strong>{user.name}</strong><span>{user.role}</span></div></div>
          </div>
        </header>
        <main><Routes>
          <Route path="/" element={<Dashboard/>}/>
          <Route path="/projects" element={<Projects/>}/>
          <Route path="/tasks" element={<Tasks/>}/>
          <Route path="/board" element={<Board/>}/>
          <Route path="/calendar" element={<CalendarPage/>}/>
          <Route path="/team" element={<Team/>}/>
          <Route path="/analytics" element={<Analytics/>}/>
          <Route path="/settings" element={<SettingsPage/>}/>
          <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes></main>
      </div>
    </div>
  );
}

function PageHeading({ title, subtitle, action }) {
  return <div className="page-heading"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}</div>;
}
function Loading() { return <div className="empty-state">Loading...</div>; }
function Empty({ text }) { return <div className="empty-state"><FolderKanban size={28}/><p>{text}</p></div>; }

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [projects, setProjects] = useState([]);
  useEffect(() => {
    Promise.all([api("/dashboard/stats"), api("/dashboard/activities"), api("/projects")])
      .then(([s,a,p]) => { setStats(s.stats); setActivities(a.activities); setProjects(p.projects); })
      .catch(() => {});
  }, []);
  const cards = stats ? [
    ["Total Projects", stats.totalProjects, "folder", "#7367f0"], ["Total Tasks", stats.totalTasks, "tasks", "#27a5e8"],
    ["Completed", stats.completedTasks, "done", "#24b47e"], ["In Progress", stats.inProgressTasks, "progress", "#f5a623"],
    ["Pending", stats.pendingTasks, "pending", "#8a94a6"], ["Overdue", stats.overdueTasks, "overdue", "#ef476f"]
  ] : [];
  const pieData = stats ? [
    {name:"Completed", value:stats.completedTasks}, {name:"In Progress", value:stats.inProgressTasks},
    {name:"Pending", value:stats.pendingTasks}, {name:"Overdue", value:stats.overdueTasks}
  ] : [];
  return <>
    <PageHeading title="Good morning" subtitle="Here is what is happening across your projects today."/>
    <div className="stat-grid">{cards.map(([label,value,type,color]) => <div className="stat-card" key={label}><div className="stat-icon" style={{background:`${color}18`,color}}>{type==="done"?<CircleCheck/>:type==="overdue"?<AlertCircle/>:<FolderKanban/>}</div><div><span>{label}</span><strong>{value}</strong></div></div>)}</div>
    <div className="dashboard-grid">
      <section className="panel">
        <div className="panel-heading"><div><h2>Task completion</h2><p>Overall progress</p></div><strong>{stats?.completionPercentage || 0}%</strong></div>
        <div className="progress-track"><div style={{width:`${stats?.completionPercentage || 0}%`}}/></div>
        <div className="chart-wrap"><ResponsiveContainer><PieChart><Pie data={pieData} innerRadius={58} outerRadius={82} dataKey="value" paddingAngle={3}>{pieData.map((_,i)=><Cell key={i} fill={["#24b47e","#7367f0","#cbd3df","#ef476f"][i]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div>
      </section>
      <section className="panel activity-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Latest workspace updates</p></div></div>
        {activities.length ? activities.slice(0,7).map((item)=><div className="activity-row" key={item.id||item._id}><div className="activity-dot"><CheckSquare size={14}/></div><div><p>{item.message}</p><span>{item.user?.name || "Team member"} · {new Date(item.createdAt).toLocaleDateString()}</span></div></div>) : <Empty text="No recent activity yet"/>}
      </section>
      <section className="panel wide-panel"><div className="panel-heading"><div><h2>Project progress</h2><p>Active project overview</p></div><NavLink className="text-link" to="/projects">View all <ChevronRight size={14}/></NavLink></div>
        {projects.length ? projects.slice(0,5).map((project)=><div className="project-progress-row" key={project.id||project._id}><div className="project-mini-icon">{project.title.charAt(0)}</div><div className="project-row-main"><strong>{project.title}</strong><div className="progress-track small"><div style={{width:project.status==="Completed"?"100%":"55%"}}/></div></div><span>{project.status}</span></div>) : <Empty text="Create a project to begin"/>}
      </section>
    </div>
  </>;
}

function Modal({ title, onClose, children }) {
  return <div className="modal-backdrop" onMouseDown={onClose}><div className="modal" onMouseDown={(e)=>e.stopPropagation()}><div className="modal-heading"><h2>{title}</h2><button onClick={onClose}><X size={18}/></button></div>{children}</div></div>;
}

function Projects() {
  const [projects,setProjects]=useState([]); const [loading,setLoading]=useState(true); const [modal,setModal]=useState(false); const [error,setError]=useState("");
  const [form,setForm]=useState({title:"",description:"",startDate:"",deadline:"",priority:"Medium",status:"Planning"});
  const load=()=>api("/projects").then((d)=>setProjects(d.projects)).catch((e)=>setError(e.message)).finally(()=>setLoading(false));
  useEffect(load,[ ]);
  const submit=async(e)=>{e.preventDefault();try{await api("/projects",{method:"POST",body:JSON.stringify(form)});setModal(false);setForm({title:"",description:"",startDate:"",deadline:"",priority:"Medium",status:"Planning"});load();}catch(e){setError(e.message)}};
  const remove=async(id)=>{if(!confirm("Delete this project and all of its tasks?"))return;await api(`/projects/${id}`,{method:"DELETE"});load()};
  return <>
    <PageHeading title="Projects" subtitle="Plan, organize and monitor your workspace." action={<button className="primary-btn" onClick={()=>setModal(true)}><Plus size={17}/>New project</button>}/>
    {error&&<div className="alert error">{error}</div>}
    {loading?<Loading/>:projects.length?<div className="project-grid">{projects.map((p)=><article className="project-card" key={p.id||p._id}><div className="project-card-top"><div className="project-mini-icon">{p.title.charAt(0)}</div><button onClick={()=>remove(p.id||p._id)}><MoreHorizontal size={18}/></button></div><h2>{p.title}</h2><p>{p.description||"No description provided."}</p><div className="badges"><span className={`badge ${p.status.toLowerCase().replace(" ","-")}`}>{p.status}</span><span className={`badge priority-${p.priority.toLowerCase()}`}>{p.priority}</span></div><div className="project-card-meta"><span><Clock3 size={14}/>Due {new Date(p.deadline).toLocaleDateString()}</span><span>{p.members?.length||0} members</span></div></article>)}</div>:<Empty text="No projects found. Create your first project."/>}
    {modal&&<Modal title="Create project" onClose={()=>setModal(false)}><form className="form-grid" onSubmit={submit}><label>Project title<input value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} required/></label><label>Description<textarea value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})}/></label><label>Start date<input type="date" value={form.startDate} onChange={(e)=>setForm({...form,startDate:e.target.value})} required/></label><label>Deadline<input type="date" value={form.deadline} onChange={(e)=>setForm({...form,deadline:e.target.value})} required/></label><label>Priority<select value={form.priority} onChange={(e)=>setForm({...form,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label><label>Status<select value={form.status} onChange={(e)=>setForm({...form,status:e.target.value})}><option>Planning</option><option>In Progress</option><option>On Hold</option><option>Completed</option></select></label><div className="modal-actions"><button type="button" className="secondary-btn" onClick={()=>setModal(false)}>Cancel</button><button className="primary-btn">Create project</button></div></form></Modal>}
  </>;
}

function Tasks() {
  const [tasks,setTasks]=useState([]); const [projects,setProjects]=useState([]); const [team,setTeam]=useState([]); const [loading,setLoading]=useState(true); const [modal,setModal]=useState(false); const [filters,setFilters]=useState({search:"",status:"",priority:""});
  const [form,setForm]=useState({title:"",description:"",project:"",assignee:"",priority:"Medium",status:"To Do",startDate:"",dueDate:""});
  const load=()=>{setLoading(true);Promise.all([api("/tasks"),api("/projects"),api("/team")]).then(([t,p,m])=>{setTasks(t.tasks);setProjects(p.projects);setTeam(m.users)}).finally(()=>setLoading(false))};
  useEffect(load,[ ]);
  const submit=async(e)=>{e.preventDefault();await api("/tasks",{method:"POST",body:JSON.stringify({...form,assignee:form.assignee||null})});setModal(false);load()};
  const visible=tasks.filter((t)=>(!filters.status||t.status===filters.status)&&(!filters.priority||t.priority===filters.priority)&&(!filters.search||t.title.toLowerCase().includes(filters.search.toLowerCase())));
  return <>
    <PageHeading title="My Tasks" subtitle="Manage assignments and track task completion." action={<button className="primary-btn" onClick={()=>setModal(true)}><Plus size={17}/>New task</button>}/>
    <div className="filter-bar"><div className="search-box table-search"><Search size={16}/><input placeholder="Search tasks..." value={filters.search} onChange={(e)=>setFilters({...filters,search:e.target.value})}/></div><select value={filters.status} onChange={(e)=>setFilters({...filters,status:e.target.value})}><option value="">All status</option><option>To Do</option><option>In Progress</option><option>Completed</option></select><select value={filters.priority} onChange={(e)=>setFilters({...filters,priority:e.target.value})}><option value="">All priority</option><option>Low</option><option>Medium</option><option>High</option></select></div>
    <section className="panel table-panel">{loading?<Loading/>:visible.length?<div className="table-wrap"><table><thead><tr><th>Task</th><th>Project</th><th>Assignee</th><th>Priority</th><th>Status</th><th>Due date</th></tr></thead><tbody>{visible.map((t)=><tr key={t.id||t._id}><td><strong>{t.title}</strong><span>{t.description||"No description"}</span></td><td>{t.project?.title||"—"}</td><td>{t.assignee?<span className="assignee"><i>{t.assignee.name.charAt(0)}</i>{t.assignee.name}</span>:<span className="muted">Unassigned</span>}</td><td><span className={`badge priority-${t.priority.toLowerCase()}`}>{t.priority}</span></td><td><span className={`badge status-${t.status.toLowerCase().replaceAll(" ","-")}`}>{t.status}</span></td><td>{new Date(t.dueDate).toLocaleDateString()}</td></tr>)}</tbody></table></div>:<Empty text="No tasks match the current filters."/>}</section>
    {modal&&<Modal title="Create task" onClose={()=>setModal(false)}><form className="form-grid" onSubmit={submit}><label>Task title<input value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} required/></label><label>Description<textarea value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})}/></label><label>Project<select value={form.project} onChange={(e)=>setForm({...form,project:e.target.value})} required><option value="">Select project</option>{projects.map(p=><option value={p.id||p._id} key={p.id||p._id}>{p.title}</option>)}</select></label><label>Assignee<select value={form.assignee} onChange={(e)=>setForm({...form,assignee:e.target.value})}><option value="">Unassigned</option>{team.map(u=><option value={u.id||u._id} key={u.id||u._id}>{u.name}</option>)}</select></label><label>Priority<select value={form.priority} onChange={(e)=>setForm({...form,priority:e.target.value})}><option>Low</option><option>Medium</option><option>High</option></select></label><label>Status<select value={form.status} onChange={(e)=>setForm({...form,status:e.target.value})}><option>To Do</option><option>In Progress</option><option>Completed</option></select></label><label>Start date<input type="date" value={form.startDate} onChange={(e)=>setForm({...form,startDate:e.target.value})}/></label><label>Due date<input type="date" value={form.dueDate} onChange={(e)=>setForm({...form,dueDate:e.target.value})} required/></label><div className="modal-actions"><button type="button" className="secondary-btn" onClick={()=>setModal(false)}>Cancel</button><button className="primary-btn">Create task</button></div></form></Modal>}
  </>;
}

function TaskCard({ task }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: task.id||task._id, data: task });
  const style = transform ? { transform:`translate3d(${transform.x}px,${transform.y}px,0)` } : undefined;
  return <article ref={setNodeRef} style={style} {...listeners} {...attributes} className={`kanban-card ${isDragging?"dragging":""}`}><div className="kanban-card-top"><span className={`badge priority-${task.priority.toLowerCase()}`}>{task.priority}</span><MoreHorizontal size={16}/></div><h3>{task.title}</h3><p>{task.project?.title||"Project"}</p><div className="kanban-card-meta"><span><Clock3 size={13}/>{new Date(task.dueDate).toLocaleDateString(undefined,{month:"short",day:"numeric"})}</span><div className="avatar tiny">{task.assignee?.name?.charAt(0)||"?"}</div></div></article>;
}
function DroppableColumn({ status, tasks }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return <section ref={setNodeRef} className={`kanban-column ${isOver?"over":""}`}><div className="kanban-heading"><div><i className={`status-dot ${status.toLowerCase().replaceAll(" ","-")}`}/><h2>{status}</h2></div><span>{tasks.length}</span></div><div className="kanban-list">{tasks.length?tasks.map((task)=><TaskCard task={task} key={task.id||task._id}/>):<div className="kanban-empty">Drop tasks here</div>}</div></section>;
}
function Board() {
  const [tasks,setTasks]=useState([]); const [error,setError]=useState("");
  const sensors=useSensors(useSensor(PointerSensor,{activationConstraint:{distance:6}}));
  const load=()=>api("/tasks").then((d)=>setTasks(d.tasks)).catch((e)=>setError(e.message));
  useEffect(load,[ ]);
  const dragEnd=async({active,over})=>{if(!over)return;const status=over.id;if(!["To Do","In Progress","Completed"].includes(status))return;const task=tasks.find((t)=>(t.id||t._id)===(active.id));if(!task||task.status===status)return;setTasks((items)=>items.map((t)=>(t.id||t._id)===(active.id)?{...t,status}:t));try{await api(`/tasks/${active.id}`,{method:"PUT",body:JSON.stringify({status})})}catch(e){setError(e.message);load()}};
  const columns=["To Do","In Progress","Completed"];
  return <><PageHeading title="Kanban Board" subtitle="Drag tasks between columns to update progress."/><DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={dragEnd}><div className="kanban-board">{columns.map((status)=><DroppableColumn key={status} status={status} tasks={tasks.filter((t)=>t.status===status)}/>)}</div></DndContext>{error&&<div className="alert error">{error}</div>}</>;
}

function CalendarPage() {
  const [events,setEvents]=useState([]); const [month,setMonth]=useState(new Date());
  const [selected,setSelected]=useState(null);
  useEffect(()=>api("/calendar").then((d)=>setEvents(d.events)).catch(()=>{}),[]);
  const year=month.getFullYear(), monthIndex=month.getMonth();
  const first=new Date(year,monthIndex,1).getDay(), days=new Date(year,monthIndex+1,0).getDate();
  const cells=[...Array(first).fill(null),...Array.from({length:days},(_,i)=>i+1)];
  return <><PageHeading title="Calendar" subtitle="Review deadlines and upcoming milestones." action={<div className="calendar-nav"><button onClick={()=>setMonth(new Date(year,monthIndex-1,1))}>‹</button><strong>{month.toLocaleDateString(undefined,{month:"long",year:"numeric"})}</strong><button onClick={()=>setMonth(new Date(year,monthIndex+1,1))}>›</button></div>}/><section className="calendar-panel"><div className="calendar-week">{["Sun","Mon","Tue","Wed","Thu","Fri","Sat"].map(d=><span key={d}>{d}</span>)}</div><div className="calendar-grid">{cells.map((day,i)=>{const date=day?new Date(year,monthIndex,day):null;const dayEvents=events.filter(e=>{const d=new Date(e.date);return d.getFullYear()===year&&d.getMonth()==monthIndex&&d.getDate()==day});return <div className={`calendar-cell ${dayEvents.length?"has-events":""}`} key={i}>{day&&<><span className="day-number">{day}</span>{dayEvents.slice(0,3).map(e=><button className={`calendar-event ${e.status==="Completed"?"done":e.priority==="High"?"high":""}`} key={e.id} onClick={()=>setSelected(e)}>{e.title}</button>)}</>}</div>})}</div></section>{selected&&<Modal title="Task details" onClose={()=>setSelected(null)}><div className="task-details"><h3>{selected.title}</h3><p><strong>Project:</strong> {selected.project||"—"}</p><p><strong>Assignee:</strong> {selected.assignee||"Unassigned"}</p><p><strong>Due:</strong> {new Date(selected.date).toLocaleDateString()}</p><p><strong>Status:</strong> {selected.status}</p></div></Modal>}</>;
}

function Team() {
  const [users,setUsers]=useState([]); const [tasks,setTasks]=useState([]);
  useEffect(()=>{Promise.all([api("/team"),api("/tasks")]).then(([u,t])=>{setUsers(u.users);setTasks(t.tasks)}).catch(()=>{})},[]);
  return <><PageHeading title="Team" subtitle="People and workload across your workspace."/><div className="team-grid">{users.map((u)=><article className="team-card" key={u.id||u._id}><div className="avatar large" style={{background:u.avatarColor}}>{u.name.charAt(0)}</div><h2>{u.name}</h2><p>{u.title||"Team Member"}</p><span className="role-label">{u.role}</span><div className="team-card-footer"><span><strong>{tasks.filter(t=>t.assignee?.name===u.name).length}</strong> assigned tasks</span><button><ArrowUpRight size={16}/></button></div></article>)}</div></>;
}

function Analytics() {
  const [data,setData]=useState(null); useEffect(()=>api("/analytics/overview").then(setData).catch(()=>{}),[]);
  const colors=["#7367f0","#27a5e8","#24b47e","#ef476f","#f5a623"];
  return <><PageHeading title="Analytics" subtitle="Workspace performance and delivery insights."/><div className="analytics-grid">{!data?<Loading/>:<><section className="panel"><div className="panel-heading"><div><h2>Task status</h2><p>Current distribution</p></div></div><div className="chart-wrap"><ResponsiveContainer><PieChart><Pie data={data.status} dataKey="value" nameKey="name" innerRadius={55} outerRadius={82} paddingAngle={3}>{data.status.map((_,i)=><Cell key={i} fill={colors[i]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer></div></section><section className="panel"><div className="panel-heading"><div><h2>Tasks by priority</h2><p>Workload classification</p></div></div><div className="chart-wrap"><ResponsiveContainer><BarChart data={data.priority}><XAxis dataKey="name"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="value" fill="#7367f0" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></section><section className="panel wide-panel"><div className="panel-heading"><div><h2>Monthly completions</h2><p>Completed tasks over time</p></div></div><div className="chart-wrap tall"><ResponsiveContainer><AreaChart data={data.monthlyTrend}><defs><linearGradient id="purple" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#7367f0" stopOpacity={0.35}/><stop offset="95%" stopColor="#7367f0" stopOpacity={0}/></linearGradient></defs><XAxis dataKey="month"/><YAxis allowDecimals={false}/><Tooltip/><Area type="monotone" dataKey="completed" stroke="#7367f0" fill="url(#purple)"/></AreaChart></ResponsiveContainer></div></section><section className="panel wide-panel"><div className="panel-heading"><div><h2>Productivity overview</h2><p>Assigned versus completed tasks</p></div></div><div className="chart-wrap tall"><ResponsiveContainer><BarChart data={data.productivity}><XAxis dataKey="name"/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="assigned" fill="#cbd3df" radius={[5,5,0,0]}/><Bar dataKey="completed" fill="#24b47e" radius={[5,5,0,0]}/></BarChart></ResponsiveContainer></div></section></>}</div></>;
}

function SettingsPage() {
  const { user }=useAuth();
  return <><PageHeading title="Settings" subtitle="Manage your account and workspace preferences."/><div className="settings-layout"><section className="panel settings-card"><div className="avatar large" style={{background:user.avatarColor}}>{user.name?.charAt(0)}</div><h2>{user.name}</h2><p>{user.email}</p><span className="role-label">{user.role}</span></section><section className="panel settings-form"><h2>Profile information</h2><label>Full name<input defaultValue={user.name}/></label><label>Email address<input defaultValue={user.email} type="email"/></label><button className="primary-btn">Save changes</button></section></div></>;
}

export default function App() {
  return <AuthProvider><BrowserRouter><Routes><Route path="/login" element={<AuthPage mode="login"/>}/><Route path="/register" element={<AuthPage mode="register"/>}/><Route path="/*" element={<Protected><Shell/></Protected>}/></Routes></BrowserRouter></AuthProvider>;
}
