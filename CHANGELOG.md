# FoodBridge Changelog

All significant project changes will be
documented in this file.

## [Unreleased]

### Added

- Angular frontend initialization.
- TypeScript strict mode.
- SCSS configuration.
- Angular routing.
- Standalone component architecture.
- Project directory structure.
- Development documentation structure.

### Fixed

- Initial npm dependency installation issue.

### Planned

- Scalable frontend folder architecture.
- Environment configuration.
- Application routing architecture.
- Mock API infrastructure.
- Progressive Web App support.

## FE-005 — Mock API Infrastructure

### Added

- Standardized API success, error and pagination contracts.
- Centralized REST API endpoint constants.
- Common entity, location, quantity, attachment and audit models.
- User, role, permission and authentication models.
- Donation, food request and allocation domain models.
- Pickup, inspection, handover, transportation, receipt and distribution models.
- Interconnected fictional mock database seed records.
- Typed mock database access and transaction infrastructure.
- Mock food request approval and allocation management services.
- Receipt inventory management and quantity transfer utilities.
- Development-only authentication and session management.
- Mock access and refresh token rotation.
- Effective role and organization permission resolution.
- Functional mock API interceptor and domain-specific HTTP handlers.
- Centralized typed API service with pagination and multipart transport.
- In-memory access token store and authorization interceptor.
- Centralized application error normalization.
- Reactive form server-validation utilities.
- Environment-specific HTTP provider configuration.
- Development-only mock provider file replacement.
- Environment bundle and mock credential verification scripts.
- Focused database, authentication, HTTP, API transport and error-handling tests.

### Changed

- Updated Angular application configuration to use environment-specific HTTP providers.
- Integrated centralized authorization and API error handling.
- Extended application API error codes and role permissions.
- Updated TypeScript test configuration for explicit source root handling.

### Security

- Designed integration and production builds to exclude mock infrastructure.
- Restricted automatic Bearer token attachment to the configured API namespace.
- Kept access tokens in application memory.
- Prevented automatic retries of transactional mutations.
- Restricted unverified NGO operational access.
- Introduced safe error messages and privacy-conscious development logging.

### Verification

- Previously confirmed baseline: 29 passing tests across five test files.
- Final consolidated test suite and environment bundle results are recorded in `docs/development-logs/frontend/FE-005.md`.
- Production mock exclusion must pass before this milestone is finalized.

### Documentation

- Added the FE-005 development log.
- Documented API architecture, environment switching, quantity accounting, authentication boundaries and deferred functionality.

### Next

- FE-006 — Colours, Typography, Spacing & Global SCSS.
- Begin Phase 02 — Design System & Shared UI after FE-005 verification and repository submission.
