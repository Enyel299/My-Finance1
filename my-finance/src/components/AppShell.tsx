import { NavLink, Outlet } from 'react-router-dom'
import { Calculator, ArrowLeftRight, BarChart3, LayoutDashboard, Settings, Target, Wallet, type LucideIcon } from 'lucide-react'
import { Logo } from './Logo'
import { ThemeToggle } from './ThemeToggle'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

export const NAV: NavItem[] = [
  { to: '/', label: 'Inicio', icon: LayoutDashboard },
  { to: '/movimientos', label: 'Movimientos', icon: ArrowLeftRight },
  { to: '/cuentas', label: 'Cuentas', icon: Wallet },
  { to: '/objetivos', label: 'Objetivos', icon: Target },
  { to: '/estadisticas', label: 'Estadísticas', icon: BarChart3 },
  { to: '/calculadora', label: 'Calculadora', icon: Calculator },
  { to: '/configuracion', label: 'Configuración', icon: Settings },
]

export function AppShell() {
  return (
    <div className="flex min-h-full">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-surface px-4 py-6 md:flex">
        <div className="px-2 pb-8">
          <Logo />
        </div>
        <nav aria-label="Principal" className="flex flex-1 flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex min-h-[44px] items-center gap-3 rounded-field px-3 text-sm font-semibold transition-colors ${
                  isActive ? 'bg-brand text-brand-ink' : 'text-muted hover:bg-raised hover:text-ink'
                }`
              }
            >
              <Icon size={20} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="px-2">
          <ThemeToggle />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="pt-safe sticky top-0 z-10 flex items-center justify-between border-b border-line bg-canvas/90 px-4 py-3 backdrop-blur md:hidden">
          <Logo size={30} />
          <ThemeToggle />
        </header>
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-28 pt-6 md:px-10 md:pb-12 md:pt-10">
          <Outlet />
        </main>
      </div>

      <nav
        aria-label="Principal"
        className="pb-safe fixed inset-x-0 bottom-0 z-20 flex justify-around border-t border-line bg-surface/95 px-1 pt-1.5 backdrop-blur md:hidden"
      >
        {NAV.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            aria-label={label}
            className={({ isActive }) =>
              `flex min-h-[52px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-field text-[10px] font-semibold ${
                isActive ? 'text-brand' : 'text-muted'
              }`
            }
          >
            <Icon size={22} />
            <span className="max-w-full truncate">{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
