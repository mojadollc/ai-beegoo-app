import { Fragment } from 'react'

/**
 * Renders a plain-text product description with formatting:
 * - Blank lines = paragraph / section break
 * - ALL CAPS lines = section heading
 * - Lines starting with • or - = bullet list items
 * - Everything else = paragraph text
 */
export function RichDescription({
  text,
  className = '',
  clamp,
}: {
  text: string
  className?: string
  clamp?: boolean
}) {
  if (!text?.trim()) return null

  // Split into blocks by blank lines
  const blocks = text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean)

  if (clamp) {
    // Simple clamped version — just show first paragraph, no formatting
    const first = blocks[0] ?? ''
    return (
      <p className={`line-clamp-3 text-[0.85rem] leading-relaxed text-muted-foreground ${className}`}>
        {first}
      </p>
    )
  }

  return (
    <div className={`space-y-3 text-[0.9rem] leading-relaxed text-muted-foreground ${className}`}>
      {blocks.map((block, bi) => {
        const lines = block.split('\n').map((l) => l.trim()).filter(Boolean)
        if (lines.length === 0) return null

        const firstLine = lines[0]

        // ALL CAPS heading (e.g. "WHAT YOU GET")
        const isHeading = /^[A-Z][A-Z\s'&,]+$/.test(firstLine) && firstLine.length < 60
        if (isHeading) {
          const bulletLines = lines.slice(1).filter((l) => l.startsWith('•') || l.startsWith('-'))
          const otherLines = lines.slice(1).filter((l) => !l.startsWith('•') && !l.startsWith('-'))
          return (
            <div key={bi}>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-ink/60 mb-1.5">
                {firstLine}
              </p>
              {bulletLines.length > 0 && (
                <ul className="space-y-1">
                  {bulletLines.map((line, li) => (
                    <li key={li} className="flex items-start gap-2">
                      <span className="mt-[0.35em] size-1.5 shrink-0 rounded-full bg-primary/60" aria-hidden />
                      <span>{line.replace(/^[•\-]\s*/, '')}</span>
                    </li>
                  ))}
                </ul>
              )}
              {otherLines.map((line, li) => (
                <p key={li} className="mt-1">{line}</p>
              ))}
            </div>
          )
        }

        // Pure bullet block
        const allBullets = lines.every((l) => l.startsWith('•') || l.startsWith('-'))
        if (allBullets) {
          return (
            <ul key={bi} className="space-y-1">
              {lines.map((line, li) => (
                <li key={li} className="flex items-start gap-2">
                  <span className="mt-[0.35em] size-1.5 shrink-0 rounded-full bg-primary/60" aria-hidden />
                  <span>{line.replace(/^[•\-]\s*/, '')}</span>
                </li>
              ))}
            </ul>
          )
        }

        // Mixed lines — render each line, bullets inline
        return (
          <div key={bi} className="space-y-1">
            {lines.map((line, li) => {
              if (line.startsWith('•') || line.startsWith('-')) {
                return (
                  <div key={li} className="flex items-start gap-2">
                    <span className="mt-[0.35em] size-1.5 shrink-0 rounded-full bg-primary/60" aria-hidden />
                    <span>{line.replace(/^[•\-]\s*/, '')}</span>
                  </div>
                )
              }
              return <p key={li}>{line}</p>
            })}
          </div>
        )
      })}
    </div>
  )
}
