export function ConfidenceBadge(confidence) {
  return `<span class="confidence confidence-${confidence.tone}">${confidence.label}</span>`;
}

export function ProbabilityBar(label, value, tone = 'blue') {
  return `
    <div class="prob-row">
      <div class="prob-meta"><span>${label}</span><strong>${value}%</strong></div>
      <div class="prob-track"><div class="prob-fill ${tone}" style="width:${value}%"></div></div>
    </div>
  `;
}

export function EmptyState(message) {
  return `<div class="empty-state"><strong>Sin resultados</strong><span>${message}</span></div>`;
}
