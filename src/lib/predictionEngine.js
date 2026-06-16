const TEAM_LABELS = {
  argentina: 'Argentina', austria: 'Austria', france: 'France', senegal: 'Senegal', spain: 'Spain', uruguay: 'Uruguay', brazil: 'Brazil', germany: 'Germany'
};

export function poissonProbability(lambda, goals) {
  if (lambda <= 0) return goals === 0 ? 1 : 0;
  return (Math.exp(-lambda) * Math.pow(lambda, goals)) / factorial(goals);
}

function factorial(n) {
  return n <= 1 ? 1 : n * factorial(n - 1);
}

function formScore(form = []) {
  if (!form.length) return 0.5;
  const points = form.reduce((acc, result) => acc + (result === 'W' ? 1 : result === 'D' ? 0.5 : 0), 0);
  return points / form.length;
}

function phaseMultiplier(context) {
  const value = String(context || 'group').toLowerCase();
  if (value.includes('final')) return 0.92;
  if (value.includes('semi') || value.includes('quarter') || value.includes('knockout') || value.includes('octavos')) return 0.96;
  return 1;
}

function teamPower(team, opponent, weights, context) {
  const elo = (team.elo - opponent.elo) / 450;
  const fifa = (opponent.fifaRank - team.fifaRank) / 80;
  const form = formScore(team.recentForm) - 0.5;
  const attack = (team.attackStrength - 70) / 35;
  const defense = (team.defenseStrength - 70) / 40;
  const injuries = -(team.injuriesImpact || 0) / 100;
  const phase = phaseMultiplier(context) - 1;

  return (
    elo * weights.elo +
    fifa * weights.fifaRank +
    form * weights.recentForm +
    attack * weights.attack +
    defense * weights.defense +
    injuries * weights.injuries +
    phase * weights.phaseContext
  );
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function roundPercent(value) {
  return Math.round(value * 100);
}

export function calculatePrediction(homeStats, awayStats, weights, context = 'group') {
  const homePower = teamPower(homeStats, awayStats, weights, context);
  const awayPower = teamPower(awayStats, homeStats, weights, context);
  const contextMultiplier = phaseMultiplier(context);

  const homeXg = clamp((weights.baseGoals + homeStats.goalsForAvg * 0.34 - awayStats.goalsAgainstAvg * 0.14 + homePower) * contextMultiplier, 0.25, 3.8);
  const awayXg = clamp((weights.baseGoals + awayStats.goalsForAvg * 0.34 - homeStats.goalsAgainstAvg * 0.14 + awayPower) * contextMultiplier, 0.25, 3.8);

  let homeWin = 0;
  let draw = 0;
  let awayWin = 0;
  let bestScore = { home: 0, away: 0, probability: 0 };

  for (let h = 0; h <= weights.maxGoalsEvaluated; h += 1) {
    for (let a = 0; a <= weights.maxGoalsEvaluated; a += 1) {
      const probability = poissonProbability(homeXg, h) * poissonProbability(awayXg, a);
      if (h > a) homeWin += probability;
      else if (h === a) draw += probability;
      else awayWin += probability;
      if (probability > bestScore.probability) bestScore = { home: h, away: a, probability };
    }
  }

  const rawTotal = homeWin + draw + awayWin;
  let probabilities = {
    home: roundPercent(homeWin / rawTotal),
    draw: roundPercent(draw / rawTotal),
    away: roundPercent(awayWin / rawTotal)
  };
  const drift = 100 - (probabilities.home + probabilities.draw + probabilities.away);
  probabilities.home += drift;

  const winner = probabilities.home >= probabilities.away && probabilities.home >= probabilities.draw
    ? homeStats.teamId
    : probabilities.away >= probabilities.draw
      ? awayStats.teamId
      : 'draw';

  const edge = Math.max(probabilities.home, probabilities.away) - Math.min(probabilities.home, probabilities.away);
  const confidence = edge >= 28 ? { label: 'Alta', tone: 'high' } : edge >= 12 ? { label: 'Media', tone: 'medium' } : { label: 'Baja', tone: 'low' };
  const homeName = TEAM_LABELS[homeStats.teamId] || homeStats.teamId;
  const awayName = TEAM_LABELS[awayStats.teamId] || awayStats.teamId;
  const conservativePick = confidence.label === 'Alta'
    ? `${winner === homeStats.teamId ? homeName : winner === awayStats.teamId ? awayName : 'empate'} o empate protegido`
    : `Marcador bajo: ${bestScore.home}-${bestScore.away} / empate como cobertura`;

  return {
    expectedGoals: { home: Number(homeXg.toFixed(2)), away: Number(awayXg.toFixed(2)) },
    probabilities,
    suggestedScore: `${bestScore.home}-${bestScore.away}`,
    winner,
    confidence,
    conservativePick,
    explanation: `El cálculo combina Elo, ranking FIFA, forma reciente, ataque, defensa, goles promedio y bajas. ${homeName} proyecta ${homeXg.toFixed(2)} xG contra ${awayName} con ${awayXg.toFixed(2)} xG; el contexto ${context} ajusta el ritmo esperado.`
  };
}
