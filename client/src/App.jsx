import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import { BriefcaseBusiness, Search, MapPin, ArrowRight, LogOut, Plus, UserRound, LayoutDashboard } from 'lucide-react';
import api from './api';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  useEffect(() => {
    if (localStorage.getItem('jobify_token')) api.get('/auth/me').then(r => setUser(r.data.user)).catch(() => localStorage.removeItem('jobify_token')).finally(() => setLoading(false));
    else setLoading(false);
  }, []);
  const logout = () => { localStorage.removeItem('jobify_token'); setUser(null); navigate('/'); };
  const login = (data) => { localStorage.setItem('jobify_token', data.token); setUser(data.user); navigate('/dashboard'); };
  if (loading) return <div className="center">Loading Jobify…</div>;
  return <>
    <header className="topbar"><Link to="/" className="brand"><span className="brand-icon"><BriefcaseBusiness size={20}/></span> jobify<span className="dot">.</span></Link>
      <nav><NavLink to="/jobs">Find jobs</NavLink>{user && <NavLink to="/dashboard">Dashboard</NavLink>}</nav>
      <div className="nav-actions">{user ? <><span className="hello">Hi, {user.name.split(' ')[0]}</span><button className="btn btn-light btn-small" onClick={logout}><LogOut size={15}/> Logout</button></> : <><Link to="/login" className="login-link">Log in</Link><Link to="/register" className="btn btn-primary btn-small">Get started</Link></>}</div>
    </header>
    <Routes>
      <Route path="/" element={<Home/>}/><Route path="/jobs" element={<Jobs user={user}/>}/><Route path="/login" element={<Auth mode="login" onAuth={login}/>}/><Route path="/register" element={<Auth mode="register" onAuth={login}/>}/><Route path="/dashboard" element={<Dashboard user={user}/>}/><Route path="*" element={<div className="center"><h2>Page not found</h2><Link to="/">Go home</Link></div>}/>
    </Routes>
    <footer>© 2026 Jobify · Built for your next opportunity</footer>
  </>;
}

function Home() {
  const [search, setSearch] = useState('');
  return <><section className="hero"><div className="hero-inner"><div className="eyebrow"><span/> YOUR NEXT CHAPTER STARTS HERE</div><h1>Find work that<br/><em>moves you forward.</em></h1><p className="hero-copy">Discover internships and jobs that match your skills, goals and ambition.</p><form className="searchbox" onSubmit={e=>{e.preventDefault();location.href='/jobs?search='+encodeURIComponent(search)}}><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Job title, skill or company"/><button className="btn btn-primary">Search jobs <ArrowRight size={17}/></button></form><div className="hero-note">Explore opportunities · Build your future · Make your move</div></div><div className="hero-shape shape-one"/><div className="hero-shape shape-two"/></section>
    <section className="section wrap"><div className="section-head"><div><div className="eyebrow dark">SIMPLE. FOCUSED. EFFECTIVE.</div><h2>Your next step, made easier.</h2></div><Link className="text-link" to="/jobs">Explore all jobs <ArrowRight size={16}/></Link></div><div className="feature-grid"><Feature n="01" title="Discover" desc="Search opportunities by role, skill, location and work style."/><Feature n="02" title="Apply" desc="Create your candidate profile and apply to relevant openings."/><Feature n="03" title="Grow" desc="Track every application and stay on top of your next move."/></div></section>
  </>;
}
function Feature({n,title,desc}) { return <article className="feature"><span>{n}</span><h3>{title}</h3><p>{desc}</p></article>; }

function Jobs({user}) {
  const [jobs,setJobs]=useState([]),[search,setSearch]=useState(new URLSearchParams(location.search).get('search')||''),[locationFilter,setLocationFilter]=useState(''),[busy,setBusy]=useState(true),[message,setMessage]=useState('');
  const load=()=>{setBusy(true);api.get('/jobs',{params:{search,location:locationFilter}}).then(r=>setJobs(r.data.jobs)).catch(e=>setMessage(e.response?.data?.message||'Could not load jobs. Check backend connection.')).finally(()=>setBusy(false));};
  useEffect(()=>{load();},[]);
  const apply=async id=>{if(!user){location.href='/login';return;}try{await api.post('/applications/'+id,{});setMessage('Application submitted successfully!');}catch(e){setMessage(e.response?.data?.message||'Could not apply');}};
  return <main className="wrap page"><div className="page-title"><div className="eyebrow dark">OPPORTUNITIES FOR YOU</div><h1>Find your <em>next role.</em></h1><p>Explore openings from teams looking for talent like yours.</p></div>
    <form className="filterbar" onSubmit={e=>{e.preventDefault();load();}}><label><Search/><input placeholder="Search title, company or skill" value={search} onChange={e=>setSearch(e.target.value)}/></label><label><MapPin/><input placeholder="Location" value={locationFilter} onChange={e=>setLocationFilter(e.target.value)}/></label><button className="btn btn-primary">Search</button></form>
    {message&&<p className="notice">{message}</p>}<div className="results-head"><b>{jobs.length} opportunities</b><span>Latest openings</span></div>
    {busy?<div className="center">Loading opportunities…</div>:jobs.length===0?<div className="empty"><BriefcaseBusiness size={30}/><h3>No openings found yet</h3><p>Try another keyword or check back soon.</p></div>:<div className="job-grid">{jobs.map(job=><article className="job-card" key={job._id}><div className="job-top"><div className="company-mark">{job.company?.slice(0,1).toUpperCase()}</div><span className="tag">{job.type}</span></div><h3>{job.title}</h3><div className="company">{job.company}</div><div className="job-meta"><span><MapPin size={14}/>{job.location}</span><span>{job.workplace}</span></div><p className="job-desc">{job.description}</p><div className="skill-row">{(job.skills||[]).slice(0,4).map(s=><span key={s}>{s}</span>)}</div><div className="job-bottom"><b>{job.stipend||'Salary not disclosed'}</b><button className="btn btn-primary btn-small" onClick={()=>apply(job._id)}>Apply now <ArrowRight size={14}/></button></div></article>)}</div>}
  </main>;
}

function Auth({mode,onAuth}) {
  const [form,setForm]=useState({name:'',email:'',password:'',role:'candidate'}),[error,setError]=useState(''),[busy,setBusy]=useState(false);
  const update=e=>setForm({...form,[e.target.name]:e.target.value});
  const submit=async e=>{e.preventDefault();setError('');setBusy(true);try{const r=await api.post('/auth/'+(mode==='login'?'login':'register'),form);onAuth(r.data);}catch(e){setError(e.response?.data?.message||'Something went wrong. Check your server.');}finally{setBusy(false);}};
  return <main className="auth-page"><form className="auth-card" onSubmit={submit}><div className="brand large"><span className="brand-icon"><BriefcaseBusiness size={20}/></span> jobify<span className="dot">.</span></div><div className="eyebrow dark">{mode==='login'?'WELCOME BACK':'START YOUR JOURNEY'}</div><h1>{mode==='login'?'Log in to Jobify':'Create your account'}</h1><p>{mode==='login'?'Pick up where you left off.':'One profile. New possibilities.'}</p>
    {mode==='register'&&<><label>Full name<input name="name" required minLength="2" value={form.name} onChange={update} placeholder="Your name"/></label><label>I am joining as<select name="role" value={form.role} onChange={update}><option value="candidate">Candidate / Student</option><option value="recruiter">Recruiter</option></select></label></>}
    <label>Email address<input name="email" type="email" required value={form.email} onChange={update} placeholder="you@example.com"/></label><label>Password<input name="password" type="password" minLength="8" required value={form.password} onChange={update} placeholder="At least 8 characters"/></label>
    {error&&<div className="error">{error}</div>}<button className="btn btn-primary full" disabled={busy}>{busy?'Please wait…':mode==='login'?'Log in':'Create account'} <ArrowRight size={16}/></button><div className="auth-switch">{mode==='login'?"New to Jobify?":'Already have an account?'} <Link to={mode==='login'?'/register':'/login'}>{mode==='login'?'Create account':'Log in'}</Link></div>
  </form></main>;
}

function Dashboard({user}) {
  const [jobs,setJobs]=useState([]),[apps,setApps]=useState([]),[mine,setMine]=useState([]),[title,setTitle]=useState(''),[company,setCompany]=useState(''),[description,setDescription]=useState(''),[locationValue,setLocationValue]=useState(''),[skills,setSkills]=useState(''),[statusMsg,setStatusMsg]=useState('');
  useEffect(()=>{if(!user){location.href='/login';return;}if(user.role==='candidate')api.get('/applications/mine').then(r=>setApps(r.data.applications)).catch(()=>{});if(user.role==='recruiter')api.get('/jobs').then(r=>setJobs(r.data.jobs.filter(j=>j.createdBy?._id===user.id||j.createdBy===user.id))).catch(()=>{});if(user.role==='admin')api.get('/users').then(r=>setMine(r.data.users)).catch(()=>{});},[user]);
  const createJob=async e=>{e.preventDefault();try{await api.post('/jobs',{title,company,description,location:locationValue,skills:skills.split(',').map(s=>s.trim()).filter(Boolean)});setStatusMsg('Job published. Refresh the page to see it.');setTitle('');setCompany('');setDescription('');setLocationValue('');setSkills('');}catch(e){setStatusMsg(e.response?.data?.message||'Could not publish job');}};
  const changeStatus=async(id,status)=>{try{await api.patch('/applications/'+id+'/status',{status});setStatusMsg('Application status updated.');}catch(e){setStatusMsg(e.response?.data?.message||'Could not update status');}};
  if(!user)return <div className="center">Please log in.</div>;
  return <main className="wrap page"><div className="dash-heading"><div><div className="eyebrow dark">YOUR WORKSPACE</div><h1>Hello, {user.name.split(' ')[0]}.</h1><p>Here’s what’s happening with your {user.role==='candidate'?'applications':user.role==='recruiter'?'job listings':'platform'}.</p></div><span className="role-pill">{user.role}</span></div>
    {statusMsg&&<p className="notice">{statusMsg}</p>}
    {user.role==='candidate'&&<><h2 className="subhead">My applications</h2>{apps.length===0?<div className="empty"><p>You haven’t applied to any jobs yet.</p><Link className="btn btn-primary" to="/jobs">Browse jobs</Link></div>:<div className="table-wrap"><table><thead><tr><th>Role</th><th>Company</th><th>Applied</th><th>Status</th></tr></thead><tbody>{apps.map(a=><tr key={a._id}><td>{a.job?.title||'Job removed'}</td><td>{a.job?.company||'—'}</td><td>{new Date(a.createdAt).toLocaleDateString()}</td><td><span className="tag">{a.status}</span></td></tr>)}</tbody></table></div>}</>}
    {user.role==='recruiter'&&<><div className="dash-grid"><form className="panel" onSubmit={createJob}><h2><Plus size={18}/> Post a new opening</h2><label>Job title<input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Frontend Developer Intern"/></label><label>Company<input required value={company} onChange={e=>setCompany(e.target.value)} placeholder="Company name"/></label><label>Location<input required value={locationValue} onChange={e=>setLocationValue(e.target.value)} placeholder="Delhi / Remote"/></label><label>Skills (comma separated)<input value={skills} onChange={e=>setSkills(e.target.value)} placeholder="React, JavaScript, CSS"/></label><label>Description<textarea required rows="4" value={description} onChange={e=>setDescription(e.target.value)} placeholder="Describe the role and responsibilities"/></label><button className="btn btn-primary">Publish job</button></form><div className="panel"><h2><BriefcaseBusiness size={18}/> Your openings</h2><p className="muted">Your published jobs appear in the public job listing. You can review applicants using the API or Postman.</p><div className="stat-number">{jobs.length}</div><span className="muted">Openings found in latest job list</span><Link to="/jobs" className="btn btn-light block-btn">View all jobs</Link></div></div></>}
    {user.role==='admin'&&<><h2 className="subhead">Platform users</h2><div className="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Active</th></tr></thead><tbody>{mine.map(u=><tr key={u._id}><td>{u.name}</td><td>{u.email}</td><td>{u.role}</td><td>{u.isActive?'Yes':'No'}</td></tr>)}</tbody></table></div></>}
  </main>;
}
export default App;
