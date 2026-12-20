import type { LucideIcon } from 'lucide-react'

interface Props {
  title: string
  icon: LucideIcon
  description: string
  stage: string
}

/** Pantalla vacía honesta: no muestra cifras inventadas mientras el módulo no esté construido. */
export default function Placeholder({ title, icon: Icon, description, stage }: Props) {
  return (
    <section>
      <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
      <div className="mt-8 flex flex-col items-center rounded-card border border-dashed border-line bg-surface px-6 py-16 text-center">
        <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-raised text-brand">
          <Icon size={26} />
        </span>
        <p className="max-w-sm text-sm text-muted">{description}</p>
        <p className="mt-3 text-sm font-semibold">{stage}</p>
      </div>
    </section>
  )
}
