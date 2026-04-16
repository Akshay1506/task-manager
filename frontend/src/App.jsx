import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Board from './pages/Board'

const PrivateRoute = ({ children }) =>
  localStorage.getItem('access') ? children : <Navigate to="/login" />

export default function App() {
  return (
    <Routes>
      <Route path="/login"      element={<Login />} />
      <Route path="/register"   element={<Register />} />
      <Route path="/"           element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/board/:id"  element={<PrivateRoute><Board /></PrivateRoute>} />
    </Routes>
  )
}
