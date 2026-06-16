import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const matches = JSON.parse(fs.readFileSync(new URL('../src/data/matches.json', import.meta.url), 'utf8'));
const byId = Object.fromEntries(matches.map((match) => [match.id, match]));

test('Group J first matchday uses the verified Argentina/Algeria and Austria/Jordan pairings', () => {
  assert.equal(byId['m-arg-alg'].date, '2026-06-16');
  assert.equal(byId['m-arg-alg'].homeTeamId, 'argentina');
  assert.equal(byId['m-arg-alg'].awayTeamId, 'algeria');
  assert.equal(byId['m-arg-alg'].venue, 'Kansas City');

  assert.equal(byId['m-aut-jor'].date, '2026-06-17');
  assert.equal(byId['m-aut-jor'].homeTeamId, 'austria');
  assert.equal(byId['m-aut-jor'].awayTeamId, 'jordan');
  assert.equal(byId['m-aut-jor'].venue, 'San Francisco Bay Area');
});

test('Group H opened with the current verified results and venues', () => {
  assert.deepEqual(
    pick(byId['m-spa-cpv'], ['date', 'homeTeamId', 'awayTeamId', 'venue', 'status', 'score']),
    { date: '2026-06-15', homeTeamId: 'spain', awayTeamId: 'cape-verde', venue: 'Atlanta', status: 'finished', score: '0-0' }
  );
  assert.deepEqual(
    pick(byId['m-ksa-uru'], ['date', 'homeTeamId', 'awayTeamId', 'venue', 'status', 'score']),
    { date: '2026-06-15', homeTeamId: 'saudi-arabia', awayTeamId: 'uruguay', venue: 'Miami', status: 'finished', score: '1-1' }
  );
});

function pick(object, keys) {
  return Object.fromEntries(keys.map((key) => [key, object[key]]));
}
