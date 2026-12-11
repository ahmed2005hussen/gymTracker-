import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from './lib/auth'
import { ToastProvider, useTheme } from './lib/ui-state'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import { WorkoutDayDetail, WorkoutPlanDetail, WorkoutPlans } from './pages/Workouts'
import { DietPlanDetail, DietPlans } from './pages/Diet'
import Supplements from './pages/Supplements'
import Profile from './pages/Profile'

function AppRoutes() {
  const { user } = useAuth()
  useTheme()
  if (!user) return <Login />
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="workouts" element={<WorkoutPlans />} />
        <Route path="workouts/:planId" element={<WorkoutPlanDetail />} />
        <Route path="workouts/:planId/days/:dayId" element={<WorkoutDayDetail />} />
        <Route path="diet" element={<DietPlans />} />
        <Route path="diet/:dietId" element={<DietPlanDetail />} />
        <Route path="supplements" element={<Supplements />} />
        <Route path="profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  )
}
