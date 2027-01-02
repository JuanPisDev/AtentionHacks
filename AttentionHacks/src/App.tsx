import {RouteSkeleton} from './components/Skeleton'
import {lazy,Suspense} from 'react'
import {PublicAchievement} from './components/GoalHistory'
import { Navigate, Routes, Route } from 'react-router-dom'
import './App.css'
import Auth from './pages/Auth.jsx'

const Planner = lazy(()=>import('./pages/Planner.jsx'))
const Boards = lazy(()=>import('./pages/Boards.jsx'))
const Profile = lazy(()=>import('./pages/Profile.jsx'))
const Home = lazy(()=>import('./pages/Home.jsx'))
const Alarms = lazy(()=>import('./pages/Alarms.jsx'))
const Kanban = lazy(()=>import('./pages/Kanban.jsx'))
const Meditation = lazy(()=>import('./pages/Meditation.jsx'))
const Pomodoro = lazy(()=>import('./pages/Pomodoro.jsx'))
const ProtectedRoute = lazy(()=>import('./components/ProtectedRoute.jsx'))

function App() {

  return (
    <Suspense fallback={<RouteSkeleton shell/>}>
    <Routes>

      <Route path="/logros/:token" element={<PublicAchievement/>}/>
      <Route path="/auth/confirmacion" element={<Auth />}/>
      <Route path="/auth" element={<Auth />}/>

      <Route element={<ProtectedRoute/>}>
        <Route path="/" element={<Home />} />
        <Route path="/calendario" element={<Planner />} />
        <Route path="/metas" element={<Home collection />} />
        <Route path="/perfil" element={<Profile />} />
        <Route path="/pomodoro" element={<Pomodoro />} />
        <Route path="/alarms" element={<Alarms />} />
        <Route path="/kanban" element={<Boards />} />
        <Route path="/kanban/:boardId" element={<Kanban />} />
        <Route path='/meditation' element={<Meditation />}/>
      </Route>
    <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
    </Suspense>

    
  )
}

export default App
