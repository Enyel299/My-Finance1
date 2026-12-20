import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react'
import { Button } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { useTheme, type ThemeChoice } from '../context/ThemeContext'

const OPTIONS: Array<{ value: ThemeChoice; label: string; icon: LucideIcon }> = [
  { value: 'light', label: 'Claro', icon: Sun },
  { value: 'dark', label: 'Oscuro', icon: Moon },
  { value: 'system', label: 'Sistema', icon: Monitor },
]

export default function Settings() {
  const { user, signOut } = useAuth()
  const { choice, setChoice } = useTheme()

  return (
    <section className="space-y-8">
      <h1 className="text-3xl font-extrabold tracking-tight">Configuración</h1>

      <div className="rounded-card border border-line bg-surface p-6">
        <h2 className="text-lg font-bold">Apariencia</h2>
        <p className="mb-4 text-sm text-muted">Elige cómo quieres ver My Finance en este dispositivo.</p>
        <div role="radiogroup" aria-label="Tema" className="grid grid-cols-3 gap-2">
          {OPTIONS.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={choice === value}
              onClick={() => setChoice(value)}
              className={`flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-field border text-sm font-semibold transition-colors ${
                choice === value ? 'border-brand bg-brand/10 text-brand' : 'border-line text-muted hover:bg-raised'
              }`}
            >
              <Icon size={20} />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-card border border-line bg-surface p-6">
        <h2 className="text-lg font-bold">Cuenta</h2>
        <p className="mb-4 mt-1 text-sm text-muted">{user?.email}</p>
        <Button variant="quiet" onClick={() => void signOut()}>
          Cerrar sesión
        </Button>
      </div>
    </section>
  )
}
