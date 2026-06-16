import { normalize } from './dateUtils.js';

export function searchEverything(query, { teams, matches, teamsById }) {
  const q = normalize(query);
  if (!q) return { teams: [], matches: [] };

  const foundTeams = teams.filter((team) => {
    return [team.name, team.group, team.confederation, team.bestWorldCup].some((value) => normalize(value).includes(q));
  });

  const foundMatches = matches.filter((match) => {
    const home = teamsById[match.homeTeamId];
    const away = teamsById[match.awayTeamId];
    const haystack = [
      home?.name,
      away?.name,
      `${home?.name} vs ${away?.name}`,
      `Grupo ${match.group}`,
      match.group,
      match.phase,
      match.date,
      match.venue
    ].join(' ');
    return normalize(haystack).includes(q);
  });

  return { teams: foundTeams, matches: foundMatches };
}
