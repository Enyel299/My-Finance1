import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'
import { Button, Field, Notice } from '../components/ui'
import { useAuth } from '../context/AuthContext'

export default function Register() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pendingEmail, setPendingEmail] = useState(false)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    if (password.length < 8) return setError('La contraseña debe tener al menos 8 caracteres.')
    if (password !== confirm) return setError('Las contraseñas no coinciden.')
    setBusy(true)
    const result = await signUp(email.trim(), password, name.trim())
    setBusy(false)
    if (result.error) return setError(result.error)
    if (result.needsConfirmation) setPendingEmail(true)
    else navigate('/', { replace: true })
  }

  if (pendingEmail) {
    return (
      <AuthLayout title="Revisa tu correo" subtitle={`Enviamos un enlace de confirmación a ${email.trim()}.`}>
        <Notice tone="success">Confirma tu correo y luego inicia sesión.</Notice>
        <Link to="/login" className="mt-6 inline-block text-sm font-semibold text-brand">
          Ir a iniciar sesión
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Crea tu cuenta" subtitle="Tus datos se guardan de forma segura y se sincronizan entre tus dispositivos.">
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Nombre" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} />
        <Field label="Correo electrónico" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Contraseña" type="password" autoComplete="new-password" required hint="Mínimo 8 caracteres." value={password} onChange={(e) => setPassword(e.target.value)} />
        <Field label="Repite la contraseña" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        {error && <Notice tone="error">{error}</Notice>}
        <Button type="submit" loading={busy} className="w-full">
          Crear cuenta
        </Button>
      </form>
      <p className="mt-6 text-sm text-muted">
        ¿Ya tienes cuenta?{' '}
        <Link to="/login" className="font-semibold text-brand">
          Iniciar sesión
        </Link>
      </p>
    </AuthLayout>
  )
}
