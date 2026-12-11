# Architecture

## Overview

This document describes the high-level architecture of MaX Pondus and the responsibilities of its components.

It complements the domain model without duplicating domain rules, API contracts or implementation details.

## Architecture Style

The backend is a modular monolith exposing REST and MCP interfaces.

Application functionality is organized into cohesive modules within a single deployable backend application.

## Quality Attributes

- Prefer simplicity and maintainability over premature scalability.
- Keep domain and application logic independently testable.
- Prioritize data integrity and security.
- Minimize infrastructure and operational complexity.
- Avoid mandatory paid service dependencies.

## Logical Architecture

The system consists of the following logical components and dependencies.

```mermaid
%%{init: {'theme': 'dark'}}%%
flowchart TB
    WEB["Web Application"]
    MCP["MCP Client"]
    BACKEND["Backend Application"]
    CATALOG["Exercise Catalog<br>(Shared Data)"]
    STORE[("Data Store")]

    WEB -->|REST| BACKEND
    MCP -->|MCP| BACKEND
    WEB -.-> CATALOG
    BACKEND -.-> CATALOG
    BACKEND --> STORE
```

Solid arrows represent runtime communication. Dashed arrows represent shared reference data dependencies.

## Components

| Component | Responsibilities |
| --- | --- |
| Web Application | User interface, workout editing, presentation and localization. Communicates with the backend and uses the shared exercise catalog. |
| Backend Application | Application operations, domain rules, authentication, authorization and data persistence. |
| Exercise Catalog | Canonical exercise, muscle and muscle-group definitions, including concrete exercise variants and weight multipliers. |
| Data Store | Persistent storage for application data. |

## Boundaries

- The backend owns persisted workout data and enforces domain invariants. Frontend validation is supplementary.
- Controllers handle protocol-specific processing. Domain and application logic remain protocol-independent.
- Services coordinate use cases, domain operations and persistence.
- Repositories handle persistence. Domain and application logic remain independent of concrete persistence implementations.
- Persistence details must not be exposed directly to the frontend.
- REST and MCP are parallel API adapters within the same backend application and share application services.
- The backend manages authentication and enforces shared application authorization rules across protocols.
- State-changing application operations must be atomic.
- Concurrent workout modifications are controlled using optimistic locking.
- The frontend is responsible for localized presentation, including display names and descriptions.
- Exercises are identified by stable catalog codes, not localized names or descriptions.
- The shared exercise catalog is application-managed reference data and is not editable by users.

## Exercise Catalog

- `shared/exercises.json` defines the canonical reference data.
- `shared/exercises.schema.json` defines the structural constraints.
- `scripts/validate-exercises.ts` validates the catalog and its internal references via `npm run validate:exercises`.
- The exercise catalog is bundled with both frontend and backend at build time.

## Technology Stack

| Area | Technology |
| ---- | ---------- |
| Backend Programming Language | Go |
| Frontend Programming Language | TypeScript |
| Frontend Framework | React |
| Database | PostgreSQL |
| Database Access | SQL (no ORM) |
| MCP Transport | Streamable HTTP |
| Web Authentication | Username and password |
| Password Hashing | Argon2id |
| Session Management | Server-side sessions |
| MCP Authentication | Personal access tokens |
