export async function loadData() {
  const [teams, matches, stats, weights] = await Promise.all([
    fetch('./src/data/teams.json').then((r) => r.json()),
    fetch('./src/data/matches.json').then((r) => r.json()),
    fetch('./src/data/teamStats.json').then((r) => r.json()),
    fetch('./src/data/predictionWeights.json').then((r) => r.json())
  ]);

  return { teams, matches, stats, weights };
}

export function byId(items) {
  return Object.fromEntries(items.map((item) => [item.id, item]));
}
