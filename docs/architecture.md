# Architecture

## Overview

This document describes the high-level architecture of MaX Pondus and the responsibilities of its components.

It complements the domain model without duplicating domain rules, API contracts or implementation details.

## Logical Architecture

The system consists of the following logical components and dependencies.

```mermaid
%%{init: {'theme': 'dark'}}%% 
flowchart TB
    WEB["Web Application"]
    BACKEND["Backend Application"]
    CATALOG["Exercise Catalog<br>(Shared Data)"]
    STORE[("Data Store")]

    WEB --> BACKEND
    WEB -.-> CATALOG
    BACKEND -.-> CATALOG
    BACKEND --> STORE
```

Solid arrows represent runtime communication. Dashed arrows represent shared reference data dependencies.

## Components

| Component | Responsibilities |
| --- | --- |
| Web Application | User interface, workout editing, presentation and localization. Communicates with the backend and uses the shared exercise catalog. |
| Backend Application | Application operations, domain rules, access control and data persistence. |
| Exercise Catalog | Canonical exercise, muscle and muscle-group definitions, including concrete exercise variants and weight multipliers. |
| Data Store | Persistent storage for workouts, sets and subsets. |

## Boundaries

- The backend owns persisted workout data and enforces domain invariants. Frontend validation is supplementary.
- Controllers handle protocol-specific processing. Domain and application logic remain protocol-independent.
- Services coordinate use cases, domain operations and persistence. Controllers reuse shared application logic.
- Repositories handle persistence. Domain and application logic remain independent of concrete persistence implementations.
- Persistence details must not determine domain concepts or be exposed directly to the frontend.
- The frontend is responsible for localized presentation, including display names and descriptions.
- Exercises are identified by stable catalog codes, not localized names or descriptions.
- The shared exercise catalog is application-managed reference data and is not editable by users.

## Exercise Catalog

- `shared/exercises.json` defines the canonical reference data.
- `shared/exercises.schema.json` defines the structural constraints.
- `scripts/validate-exercises.ts` validates the catalog and its internal references via `npm run validate:exercises`.
- Frontend and backend consume the same catalog definitions.

## Technology Stack

| Area | Technology |
| ---- | ---------- |
| Backend Programming Language | Go |
| Frontend Programming Language | TypeScript |
| Frontend Framework | React |
| Database | PostgreSQL |
| Database Access | SQL (no ORM) |

## Open Decisions

- HTTP API endpoints, payloads and error handling.
- Authentication and authorization mechanisms.
- Workout update granularity.
- Database schema, migrations and transaction boundaries.
- Conflict handling for concurrent workout edits.
- Runtime distribution and loading of the exercise catalog.
- MCP tool and resource definitions, transport, deployment and authorization model.
