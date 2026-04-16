import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../api'
import useWebSocket from '../useWebSocket'

const COLUMNS  = ['todo', 'in_progress', 'done']
const LABELS   = { todo:'To Do', in_progress:'In Progress', done:'Done' }
const COL_DOT  = { todo:'#9ca3af', in_progress:'#f59e0b', done:'#10b981' }
const PRI_CLR  = { low:{bg:'#f0fdf4',color:'#166534'}, medium:{bg:'#fffbeb',color:'#92400e'}, high:{bg:'#fef2f2',color:'#991b1b'} }

const MOVE_LABELS = {
  todo:        [['in_progress','▶'],['done','✓']],
  in_progress: [['todo','↩'],['done','✓']],
  done:        [['todo','↩'],['in_progress','▶']],
}

const s = {
  nav:     { display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 24px', height:'56px', background:'#fff', borderBottom:'1px solid #e5e7eb', position:'sticky', top:0, zIndex:10 },
  logo:    { fontWeight:600, fontSize:'15px', display:'flex', alignItems:'center', gap:'8px' },
  logoBadge: { width:24, height:24, background:'#4f46e5', borderRadius:'6px', display:'grid', placeItems:'center', color:'#fff', fontSize:'12px' },
  navR:    { display:'flex', alignItems:'center', gap:'8px', fontSize:'12px', color:'#6b7280' },
  wsDot:   { width:7, height:7, borderRadius:'50%', background:'#10b981', display:'inline-block', marginRight:5 },
  wrap:    { maxWidth:'1100px', margin:'0 auto', padding:'24px' },
  header:  { display:'flex', alignItems:'center', gap:'12px', marginBottom:'24px' },
  title:   { flex:1, fontSize:'18px', fontWeight:600, margin:0 },
  backBtn: { padding:'7px 14px', background:'#f3f4f6', border:'1px solid #e5e7eb', borderRadius:'8px', cursor:'pointer', fontSize:'13px' },
  addBtn:  { padding:'7px 14px', background:'#4f46e5', color:'#fff', border:'none', borderRadius:'8px', cursor:'pointer', fontSize:'13px', fontWeight:500 },
  board:   { display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'14px', alignItems:'start' },
  col:     { background:'#fff', border:'1px solid #e5e7eb', borderRadius:'10px', overflow:'hidden' },
  colHead: { display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 14px', borderBottom:'1px solid #f3f4f6' },
  colLbl:  { fontSize:'13px', fontWeight:600, display:'flex', alignItems:'center', gap:'7px', color:'#111' },
  colDot:  { width:8, height:8, borderRadius:'50%' },
  colCnt:  { fontSize:'11px', background:'#f3f4f6', borderRadius:'20px', padding:'2px 8px', color:'#6b7280', fontFamily:'monospace' },
  colBody: { padding:'8px', minHeight:'80px' },
  card:    { background:'#f9fafb', border:'1px solid #e5e7eb', borderRadius:'8px', padding:'10px', marginBottom:'7px' },
  taskTtl: { fontSize:'13px', fontWeight:500, marginBottom:'8px', lineHeight:1.4, color:'#111', wordBreak:'break-word' },
  footer:  { display:'flex', alignItems:'center', justifyContent:'space-between', gap:'6px' },
  badge:   { fontSize:'10px', fontWeight:600, padding:'2px 6px', borderRadius:'20px', fontFamily:'monospace', textTransform:'uppercase', letterSpacing:'.3px', flexShrink:0 },
  actions: { display:'flex', gap:'3px', alignItems:'center', flexShrink:0 },
  actBtn:  { background:'#fff', border:'1px solid #d1d5db', color:'#6b7280', fontSize:'10px', fontFamily:'monospace', padding:'3px 6px', borderRadius:'5px', cursor:'pointer', lineHeight:1, whiteSpace:'nowrap' },
  delBtn:  { background:'#fef2f2', border:'1px solid #fecaca', color:'#dc2626', fontSize:'10px', padding:'3px 6px', borderRadius:'5px', cursor:'pointer', lineHeight:1 },
  overlay: { position:'fixed', inset:0, background:'rgba(0,0,0,.4)', zIndex:200, display:'flex', alignItems:'center', justifyContent:'center' },
  modal:   { background:'#fff', border:'1px solid #e5e7eb', borderRadius:'14px', padding:'24px', width:'380px', boxShadow:'0 8px 32px rgba(0,0,0,.12)' },
  mTitle:  { fontSize:'16px', fontWeight:600, marginBottom:'16px' },
  mLabel:  { display:'block', fontSize:'12px', fontWeight:500, color:'#374151', marginBottom:5 },
  mInput:  { display:'block', width:'100%', padding:'9px 12px', marginBottom:'14px', border:'1px solid #d1d5db', borderRadius:'8px', fontSize:'14px', outline:'none', boxSizing:'border-box', color:'#111' },
  mFooter: { display:'flex', justifyContent:'flex-end', gap:'8px', marginTop:'8px' },
  mCancel: { padding:'8px 16px', background:'#f3f4f6', border:'1px solid #e5e7eb', borderRadius:'8px', cursor:'pointer', fontSize:'13px' },
  mSubmit: { padding:'8px 16px', background:'#4f46e5', color:'#fff', border:'none', borderRadius:'8px', cursor:'pointer', fontSize:'13px', fontWeight:500 },
}

export default function Board() {
  const { id }              = useParams()
  const navigate            = useNavigate()
  const [tasks, setTasks]   = useState([])
  const [modal, setModal]   = useState(false)
  const [title, setTitle]   = useState('')
  const [priority, setPri]  = useState('medium')

  useEffect(() => {
    api.get(`/api/tasks/?project=${id}`)
       .then(r => setTasks(r.data.results ?? r.data))
  }, [id])

  const { sendUpdate } = useWebSocket(id, updated => {
    setTasks(prev => prev.map(t => t.id === updated.id ? updated : t))
  })

  const createTask = async e => {
    e.preventDefault()
    if (!title.trim()) return
    const { data } = await api.post('/api/tasks/', { title, project: id, status:'todo', priority })
    setTasks(t => [data, ...t])
    setTitle(''); setPri('medium'); setModal(false)
  }

  const moveTask = (task, newStatus) => {
    setTasks(prev => prev.map(t => t.id === task.id ? {...t, status: newStatus} : t))
    sendUpdate(task.id, { status: newStatus })
  }

  const deleteTask = async taskId => {
    await api.delete(`/api/tasks/${taskId}/`)
    setTasks(t => t.filter(t => t.id !== taskId))
  }

  return (
    <>
      <nav style={s.nav}>
        <div style={s.logo}><div style={s.logoBadge}>✓</div> TaskManager</div>
        <div style={s.navR}>
          <span style={s.wsDot}></span> Live sync
        </div>
      </nav>
      <div style={s.wrap}>
        <div style={s.header}>
          <button style={s.backBtn} onClick={() => navigate('/')}>← Projects</button>
          <h2 style={s.title}>Task Board</h2>
          <button style={s.addBtn} onClick={() => setModal(true)}>+ Add Task</button>
        </div>
        <div style={s.board}>
          {COLUMNS.map(col => {
            const colTasks = tasks.filter(t => t.status === col)
            return (
              <div key={col} style={s.col}>
                <div style={s.colHead}>
                  <div style={s.colLbl}>
                    <span style={{...s.colDot, background: COL_DOT[col]}}></span>
                    {LABELS[col]}
                  </div>
                  <span style={s.colCnt}>{colTasks.length}</span>
                </div>
                <div style={s.colBody}>
                  {colTasks.map(task => (
                    <div key={task.id} style={s.card}>
                      <div style={s.taskTtl}>{task.title}</div>
                      <div style={s.footer}>
                        <span style={{...s.badge, ...PRI_CLR[task.priority] ?? {}}}>{task.priority}</span>
                        <div style={s.actions}>
                          {MOVE_LABELS[task.status].map(([st, lbl]) => (
                            <button key={st} style={s.actBtn} onClick={() => moveTask(task, st)}
                              title={LABELS[st]}>{lbl}</button>
                          ))}
                          <button style={s.delBtn} onClick={() => deleteTask(task.id)} title="Delete">✕</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {modal && (
        <div style={s.overlay} onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div style={s.modal}>
            <div style={s.mTitle}>New Task</div>
            <form onSubmit={createTask}>
              <label style={s.mLabel}>Title</label>
              <input style={s.mInput} placeholder="Task title..." value={title}
                onChange={e => setTitle(e.target.value)} autoFocus />
              <label style={s.mLabel}>Priority</label>
              <select style={s.mInput} value={priority} onChange={e => setPri(e.target.value)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
              <div style={s.mFooter}>
                <button type="button" style={s.mCancel} onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" style={s.mSubmit}>Add Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
