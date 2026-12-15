interface ModulePlaceholderProps {
  title: string
  description: string
}

export function ModulePlaceholder({
  title,
  description,
}: ModulePlaceholderProps) {
  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold tracking-tight">
        {title}
      </h1>

      <p className="text-sm text-muted-foreground">
        {description}
      </p>
    </section>
  )
}