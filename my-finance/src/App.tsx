import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ArrowLeftRight, BarChart3, Calculator, LayoutDashboard, Target, Wallet } from 'lucide-react'
import { AppShell } from './components/AppShell'
import { useAuth } from './context/AuthContext'
import { isSupabaseConfigured } from './lib/supabase'
import ForgotPassword from './pages/ForgotPassword'
import Login from './pages/Login'
import NotConfigured from './pages/NotConfigured'
import Placeholder from './pages/Placeholder'
import Register from './pages/Register'
import Settings from './pages/Settings'

function RequireAuth({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) return <div className="p-8 text-sm text-muted">Cargando…</div>
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />
  return children
}

function GuestOnly({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="p-8 text-sm text-muted">Cargando…</div>
  return user ? <Navigate to="/" replace /> : children
}

export default function App() {
  if (!isSupabaseConfigured) return <NotConfigured />

  return (
    <Routes>
      <Route path="/login" element={<GuestOnly><Login /></GuestOnly>} />
      <Route path="/registro" element={<GuestOnly><Register /></GuestOnly>} />
      <Route path="/recuperar" element={<GuestOnly><ForgotPassword /></GuestOnly>} />
      <Route element={<RequireAuth><AppShell /></RequireAuth>}>
        <Route index element={<Placeholder title="Inicio" icon={LayoutDashboard} description="Aquí verás tu balance total en RD$, ingresos, gastos y el resumen del mes." stage="Disponible cuando existan cuentas y movimientos (Etapas 3 y 4)." />} />
        <Route path="movimientos" element={<Placeholder title="Movimientos" icon={ArrowLeftRight} description="Registra ingresos, gastos y transferencias, con búsqueda y filtros." stage="Etapa 4." />} />
        <Route path="cuentas" element={<Placeholder title="Cuentas" icon={Wallet} description="Crea cuentas en DOP, USD o EUR: efectivo, bancos, ahorros y tarjetas." stage="Etapa 3." />} />
        <Route path="objetivos" element={<Placeholder title="Objetivos" icon={Target} description="Define metas de ahorro y sigue tu progreso." stage="Etapa 6." />} />
        <Route path="estadisticas" element={<Placeholder title="Estadísticas" icon={BarChart3} description="Gráficos y análisis de tus gastos por categoría." stage="Etapa 7." />} />
        <Route path="calculadora" element={<Placeholder title="Calculadora" icon={Calculator} description="Calculadora y conversor de divisas con tasas actualizadas." stage="Etapa 5." />} />
        <Route path="configuracion" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
