import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'
import { Button, Field, Notice } from '../components/ui'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const result = await signIn(email.trim(), password)
    setBusy(false)
    if (result.error) setError(result.error)
    else navigate('/', { replace: true })
  }

  return (
    <AuthLayout title="Inicia sesión" subtitle="Accede a tus finanzas desde cualquier dispositivo.">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Correo electrónico" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Contraseña" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" loading={busy} className="w-full">
          Iniciar sesión
        </Button>
      </form>
      <div className="mt-6 flex flex-col gap-2 text-sm">
        <Link to="/recuperar" className="font-semibold text-brand">
          Olvidé mi contraseña
        </Link>
        <p className="text-muted">
          ¿No tienes cuenta?{' '}
          <Link to="/registro" className="font-semibold text-brand">
            Crear cuenta
          </Link>
        </p>
      </div>
    </AuthLayout>
  )
}
