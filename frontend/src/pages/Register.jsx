import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../api'

const s = {
  wrap:  { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#f0f2f5' },
  card:  { background:'#fff', padding:'2rem', borderRadius:'12px', width:'360px', boxShadow:'0 2px 12px rgba(0,0,0,.08)', border:'1px solid #e5e7eb' },
  title: { margin:'0 0 20px', fontSize:'22px', fontWeight:600 },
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

export default function Register() {
  const [form, setForm]   = useState({ username:'', email:'', password:'', role:'member' })
  const [error, setError] = useState('')
  const navigate          = useNavigate()

  const submit = async e => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/api/auth/registration/', form)
      navigate('/login')
    } catch (err) {
      setError(err.response?.data?.detail || JSON.stringify(err.response?.data))
    }
  }

  const handleOAuth = (provider) => {
    window.location.href = `${API_BASE}/accounts/${provider}/login/?next=${window.location.origin}/auth-callback`
  }

  const f = (k, v) => setForm({...form, [k]: v})

  return (
    <div style={s.wrap}>
      <div style={s.card}>
        <h2 style={s.title}>Create account</h2>
        {error && <p style={s.error}>{error}</p>}
        
        <div style={{ marginBottom:'20px' }}>
          <button 
            type="button"
            style={{...s.oauthBtn, ...s.googleBtn}}
            onClick={() => handleOAuth('google')}
            onMouseEnter={e => e.target.style.background='#f3f4f6'}
            onMouseLeave={e => e.target.style.background='#fff'}
          >
            <span>🔵</span> Sign up with Google
          </button>
          <button 
            type="button"
            style={{...s.oauthBtn, ...s.githubBtn}}
            onClick={() => handleOAuth('github')}
            onMouseEnter={e => e.target.style.background='#0f172a'}
            onMouseLeave={e => e.target.style.background='#1f2937'}
          >
            <span>⚫</span> Sign up with GitHub
          </button>
          <button 
            type="button"
            style={{...s.oauthBtn, ...s.linkedinBtn}}
            onClick={() => handleOAuth('linkedin_oauth2')}
            onMouseEnter={e => e.target.style.background='#094fac'}
            onMouseLeave={e => e.target.style.background='#0a66c2'}
          >
            <span>🔵</span> Sign up with LinkedIn
          </button>
        </div>

        <p style={s.divider}>Or sign up with email</p>

        <form onSubmit={submit}>
          <label style={s.label}>Username</label>
          <input style={s.input} placeholder="username" value={form.username} onChange={e => f('username', e.target.value)} required />
          <label style={s.label}>Email</label>
          <input style={s.input} type="email" placeholder="you@example.com" value={form.email} onChange={e => f('email', e.target.value)} required />
          <label style={s.label}>Password</label>
          <input style={s.input} type="password" placeholder="••••••••" value={form.password} onChange={e => f('password', e.target.value)} required />
          <label style={s.label}>Role</label>
          <select style={s.input} value={form.role} onChange={e => f('role', e.target.value)}>
            <option value="member">Member</option>
            <option value="manager">Manager</option>
            <option value="admin">Admin</option>
          </select>
          <button style={s.btn} type="submit">Create account</button>
        </form>
        <p style={s.link}>Have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  )
}
