import { useState } from 'react'
import './App.css'
import { Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import UserManagement from './pages/Admin/UserManagement'
import MainDashboard from './components/MainDashboard'


function App() {
  const [count, setCount] = useState(0)

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path='/admin-maindashboard' element={<MainDashboard />} />
      <Route path='/admin-usermanagement' element={<UserManagement />} />
    </Routes>
  )
}

export default App
