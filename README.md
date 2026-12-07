# D&D 5e (reglas 2014) — Conjuros en castellano

Base de conjuros de D&D 5.ª edición (reglas de 2014, no 2024), en castellano, para la app Errantes.

## Contenido

- `data/srd_5.1_es.json`: los 319 conjuros del **SRD 5.1 oficial en castellano**, con nombre, texto, escuela, nivel, tiempo de lanzamiento, alcance, componentes, duración y listas de clase oficiales.
- `data/extra_5e.json`: conjuros de 5e que no están en el SRD (Manual del Jugador, Guía de Xanathar y Caldero de Tasha). Los datos de juego son los oficiales. La descripción está redactada para este repositorio y no es el texto de los libros. También incluye las invocaciones sobrenaturales del brujo, marcadas como tales porque no son conjuros.
- `aliases`: nombres antiguos o en inglés de cada conjuro. La app los usa para reconocer los conjuros ya guardados en las fichas.

## Generar

```
node build_spells_repo.js
```

Genera `spells_consolidated.json` y `spells_consolidated.min.json`. GitHub Actions lo ejecuta automáticamente al cambiar el script (o a mano desde Actions). Si solo cambias `data/`, ejecuta el script en local y sube también los JSON generados.

Campos: `name, aliases, level, school, ritual, concentration, castingTime, range, components, duration, description (HTML), classes, source, damage`.

## Uso

```
https://raw.githubusercontent.com/Marc696/dnd-spells-consolidated/main/spells_consolidated.min.json
```

## Atribución

Este trabajo incluye material del Documento de Referencia del Sistema 5.1 (SRD 5.1) de Wizards of the Coast LLC, disponible en https://dnd.wizards.com/resources/systems-reference-document. El SRD 5.1 se publica bajo la licencia Creative Commons Atribución 4.0 Internacional, disponible en https://creativecommons.org/licenses/by/4.0/legalcode.
