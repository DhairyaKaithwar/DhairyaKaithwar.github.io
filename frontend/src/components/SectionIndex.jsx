// "01 — MY STORY": a mono index label. Words come from the site's own section names.
export const SectionIndex = ({ n, label, testId, className = "" }) => (
  <span className={`mono section-index ${className}`} data-scramble data-testid={testId}>
    {`${n} — ${label}`}
  </span>
);
