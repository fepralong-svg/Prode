import { ConfidenceBadge, ProbabilityBar } from './ui.js';

export function TeamComparisonMini(home, away, homeStats, awayStats) {
  return `
    <div class="comparison">
      ${metric('Ranking FIFA', home.fifaRank, away.fifaRank, true)}
      ${metric('Elo estimado', homeStats.elo, awayStats.elo)}
      ${metric('Goles a favor', homeStats.goalsForAvg, awayStats.goalsForAvg)}
      ${metric('Goles en contra', homeStats.goalsAgainstAvg, awayStats.goalsAgainstAvg, true)}
      ${metric('Ataque', homeStats.attackStrength, awayStats.attackStrength)}
      ${metric('Defensa', homeStats.defenseStrength, awayStats.defenseStrength)}
    </div>
  `;
}

function metric(label, a, b, lowerIsBetter = false) {
  const aGood = lowerIsBetter ? a <= b : a >= b;
  const bGood = lowerIsBetter ? b <= a : b >= a;
  return `
    <div class="metric-row">
      <strong class="${aGood ? 'metric-win' : ''}">${a}</strong>
      <span>${label}</span>
      <strong class="${bGood ? 'metric-win' : ''}">${b}</strong>
    </div>
  `;
}

export function PredictionPanel(prediction, home, away) {
  const winnerLabel = prediction.winner === 'draw'
    ? 'Empate'
    : prediction.winner === home.id
      ? home.name
      : away.name;

  return `
    <section class="prediction-panel">
      <div class="prediction-score">
        <span>Marcador sugerido</span>
        <strong>${prediction.suggestedScore}</strong>
        <small>Ganador probable: ${winnerLabel}</small>
      </div>
      <div class="prediction-grid">
        <div>
          ${ProbabilityBar(home.name, prediction.probabilities.home, 'green')}
          ${ProbabilityBar('Empate', prediction.probabilities.draw, 'amber')}
          ${ProbabilityBar(away.name, prediction.probabilities.away, 'red')}
        </div>
        <div class="prediction-copy">
          <div>Nivel de confianza ${ConfidenceBadge(prediction.confidence)}</div>
          <p>${prediction.explanation}</p>
          <p><strong>Alternativa conservadora:</strong> ${prediction.conservativePick}</p>
          <p><strong>xG:</strong> ${home.name} ${prediction.expectedGoals.home} · ${away.name} ${prediction.expectedGoals.away}</p>
        </div>
      </div>
    </section>
  `;
}
