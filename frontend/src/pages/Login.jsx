import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api'

const s = {
  wrap:  { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#f0f2f5' },
  card:  { background:'#fff', padding:'2rem', borderRadius:'12px', width:'360px', boxShadow:'0 2px 12px rgba(0,0,0,.08)', border:'1px solid #e5e7eb' },
  title: { margin:'0 0 4px', fontSize:'22px', fontWeight:600 },
  sub:   { margin:'0 0 20px', color:'#6b7280', fontSize:'14px' },
  label: { display:'block', fontSize:'12px', fontWeight:500, color:'#374151', marginBottom:5 },
  input: { display:'block', width:'100%', padding:'10px 12px', marginBottom:'12px', border:'1px solid #d1d5db', borderRadius:'8px', fontSize:'14px', outline:'none', boxSizing:'border-box', color:'#111' },
  btn:   { width:'100%', padding:'11px', background:'#4f46e5', color:'#fff', border:'none', borderRadius:'8px', fontSize:'15px', cursor:'pointer', fontWeight:500 },
  oauthBtn: { width:'100%', padding:'11px', marginBottom:'10px', border:'1px solid #d1d5db', borderRadius:'8px', fontSize:'14px', cursor:'pointer', fontWeight:500, display:'flex', alignItems:'center', justifyContent:'center', gap:'8px', transition:'all 0.2s' },
  googleBtn: { background:'#fff', color:'#1f2937' },
  githubBtn: { background:'#1f2937', color:'#fff' },
  linkedinBtn: { background:'#0a66c2', color:'#fff' },
  error: { color:'#dc2626', fontSize:'13px', marginBottom:'12px', background:'#fef2f2', padding:'8px 12px', borderRadius:'8px' },
  divider: { textAlign:'center', margin:'20px 0', color:'#9ca3af', fontSize:'12px' },
  link:  { textAlign:'center', fontSize:'13px', marginTop:'16px', color:'#6b7280' },
}

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

export default function Login() {
  const [form, setForm]   = useState({ username:'', password:'' })
  const [error, setError] = useState('')
  const navigate          = useNavigate()

  const submit = async e => {
    e.preventDefault()
    try {
      const { data } = await api.post('/api/token/', form)
      localStorage.setItem('access',  data.access)
      localStorage.setItem('refresh', data.refresh)
      navigate('/')
    } catch {
      setError('Invalid username or password')
    }
  }

  const handleOAuth = (provider) => {
    window.location.href = `${API_BASE}/accounts/${provider}/login/?next=${window.location.origin}/auth-callback`
  }

  return (
    <div style={s.wrap}>
      <div style={s.card}>
        <h2 style={s.title}>Welcome back</h2>
        <p style={s.sub}>Sign in to your workspace</p>
        {error && <p style={s.error}>{error}</p>}
        
        <div style={{ marginBottom:'20px' }}>
          <button 
            type="button"
            style={{...s.oauthBtn, ...s.googleBtn}}
            onClick={() => handleOAuth('google')}
            onMouseEnter={e => e.target.style.background='#f3f4f6'}
            onMouseLeave={e => e.target.style.background='#fff'}
          >
            <span>🔵</span> Sign in with Google
          </button>
          <button 
            type="button"
            style={{...s.oauthBtn, ...s.githubBtn}}
            onClick={() => handleOAuth('github')}
            onMouseEnter={e => e.target.style.background='#0f172a'}
            onMouseLeave={e => e.target.style.background='#1f2937'}
          >
            <span>⚫</span> Sign in with GitHub
          </button>
          <button 
            type="button"
            style={{...s.oauthBtn, ...s.linkedinBtn}}
            onClick={() => handleOAuth('linkedin_oauth2')}
            onMouseEnter={e => e.target.style.background='#094fac'}
            onMouseLeave={e => e.target.style.background='#0a66c2'}
          >
            <span>🔵</span> Sign in with LinkedIn
          </button>
        </div>

        <p style={s.divider}>Or sign in with email</p>

        <form onSubmit={submit}>
          <label style={s.label}>Username</label>
          <input style={s.input} placeholder="username" value={form.username}
            onChange={e => setForm({...form, username: e.target.value})} required />
          <label style={s.label}>Password</label>
          <input style={s.input} type="password" placeholder="••••••••" value={form.password}
            onChange={e => setForm({...form, password: e.target.value})} required />
          <button style={s.btn} type="submit">Sign in</button>
        </form>
        <p style={s.link}>No account? <Link to="/register">Register</Link></p>
      </div>
    </div>
  )
}
