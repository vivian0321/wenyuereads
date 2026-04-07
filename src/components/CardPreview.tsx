import type { Card } from "@/lib/posts";

export function CardPreview({
  card,
  index,
}: {
  card: Card;
  index: number;
}) {
  return (
    <div className="border border-[var(--color-border)] rounded-lg p-6 bg-[var(--color-surface)]">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs font-medium text-[var(--color-accent)]">
          第 {index + 1} 页
        </span>
        {card.label && (
          <span className="text-xs text-[var(--color-text-secondary)]">
            {card.label}
          </span>
        )}
      </div>
      <div className="text-sm leading-[1.9] text-[var(--color-text)] whitespace-pre-line">
        {card.content}
      </div>
    </div>
  );
}
