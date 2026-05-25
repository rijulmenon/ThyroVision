import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import SymptomChecker from './pages/SymptomChecker'
import BloodReport from './pages/BloodReport'
import Dashboard from './pages/Dashboard'
import History from './pages/History'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="symptoms" element={<SymptomChecker />} />
        <Route path="blood-report" element={<BloodReport />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="history" element={<History />} />
      </Route>
    </Routes>
  )
}
