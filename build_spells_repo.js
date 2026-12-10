#!/usr/bin/env node
/**
 * D&D 5e (reglas 2014) — base de conjuros en castellano.
 *
 * Fuentes (en este repo, no se descarga nada):
 *   data/srd_5.1_es.json  Conjuros del SRD 5.1 oficial en castellano (Wizards of the Coast, CC-BY-4.0).
 *   data/extra_5e.json    Conjuros 5e que no están en el SRD (Manual del Jugador, Xanathar, Tasha)
 *                         con datos de juego oficiales y descripción redactada para este repo,
 *                         más las invocaciones sobrenaturales del brujo (no son conjuros).
 *
 * Salida: spells_consolidated.json (legible) y spells_consolidated.min.json (para la app).
 * Uso: node build_spells_repo.js
 */
const fs = require("fs")

const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"))
const SCHOOLS = new Set(["Abjuración", "Adivinación", "Conjuración", "Encantamiento", "Evocación",
    "Ilusionismo", "Nigromancia", "Transmutación", "Invocación sobrenatural"])
const CLASSES = new Set(["Bardo", "Brujo", "Clérigo", "Druida", "Explorador", "Hechicero", "Mago", "Paladín"])

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const toHtml = (text) => text.split(/\n\s*\n/).map((p) => esc(p.trim())).filter(Boolean).join("<br><br>")
const firstDice = (text) => (text.match(/\b\d+d\d+(?:\s*\+\s*\d+(?!d))?/) || [""])[0].replace(/\s+/g, " ")

function build(spell, defaultSource) {
    const errors = []
    if (!spell.name) errors.push("sin nombre")
    if (!Number.isInteger(spell.level) || spell.level < 0 || spell.level > 9) errors.push("nivel")
    if (!SCHOOLS.has(spell.school)) errors.push("escuela " + spell.school)
    for (const c of spell.classes || []) if (!CLASSES.has(c)) errors.push("clase " + c)
    if (errors.length) throw new Error(`${spell.name}: ${errors.join(", ")}`)

    let description = toHtml(spell.description || "")
    if (spell.higherLevels) description += `<br><br><b>A niveles superiores.</b> ${esc(spell.higherLevels)}`
    return {
        name: spell.name,
        aliases: spell.aliases || [],
        level: spell.level,
        school: spell.school,
        ritual: !!spell.ritual,
        concentration: /^concentración/i.test(spell.duration || ""),
        castingTime: spell.castingTime + (spell.ritual ? " (ritual)" : ""),
        range: spell.range,
        components: spell.components,
        duration: spell.duration,
        description,
        classes: [...(spell.classes || [])].sort((a, b) => a.localeCompare(b, "es")),
        source: spell.source || defaultSource,
        damage: spell.damage ?? firstDice(spell.description || ""),
    }
}

const srd = read("data/srd_5.1_es.json").map((s) => build(s, "SRD 5.1"))
const extra = read("data/extra_5e.json").map((s) => build(s, "Manual del Jugador"))
const all = [...srd, ...extra].sort((a, b) => a.level - b.level || a.name.localeCompare(b.name, "es"))

// Nombres y alias únicos (los alias permiten que la app reconozca nombres antiguos guardados)
const seen = new Map()
for (const s of all) {
    for (const n of [s.name, ...s.aliases]) {
        const k = n.toLowerCase()
        if (seen.has(k) && seen.get(k) !== s.name) throw new Error(`Nombre repetido: "${n}" (${seen.get(k)} / ${s.name})`)
        seen.set(k, s.name)
    }
}

// Invocaciones sobrenaturales del brujo (archivo aparte: no son conjuros)
const KINDS = new Set(["modifica", "voluntad", "una_vez", "rasgo"])
const invocations = read("data/invocations.json")
    .map((inv) => {
        if (!KINDS.has(inv.kind)) throw new Error(`${inv.name}: tipo ${inv.kind}`)
        for (const ref of [inv.spell, inv.requires]) {
            if (ref && !seen.has(ref.toLowerCase())) throw new Error(`${inv.name}: conjuro desconocido "${ref}"`)
        }
        return {
            name: inv.name,
            aliases: inv.aliases || [],
            level: inv.level || 0,
            pact: inv.pact || null,
            requires: inv.requires ? seen.get(inv.requires.toLowerCase()) : null,
            kind: inv.kind,
            spell: inv.spell ? seen.get(inv.spell.toLowerCase()) : null,
            note: inv.note,
            description: toHtml(inv.description),
            source: inv.source,
        }
    })
    .sort((a, b) => a.name.localeCompare(b.name, "es"))

fs.writeFileSync("spells_consolidated.json", JSON.stringify(all, null, 2) + "\n")
fs.writeFileSync("spells_consolidated.min.json", JSON.stringify(all))
fs.writeFileSync("invocations.json", JSON.stringify(invocations, null, 2) + "\n")
fs.writeFileSync("invocations.min.json", JSON.stringify(invocations))
console.log(`OK: ${all.length} entradas (${srd.length} SRD, ${extra.length} extra) + ${invocations.length} invocaciones`)
