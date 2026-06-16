# Mi PRODE 2026

Dashboard personal, recreativo y privado para consultar partidos del Mundial 2026 y calcular predicciones simples para jugar un prode con amigos.

## Cómo correr

No requiere instalación.

```bash
npm test
python -m http.server 4173 --bind 127.0.0.1
```

Abrí `http://127.0.0.1:4173`.

## Dónde editar datos

- `src/data/teams.json`: selecciones, grupo, ranking FIFA, Elo estimado y bandera.
- `src/data/matches.json`: fixture, fecha, hora, fase, estado y sede.
- `src/data/teamStats.json`: forma, goles promedio, ataque, defensa, bajas y notas.
- `src/data/predictionWeights.json`: pesos del modelo predictivo.

## Agregar un partido

Editá `src/data/matches.json` y agregá:

```json
{
  "id": "m-equipo-a-equipo-b",
  "date": "2026-06-22",
  "time": "19:00",
  "homeTeamId": "argentina",
  "awayTeamId": "algeria",
  "group": "J",
  "phase": "Group stage",
  "status": "scheduled",
  "venue": "Los Angeles"
}
```

Los `homeTeamId` y `awayTeamId` deben existir en `teams.json` y `teamStats.json`.

Los horarios del fixture están cargados en **ART (Argentina)** para uso personal del dashboard. Si copiás horarios de una fuente en ET o en hora local de la sede, convertílos antes de editar el JSON.

## Cómo calcula una predicción

El motor está en `src/lib/predictionEngine.js`. Usa:

- Elo estimado
- ranking FIFA
- forma reciente
- goles promedio a favor/en contra
- fortaleza ofensiva/defensiva
- impacto de bajas
- contexto de fase
- distribución Poisson simple para marcador y probabilidades

No es ML. Es explicable y ajustable para uso recreativo.

## Predicción manual

En la pantalla “Predicción manual” elegí Equipo A, Equipo B y fase/contexto. El resultado se recalcula en el navegador.

## Fuentes y actualización

V1 usa datos locales editables. Para mantenerlo actualizado, copiá nuevos resultados/fixtures a los JSON. Más adelante se puede conectar una API real o guardar histórico de predicciones sin cambiar la UI principal.
