export default function NotConfigured() {
  return (
    <div className="flex min-h-full items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg rounded-card border border-line bg-surface p-8">
        <h1 className="text-2xl font-extrabold tracking-tight">Falta conectar Supabase</h1>
        <p className="mt-2 text-sm text-muted">
          La app no encuentra las claves de tu proyecto. Copia <code className="rounded bg-raised px-1.5 py-0.5">.env.example</code> como{' '}
          <code className="rounded bg-raised px-1.5 py-0.5">.env.local</code>, completa <code className="rounded bg-raised px-1.5 py-0.5">VITE_SUPABASE_URL</code> y{' '}
          <code className="rounded bg-raised px-1.5 py-0.5">VITE_SUPABASE_ANON_KEY</code>, y reinicia el servidor.
        </p>
      </div>
    </div>
  )
}
