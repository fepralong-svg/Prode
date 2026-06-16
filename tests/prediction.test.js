import test from 'node:test';
import assert from 'node:assert/strict';
import { calculatePrediction, poissonProbability } from '../src/lib/predictionEngine.js';

const argentina = {
  teamId: 'argentina',
  elo: 2140,
  fifaRank: 2,
  recentForm: ['W', 'W', 'D', 'W', 'W'],
  goalsForAvg: 2.1,
  goalsAgainstAvg: 0.7,
  attackStrength: 92,
  defenseStrength: 88,
  injuriesImpact: 4
};

const austria = {
  teamId: 'austria',
  elo: 1840,
  fifaRank: 25,
  recentForm: ['W', 'D', 'W', 'L', 'W'],
  goalsForAvg: 1.5,
  goalsAgainstAvg: 1.1,
  attackStrength: 78,
  defenseStrength: 75,
  injuriesImpact: 8
};

const weights = {
  elo: 0.34,
  fifaRank: 0.16,
  recentForm: 0.16,
  attack: 0.14,
  defense: 0.12,
  injuries: 0.05,
  phaseContext: 0.03,
  baseGoals: 1.25,
  maxGoalsEvaluated: 6
};

test('poissonProbability returns a stable probability for a score count', () => {
  assert.equal(Number(poissonProbability(1.4, 2).toFixed(4)), 0.2417);
});

test('calculatePrediction favors the stronger team with probabilities that sum to 100', () => {
  const prediction = calculatePrediction(argentina, austria, weights, 'group');
  const total = prediction.probabilities.home + prediction.probabilities.draw + prediction.probabilities.away;

  assert.equal(total, 100);
  assert.equal(prediction.winner, 'argentina');
  assert.ok(prediction.expectedGoals.home > prediction.expectedGoals.away);
  assert.match(prediction.explanation, /Elo|forma|ataque|defensa/);
});

test('calculatePrediction produces a conservative prode alternative', () => {
  const prediction = calculatePrediction(argentina, austria, weights, 'group');
  assert.match(prediction.conservativePick, /Argentina|empate|Austria/i);
  assert.ok(['Alta', 'Media', 'Baja'].includes(prediction.confidence.label));
});
