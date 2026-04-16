import { useState } from 'react'
import './App.css'
import { Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Register from './pages/Register'
import Telemedicine from "./pages/Telemedicine";
import UserManagement from './pages/Admin/UserManagement'
import MainDashboard from './components/MainDashboard'
import SymptomChecker from './components/SymptomChecker'

function App() {
  
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path='/admin-maindashboard' element={<MainDashboard />} />
      <Route path='/admin-usermanagement' element={<UserManagement />} />
      <Route path="/telemedicine" element={<Telemedicine />} />
      <Route path="/symptom-checker" element={<SymptomChecker />} />
    </Routes>
  )
}

export default App
