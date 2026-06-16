import { loadData, byId } from './lib/dataLoader.js';
import { addDaysIso, groupMatchesByDate, todayIso, formatDate } from './lib/dateUtils.js';
import { searchEverything } from './lib/search.js';
import { calculatePrediction } from './lib/predictionEngine.js';
import { MatchListByDate, MatchCard } from './components/matches.js';
import { EmptyState } from './components/ui.js';
import { PredictionPanel, TeamComparisonMini } from './components/prediction.js';

const state = {
  data: null,
  selectedMatchId: null,
  filter: 'all',
  group: 'all',
  phase: 'all',
  query: '',
  manualHome: 'argentina',
  manualAway: 'austria',
  manualContext: 'group'
};

const app = document.querySelector('#app');
const TODAY = todayIso();

loadData().then((data) => {
  state.data = { ...data, teamsById: byId(data.teams) };
  render();
});

function render() {
  const { teams, matches, teamsById } = state.data;
  const selectedMatch = matches.find((match) => match.id === state.selectedMatchId) || upcoming(matches)[0];
  const filtered = filterMatches(matches);
  const todayMatches = matches.filter((match) => match.date === TODAY);
  const nextMatches = upcoming(matches).slice(0, 4);
  const grouped = groupMatchesByDate(filtered);
  const searchResults = searchEverything(state.query, state.data);

  app.innerHTML = `
    <header class="hero">
      <nav class="topbar">
        <div class="brand"><span>⚽</span><strong>Mi PRODE 2026</strong></div>
        <div class="today-pill">${formatDate(TODAY)}</div>
      </nav>
      <section class="hero-grid">
        <div class="hero-copy">
          <h1>Tu dashboard personal del Mundial para jugar el prode.</h1>
          <p>Fixture por fecha, búsqueda rápida y predicciones explicables con datos locales editables.</p>
          <div class="search-box">
            <span>🔎</span>
            <input id="main-search" value="${escapeHtml(state.query)}" placeholder="Argentina, Argentina vs Austria, Grupo J, 16 de junio, final..." />
          </div>
          <div class="quick-actions">
            <button data-scroll="fixture">Ver todos los partidos</button>
            <button data-scroll="manual">Predicción manual</button>
          </div>
        </div>
        <aside class="today-card">
          <span class="section-kicker">Partidos de hoy</span>
          ${todayMatches.length ? todayMatches.map((match) => MatchCard(match, teamsById)).join('') : EmptyState('No hay partidos cargados para hoy. Revisá matches.json.')}
        </aside>
      </section>
    </header>

    <main>
      ${state.query ? renderSearchResults(searchResults) : ''}
      <section class="panel" id="next">
        <div class="section-heading"><span>Próximos partidos</span><strong>${nextMatches.length} próximos</strong></div>
        <div class="compact-grid">${nextMatches.map((match) => MatchCard(match, teamsById)).join('')}</div>
      </section>

      <section class="panel" id="fixture">
        <div class="section-heading"><span>Fixture por fecha</span><strong>Ordenado cronológicamente</strong></div>
        ${renderFilters(teams)}
        ${Object.keys(grouped).length ? MatchListByDate(grouped, teamsById) : EmptyState('No hay partidos para esos filtros.')}
      </section>

      <section class="panel match-detail">
        <div class="section-heading"><span>Vista de partido</span><strong>${selectedMatch ? 'Lista para calcular' : 'Sin partido seleccionado'}</strong></div>
        ${selectedMatch ? renderMatchDetail(selectedMatch) : EmptyState('Elegí un partido para ver el detalle.')}
      </section>

      <section class="panel" id="manual">
        <div class="section-heading"><span>Predicción manual</span><strong>Cualquier cruce posible</strong></div>
        ${renderManualForm(teams)}
      </section>
    </main>
  `;

  bindEvents();
}

function upcoming(matches) {
  return [...matches].filter((match) => match.status !== 'finished').sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
}

function filterMatches(matches) {
  const tomorrow = addDaysIso(1);
  return [...matches]
    .filter((match) => {
      if (state.filter === 'today') return match.date === TODAY;
      if (state.filter === 'tomorrow') return match.date === tomorrow;
      if (state.filter === 'week') return match.date >= TODAY && match.date <= addDaysIso(7);
      return true;
    })
    .filter((match) => state.group === 'all' || match.group === state.group)
    .filter((match) => state.phase === 'all' || match.phase === state.phase)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));
}

function renderSearchResults(results) {
  const { teamsById } = state.data;
  return `
    <section class="panel search-results">
      <div class="section-heading"><span>Resultados de búsqueda</span><strong>${results.matches.length} partidos · ${results.teams.length} selecciones</strong></div>
      <div class="results-grid">
        <div>${results.matches.length ? results.matches.map((match) => MatchCard(match, teamsById)).join('') : EmptyState('No encontré partidos.')}</div>
        <div class="team-results">
          ${results.teams.length ? results.teams.map((team) => `<button class="team-result" data-team-id="${team.id}">${team.flag}<strong>${team.name}</strong><span>Grupo ${team.group}</span></button>`).join('') : EmptyState('No encontré selecciones.')}
        </div>
      </div>
    </section>
  `;
}

function renderFilters(teams) {
  const groups = [...new Set(teams.map((team) => team.group))].sort();
  return `
    <div class="filters">
      ${filterButton('all', 'Todos')}
      ${filterButton('today', 'Hoy')}
      ${filterButton('tomorrow', 'Mañana')}
      ${filterButton('week', 'Esta semana')}
      <select id="group-filter"><option value="all">Todos los grupos</option>${groups.map((group) => `<option value="${group}" ${state.group === group ? 'selected' : ''}>Grupo ${group}</option>`).join('')}</select>
      <select id="phase-filter"><option value="all">Todas las fases</option><option ${state.phase === 'Group stage' ? 'selected' : ''}>Group stage</option><option ${state.phase === 'Round of 32' ? 'selected' : ''}>Round of 32</option><option ${state.phase === 'Final' ? 'selected' : ''}>Final</option></select>
    </div>
  `;
}

function filterButton(value, label) {
  return `<button class="filter-button ${state.filter === value ? 'active' : ''}" data-filter="${value}">${label}</button>`;
}

function renderMatchDetail(match) {
  const { teamsById, stats, weights } = state.data;
  const home = teamsById[match.homeTeamId];
  const away = teamsById[match.awayTeamId];
  const prediction = calculatePrediction(stats[home.id], stats[away.id], weights, match.phase);
  return `
    <div class="detail-grid">
      <div class="team-hero"><span>${home.flag}</span><h2>${home.name}</h2><p>${stats[home.id].notes}</p></div>
      <div class="match-center"><strong>${match.time}</strong><span>${formatDate(match.date)}</span><small>Grupo ${match.group} · ${match.phase} · ${match.venue}</small><button data-action="predict" data-match-id="${match.id}">Calcular predicción</button></div>
      <div class="team-hero"><span>${away.flag}</span><h2>${away.name}</h2><p>${stats[away.id].notes}</p></div>
    </div>
    ${TeamComparisonMini(home, away, stats[home.id], stats[away.id])}
    ${PredictionPanel(prediction, home, away)}
  `;
}

function renderManualForm(teams) {
  const { teamsById, stats, weights } = state.data;
  const home = teamsById[state.manualHome];
  const away = teamsById[state.manualAway];
  const prediction = calculatePrediction(stats[home.id], stats[away.id], weights, state.manualContext);
  const options = teams.map((team) => `<option value="${team.id}">${team.flag} ${team.name}</option>`).join('');
  return `
    <div class="manual-grid">
      <form class="manual-form">
        <label>Equipo A<select id="manual-home">${options}</select></label>
        <label>Equipo B<select id="manual-away">${options}</select></label>
        <label>Fase / contexto<select id="manual-context"><option value="group">Grupo</option><option value="knockout">Octavos / eliminación</option><option value="final">Final</option></select></label>
      </form>
      <div>${PredictionPanel(prediction, home, away)}</div>
    </div>
  `;
}

function bindEvents() {
  document.querySelector('#main-search')?.addEventListener('input', (event) => {
    state.query = event.target.value;
    render();
  });
  document.querySelectorAll('[data-filter]').forEach((button) => button.addEventListener('click', () => { state.filter = button.dataset.filter; render(); }));
  document.querySelector('#group-filter')?.addEventListener('change', (event) => { state.group = event.target.value; render(); });
  document.querySelector('#phase-filter')?.addEventListener('change', (event) => { state.phase = event.target.value; render(); });
  document.querySelectorAll('[data-action="predict"], .match-card').forEach((element) => element.addEventListener('click', (event) => {
    const id = event.currentTarget.dataset.matchId;
    if (id) { state.selectedMatchId = id; state.query = ''; render(); document.querySelector('.match-detail')?.scrollIntoView({ behavior: 'smooth' }); }
  }));
  document.querySelectorAll('[data-scroll]').forEach((button) => button.addEventListener('click', () => document.querySelector(`#${button.dataset.scroll}`)?.scrollIntoView({ behavior: 'smooth' })));
  const home = document.querySelector('#manual-home');
  const away = document.querySelector('#manual-away');
  const context = document.querySelector('#manual-context');
  if (home) home.value = state.manualHome;
  if (away) away.value = state.manualAway;
  if (context) context.value = state.manualContext;
  home?.addEventListener('change', (event) => { state.manualHome = event.target.value; render(); });
  away?.addEventListener('change', (event) => { state.manualAway = event.target.value; render(); });
  context?.addEventListener('change', (event) => { state.manualContext = event.target.value; render(); });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
}
