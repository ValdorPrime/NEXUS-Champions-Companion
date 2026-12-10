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

## Development
This repository will use a responsive React + TypeScript application. The initial visual prototype will be followed by verified game data and functional competitive tools.

Pokémon and Pokémon Champions are trademarks of their respective owners. This is an unofficial fan-made companion and is not affiliated with or endorsed by Nintendo, The Pokémon Company, or GAME FREAK.
