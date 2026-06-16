import { formatDate } from '../lib/dateUtils.js';

export function MatchCard(match, teamsById) {
  const home = teamsById[match.homeTeamId];
  const away = teamsById[match.awayTeamId];
  const status = match.status === 'finished' ? `Final ${match.score || ''}` : 'Programado';
  return `
    <article class="match-card" data-match-id="${match.id}">
      <div class="match-card-main">
        <div class="team-line"><span class="flag">${home.flag}</span><strong>${home.name}</strong></div>
        <span class="versus">vs</span>
        <div class="team-line"><span class="flag">${away.flag}</span><strong>${away.name}</strong></div>
      </div>
      <div class="match-card-meta">
        <span>${formatDate(match.date)} · ${match.time}</span>
        <span>Grupo ${match.group} · ${match.phase}</span>
        <span>${match.venue}</span>
      </div>
      <div class="match-card-actions">
        <span class="status ${match.status}">${status}</span>
        <button class="ghost-button" data-action="predict" data-match-id="${match.id}">Predecir</button>
      </div>
    </article>
  `;
}

export function MatchListByDate(matches, teamsById) {
  const dates = Object.keys(matches).sort();
  return dates.map((date) => `
    <section class="date-section">
      <h3>${formatDate(date)}</h3>
      <div class="match-list">${matches[date].map((match) => MatchCard(match, teamsById)).join('')}</div>
    </section>
  `).join('');
}
