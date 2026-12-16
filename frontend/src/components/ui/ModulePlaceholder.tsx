import { useI8nConverter } from "@/lib/i8n/hooks/useI8nConverter"
import type { LocalMessage } from "@/lib/i8n/lang/fr"

interface ModulePlaceholderProps {
  titleId: LocalMessage
  descriptionId: LocalMessage
}

export function ModulePlaceholder({
  titleId,
  descriptionId,
}: ModulePlaceholderProps) {
  const { formatMessage } = useI8nConverter()

  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-semibold tracking-tight">
        {formatMessage({ id: titleId })}
      </h1>

      <p className="text-sm text-muted-foreground">
        {formatMessage({ id: descriptionId })}
      </p>
    </section>
  )
}