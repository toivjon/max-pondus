# MaX Pondus

Ever dreamed to have maximum performance with maximum weights?

Worry no more, MaX Pondus is here!

## Structure

This monorepo is organized into the following parts:

- backend
- frontend
- shared definitions
- scripts
- documentation

Backend and frontend instructions are available in their respective directories.

## Features

MaX Pondus is a weight training journal for recording workouts and tracking strength development.

- Users can record and modify workouts.
- Workouts contain sets, which contain individual exercise performances (Subsets).
- Sets support supersets and drop sets.
- Exercise performances record repetitions, external weights and optional timestamps.
- Exercises and muscles are defined in a shared catalog.
- Exercise names and descriptions are localized by the frontend.

## Domain Model

The domain model, entity relationships and business rules are documented in [docs/entities.md](docs/entities.md).

## Architecture

The system architecture and data flows are documented in [docs/architecture.md](docs/architecture.md).

## Exercise Catalog

The exercise catalog is defined in `shared/exercises.json` and its schema in `shared/exercises.schema.json`.

Run the following command after modifying either file:

```bash
npm run validate:exercises
```

The validation is implemented in `scripts/validate-exercises.ts` and is also executed automatically in CI.
