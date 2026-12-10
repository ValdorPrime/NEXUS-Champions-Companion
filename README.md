# NEXUS — Champions Companion

A mobile-first competitive companion for Pokémon Champions, focused on Singles and Doubles team building.

## Product principles
- Only include Pokémon, moves, abilities, and items verified for Pokémon Champions.
- Keep game availability separate from regulation eligibility.
- Treat official announcements and in-game information as the source of truth.
- Preserve saved teams when regulations change; show validation status rather than silently deleting content.
- Never label sample or unverified data as official.

## Planned modules
- Cinematic dashboard
- Singles / Doubles team builder
- Champions-only Pokédex
- Moves, abilities, and held-item reference
- Damage calculator
- Team matchup and coverage analysis
- Regulation history and eligibility validation
- Local team storage and import/export

## Data policy
Regulation updates must be versioned and traceable to sources. Each data record should carry provenance and a last-verified date. If official information is unavailable, the UI must mark the field as unverified.

## Current implementation (0.2.0)
- Responsive React + TypeScript interface.
- Singles / Doubles format selector.
- Six editable team slots with species, nickname, held item, ability, nature, and four move fields.
- Local team save/load/delete using browser storage.
- JSON team export.
- Basic duplicate species and held-item warnings.
- Initial M-D additions list is provided as suggestions only; it is not the full legal roster.
- GitHub Actions production-build workflow.

## Development
Install dependencies with `npm install`, then run `npm run dev`. Run `npm run build` to type-check and create a production build.

Pokémon and Pokémon Champions are trademarks of their respective owners. This is an unofficial fan-made companion and is not affiliated with or endorsed by Nintendo, The Pokémon Company, or GAME FREAK.
