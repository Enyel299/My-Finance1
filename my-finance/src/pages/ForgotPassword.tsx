import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { AuthLayout } from '../components/AuthLayout'
import { Button, Field, Notice } from '../components/ui'
import { useAuth } from '../context/AuthContext'

export default function ForgotPassword() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    const result = await resetPassword(email.trim())
    setBusy(false)
    if (result.error) setError(result.error)
    else setSent(true)
  }

  return (
    <AuthLayout title="Recupera tu contraseña" subtitle="Te enviaremos un enlace para crear una nueva.">
      {sent ? (
        <Notice tone="success">Si el correo existe, recibirás el enlace en unos minutos.</Notice>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label="Correo electrónico" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          {error && <Notice tone="error">{error}</Notice>}
          <Button type="submit" loading={busy} className="w-full">
            Enviar enlace
          </Button>
        </form>
      )}
      <Link to="/login" className="mt-6 inline-block text-sm font-semibold text-brand">
        Volver a iniciar sesión
      </Link>
    </AuthLayout>
  )
}
