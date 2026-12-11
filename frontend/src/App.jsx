import { useEffect, useState } from 'react'
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'

const API = 'http://127.0.0.1:8000/api'

function Navbar() {
  return <header className="nav"><Link className="brand" to="/">JobConnect</Link><nav><Link to="/">Find Jobs</Link><Link to="/post">Post a Job</Link><Link to="/applications">Applications</Link></nav></header>
}

function Home() {
  const [jobs, setJobs] = useState([])
  const [search, setSearch] = useState('')
  const [location, setLocation] = useState('')
  const [error, setError] = useState('')
  async function loadJobs() {
    try {
      const params = new URLSearchParams({ search, location })
      const res = await fetch(`${API}/jobs?${params}`)
      if (!res.ok) throw new Error('Could not load jobs')
      setJobs(await res.json()); setError('')
    } catch { setError('Cannot connect to backend. Start the FastAPI server first.') }
  }
  useEffect(() => { loadJobs() }, [])
  return <main className="container">
    <section className="hero"><p className="eyebrow">YOUR NEXT OPPORTUNITY STARTS HERE</p><h1>Find a job that moves<br/>your career forward.</h1><p>Explore opportunities from companies looking for people like you.</p>
      <div className="search"><input placeholder="Job title or company" value={search} onChange={e=>setSearch(e.target.value)}/><input placeholder="Location" value={location} onChange={e=>setLocation(e.target.value)}/><button onClick={loadJobs}>Search jobs</button></div>
    </section>
    <div className="section-head"><div><h2>Latest opportunities</h2><p>Explore the latest jobs posted on JobConnect.</p></div><span>{jobs.length} jobs</span></div>
    {error && <p className="error">{error}</p>}
    <div className="grid">{jobs.map(job=><article className="card" key={job.id}><div className="card-top"><div className="company-icon">{job.company?.[0]?.toUpperCase()}</div><span className="tag">{job.job_type}</span></div><h3>{job.title}</h3><p className="muted">{job.company}</p><p className="muted">📍 {job.location}</p><p className="salary">{job.salary}</p><Link className="button secondary" to={`/jobs/${job.id}`}>View details</Link></article>)}</div>
    {!jobs.length && !error && <div className="empty">No jobs found. Try another search or post the first job.</div>}
  </main>
}

function PostJob() {
  const [form, setForm] = useState({title:'',company:'',location:'',job_type:'Full-time',salary:'',description:''})
  const [message,setMessage] = useState('')
  function change(e){setForm({...form,[e.target.name]:e.target.value})}
  async function submit(e){
    e.preventDefault()
    try { const r=await fetch(`${API}/jobs`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)}); const data=await r.json(); if(!r.ok) throw new Error(data.detail||'Unable to post job'); setMessage('Job posted successfully!'); setForm({title:'',company:'',location:'',job_type:'Full-time',salary:'',description:''}) }
    catch(err){setMessage(err.message)}
  }
  return <main className="container narrow"><h1>Post a job</h1><p className="muted">Share an opportunity with job seekers.</p>{message&&<p className="success">{message}</p>}<form className="form card" onSubmit={submit}>
    <label>Job title<input required name="title" value={form.title} onChange={change} placeholder="e.g. Python Developer"/></label>
    <label>Company<input required name="company" value={form.company} onChange={change} placeholder="Company name"/></label>
    <label>Location<input required name="location" value={form.location} onChange={change} placeholder="e.g. Hyderabad"/></label>
    <label>Job type<select name="job_type" value={form.job_type} onChange={change}><option>Full-time</option><option>Part-time</option><option>Internship</option><option>Remote</option></select></label>
    <label>Salary<input name="salary" value={form.salary} onChange={change} placeholder="e.g. ₹3–5 LPA"/></label>
    <label>Description<textarea required rows="5" name="description" value={form.description} onChange={change} placeholder="Describe the role and requirements"/></label>
    <button>Publish job</button>
  </form></main>
}

function JobDetails() {
  const {id}=useParams(), [job,setJob]=useState(null), [form,setForm]=useState({applicant_name:'',applicant_email:'',resume_link:''}), [message,setMessage]=useState('')
  useEffect(()=>{fetch(`${API}/jobs`).then(r=>r.json()).then(data=>setJob(data.find(j=>j.id===Number(id))))},[id])
  async function apply(e){e.preventDefault();try{const r=await fetch(`${API}/jobs/${id}/apply`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});const d=await r.json();if(!r.ok)throw new Error(d.detail||'Application failed');setMessage('Application submitted successfully!')}catch(err){setMessage(err.message)}}
  if(!job)return <main className="container"><p>Loading job details...</p></main>
  return <main className="container narrow"><Link to="/">← Back to jobs</Link><article className="card detail"><span className="tag">{job.job_type}</span><h1>{job.title}</h1><h3>{job.company}</h3><p className="muted">📍 {job.location} · {job.salary}</p><hr/><h3>Job description</h3><p className="description">{job.description}</p></article><form className="form card" onSubmit={apply}><h2>Apply for this job</h2>{message&&<p className="success">{message}</p>}<label>Full name<input required value={form.applicant_name} onChange={e=>setForm({...form,applicant_name:e.target.value})}/></label><label>Email<input required type="email" value={form.applicant_email} onChange={e=>setForm({...form,applicant_email:e.target.value})}/></label><label>Resume link (optional)<input value={form.resume_link} onChange={e=>setForm({...form,resume_link:e.target.value})} placeholder="Paste a link to your resume"/></label><button>Submit application</button></form></main>
}

function Applications() {
  const [items,setItems]=useState([])
  useEffect(()=>{fetch(`${API}/applications`).then(r=>r.json()).then(setItems).catch(()=>setItems([]))},[])
  return <main className="container"><h1>Applications</h1><p className="muted">Applications submitted through this demo portal.</p><div className="card table-wrap"><table><thead><tr><th>Applicant</th><th>Email</th><th>Job ID</th><th>Status</th></tr></thead><tbody>{items.map(a=><tr key={a.id}><td>{a.applicant_name}</td><td>{a.applicant_email}</td><td>{a.job_id}</td><td><span className="tag">{a.status}</span></td></tr>)}</tbody></table>{!items.length&&<p className="empty">No applications yet.</p>}</div></main>
}

export default function App(){
  return <><Navbar/><Routes><Route path="/" element={<Home/>}/><Route path="/post" element={<PostJob/>}/><Route path="/jobs/:id" element={<JobDetails/>}/><Route path="/applications" element={<Applications/>}/><Route path="*" element={<main className="container"><h1>Page not found</h1><Link to="/">Go home</Link></main>}/></Routes><footer>© 2026 JobConnect · Find your next opportunity</footer></>
}
