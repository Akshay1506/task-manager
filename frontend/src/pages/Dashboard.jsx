import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../api'

const s = {
  wrap:   { maxWidth:'900px', margin:'0 auto', padding:'2rem' },
  nav:    { display:'flex', justifyContent:'space-between', alignItems:'center', padding:'0 2rem', height:'56px', background:'#fff', borderBottom:'1px solid #e5e7eb', position:'sticky', top:0, zIndex:10 },
  logo:   { fontWeight:600, fontSize:'15px', display:'flex', alignItems:'center', gap:'8px' },
  logoBadge: { width:24, height:24, background:'#4f46e5', borderRadius:'6px', display:'grid', placeItems:'center', color:'#fff', fontSize:'12px' },
  header: { display:'flex', justifyContent:'space-between', alignItems:'center', margin:'2rem 2rem 1.5rem' },
  title:  { fontSize:'22px', fontWeight:600, margin:0 },
  sub:    { fontSize:'13px', color:'#6b7280', marginTop:2 },
  form:   { display:'flex', gap:'8px', margin:'0 2rem 1.5rem' },
  input:  { flex:1, padding:'9px 14px', border:'1px solid #d1d5db', borderRadius:'9px', fontSize:'14px', outline:'none', color:'#111' },
  btn:    { padding:'9px 18px', background:'#4f46e5', color:'#fff', border:'none', borderRadius:'8px', cursor:'pointer', fontWeight:500 },
  logout: { padding:'7px 14px', background:'#f3f4f6', border:'1px solid #e5e7eb', borderRadius:'8px', cursor:'pointer', fontSize:'13px', color:'#374151' },
  grid:   { display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(200px,1fr))', gap:'14px', padding:'0 2rem' },
  card:   { background:'#fff', border:'1px solid #e5e7eb', borderRadius:'10px', padding:'18px', cursor:'pointer', transition:'border-color .15s, transform .1s' },
  icon:   { width:36, height:36, background:'#f3f4f6', borderRadius:'8px', display:'grid', placeItems:'center', fontSize:'16px', marginBottom:12 },
  pname:  { margin:'0 0 6px', fontSize:'15px', fontWeight:600, color:'#111' },
  pmeta:  { margin:0, fontSize:'12px', color:'#6b7280' },
  empty:  { textAlign:'center', color:'#9ca3af', padding:'48px', border:'1px dashed #e5e7eb', borderRadius:'10px', gridColumn:'1/-1' },
}

export default function Dashboard() {
  const [projects, setProjects] = useState([])
  const [name, setName]         = useState('')
  const navigate                = useNavigate()

  useEffect(() => {
    api.get('/api/projects/').then(r => setProjects(r.data.results ?? r.data))
  }, [])

  const create = async e => {
    e.preventDefault()
    if (!name.trim()) return
    const { data } = await api.post('/api/projects/', { name })
    setProjects(p => [data, ...p])
    setName('')
  }

  const emojis = ['📋','🚀','⚡','🎯','🔧','💡','🌟','🔒']

  return (
    <>
      <nav style={s.nav}>
        <div style={s.logo}><div style={s.logoBadge}>✓</div> TaskManager</div>
        <button style={s.logout} onClick={() => { localStorage.clear(); navigate('/login') }}>Logout</button>
      </nav>
      <div style={s.wrap}>
        <div style={s.header}>
          <div>
            <h1 style={s.title}>My Projects</h1>
            <p style={s.sub}>{projects.length} project{projects.length !== 1 ? 's' : ''}</p>
          </div>
        </div>
        <form style={s.form} onSubmit={create}>
          <input style={s.input} placeholder="New project name..." value={name} onChange={e => setName(e.target.value)} />
          <button style={s.btn} type="submit">Create project</button>
        </form>
        <div style={s.grid}>
          {projects.length === 0
            ? <div style={s.empty}><div style={{fontSize:28}}>📋</div><p style={{marginTop:8,fontSize:13}}>No projects yet. Create one above.</p></div>
            : projects.map((p, i) => (
                <div key={p.id} style={s.card}
                  onMouseEnter={e => { e.currentTarget.style.borderColor='#4f46e5'; e.currentTarget.style.transform='translateY(-1px)' }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor='#e5e7eb'; e.currentTarget.style.transform='' }}
                  onClick={() => navigate(`/board/${p.id}`)}>
                  <div style={s.icon}>{emojis[i % emojis.length]}</div>
                  <h3 style={s.pname}>{p.name}</h3>
                  <p style={s.pmeta}>{p.members?.length ?? 0} member{(p.members?.length ?? 0) !== 1 ? 's' : ''}</p>
                </div>
              ))
          }
        </div>
      </div>
    </>
  )
}
