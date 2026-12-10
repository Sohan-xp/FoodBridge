# FoodBridge Design System

## 1. Overview

The FoodBridge design system establishes a consistent, scalable, accessible and responsive visual foundation for the public website, authentication experience and all four operational portals.

Established during FE-006.01 — Tailwind-Based Design System Architecture & Standards.

This document supersedes the previous SCSS-first design system proposal.

## 2. Styling Technology

| Technology | Responsibility |
|---|---|
| Angular 21 | Application framework |
| Tailwind CSS v4 | Primary CSS framework |
| Native CSS | Design tokens and runtime themes |
| PostCSS | Tailwind compilation |
| SCSS | Existing and exceptional complex styles |
| Angular Components | Reusable UI behaviour |
| Angular Signals | Reactive component state |
| Angular Reactive Forms | Form interaction and validation |

Tailwind is the primary styling framework. SCSS is supplementary and must not duplicate Tailwind's utility system.

Tailwind-specific directives belong in plain CSS files rather than Sass modules.

## 3. Design Principles

- Professional and premium visual identity.
- Forest-green branding with restrained mint and lime accents.
- Consistent card-based operational interfaces.
- Clear information hierarchy.
- Accessible typography and interaction states.
- Mobile-first collector experiences.
- Responsive public and management interfaces.
- Practical workflows for real-world food rescue.
- Minimal unnecessary decoration.
- Reusable visual patterns.
- Consistent behaviour across portals.

## 4. Directory Architecture

```
frontend/
├── .postcssrc.json
├── angular.json
├── public/
│   └── assets/
│       └── fonts/
└── src/
    ├── tailwind.css
    ├── styles.scss
    ├── styles/
    │   ├── tokens/
    │   ├── themes/
    │   ├── base/
    │   ├── abstracts/
    │   ├── components/
    │   ├── layouts/
    │   ├── utilities/
    │   └── README.md
    └── app/
        ├── core/
        ├── shared/
        ├── layouts/
        ├── features/
        └── mocks/
```

The above represents the planned design system architecture. Individual CSS modules are introduced during their corresponding implementation subtasks.

### Tailwind Entry Point

The planned `src/tailwind.css` file is the primary global Tailwind entry point.

It imports Tailwind CSS, design tokens, runtime themes and global base styles.

### Tokens

Contains CSS-first primitive design tokens for colours, typography, spacing, sizing, radius, elevation and breakpoints.

### Themes

Contains runtime semantic CSS custom properties and theme-specific design values.

The initial theme is light.

### Base

Contains font definitions, global foundational styles and accessibility rules.

### Abstracts

Retains existing SCSS infrastructure where necessary. This directory must not become a duplicate Tailwind token system.

### Components

Contains exceptional shared CSS styling patterns.

Actual reusable Angular UI components belong in `src/app/shared/components`.

### Layouts

Contains shared layout styling that cannot reasonably be expressed through ordinary Tailwind utilities.

### Utilities

Contains exceptional custom utilities only. Existing Tailwind utilities must not be duplicated.

## 5. Design Token Architecture

The design system uses three token layers.

### Primitive Tokens

Primitive tokens represent raw visual values.

Examples:

- `--color-brand-900`
- `--color-brand-700`
- `--color-lime-300`
- `--color-mint-100`
- `--color-neutral-50`

Primitive Tailwind theme variables are defined using the CSS-first theme system.

Shared variables required independently of utility usage may use `@theme static`.

### Semantic Tokens

Semantic tokens represent the purpose of design values.

Examples:

- `--fb-surface-page`
- `--fb-surface-card`
- `--fb-text-primary`
- `--fb-action-primary`

Runtime semantic values are exposed through Tailwind-compatible theme variables using `@theme inline` where appropriate.

Examples of semantic Tailwind utilities:

- `bg-surface-page`
- `bg-surface-card`
- `text-content-primary`
- `bg-action-primary`

### Component Tokens

Component tokens represent reusable component-specific styling decisions.

Examples:

- `--fb-card-padding`
- `--fb-button-height`
- `--fb-input-radius`

Component tokens should be introduced only when they provide genuine reuse, configuration or theme flexibility.

All token names above are architecture examples. Final definitions are implemented in subsequent subtasks.

## 6. Naming Conventions

Tailwind theme variables follow the framework's existing namespaces.

| Category | Namespace |
|---|---|
| Colours | `--color-*` |
| Font families | `--font-*` |
| Font sizes | `--text-*` |
| Font weights | `--font-weight-*` |
| Line heights | `--leading-*` |
| Spacing | `--spacing-*` |
| Border radius | `--radius-*` |
| Shadows | `--shadow-*` |
| Breakpoints | `--breakpoint-*` |

FoodBridge-specific runtime variables use the `--fb-` prefix.

Custom CSS classes use the `fb-` prefix when necessary.

New shared Angular UI components may use the `fb-` selector prefix.

Existing Angular application selectors do not require renaming.

## 7. Tailwind CSS Standards

Use Tailwind CSS v4 with its CSS-first configuration.

Use the official PostCSS integration with Angular.

Prefer:

- `@theme` for Tailwind design tokens.
- `@theme static` for shared variables that must always be emitted.
- `@theme inline` for runtime semantic variable mappings.
- `@layer base` for foundational styles.
- `@utility` for justified custom utilities.
- Native Tailwind responsive variants.
- Complete and statically detectable utility class names.

Avoid:

- Duplicate SCSS utility libraries.
- Unnecessary JavaScript Tailwind configuration.
- Dynamically constructed utility class names.
- Unnecessary arbitrary values.
- Excessive use of `@apply`.
- Duplicate colour and spacing token systems.
- Unnecessary CSS framework dependencies.

## 8. Angular Styling Standards

Prefer Tailwind classes inside Angular templates.

Reusable visual patterns should normally be encapsulated in reusable Angular components.

Use complete class strings for component variants and conditional styling.

Keep component-specific CSS or SCSS scoped to the owning Angular component.

Preserve default Angular view encapsulation unless a justified requirement exists.

Avoid deep CSS selectors, unnecessary global overrides, `::ng-deep` and unnecessary `!important` declarations.

Native semantic CSS variables may be consumed from scoped component styles.

Tailwind-specific directives must remain separate from Sass preprocessing.

## 9. Responsive Design

FoodBridge follows mobile-first responsive design.

Proposed breakpoints:

| Breakpoint | Width |
|---|---:|
| Base | 0px |
| xs | 480px |
| sm | 640px |
| md | 768px |
| lg | 1024px |
| xl | 1280px |
| 2xl | 1536px |
| 3xl | 1920px |

The xs and 3xl breakpoints are optional FoodBridge extensions.

Final breakpoint values will be established during FE-006.08.

Use mobile-first Tailwind variants rather than duplicate SCSS responsive mixins.

Support mobile devices, tablets, desktops and large monitors.

Avoid unintended page-level horizontal overflow.

Complex tables and maps may use deliberate contained scrolling.

Public website content uses a proposed maximum width of 1440px. Operational dashboards use flexible content widths.

## 10. Accessibility

The target accessibility standard is WCAG 2.2 Level AA.

Requirements include:

- Minimum 4.5:1 contrast for normal text.
- Minimum 3:1 contrast for large text.
- Appropriate non-text contrast for essential interface elements.
- Visible keyboard focus.
- Keyboard-accessible interactive controls.
- Explicit form labels.
- Accessible names and semantic HTML.
- Meaningful validation messages.
- Respect for reduced-motion preferences.
- Support for text enlargement and responsive reflow.
- A preferred minimum 44px by 44px target for primary touch controls.
- Status information communicated through more than colour alone.

These requirements must be verified during implementation. They do not establish accessibility compliance by themselves.

## 11. Shared Component States

Reusable interactive components must consider relevant states:

- Default.
- Hover.
- Focus-visible.
- Pressed.
- Disabled.
- Loading.
- Invalid.
- Read-only.
- Selected.

Data-driven components must consider:

- Initial loading.
- Loaded.
- Empty.
- No search results.
- Error.
- Unauthorized.
- Offline.
- Stale data.
- Submitting.
- Success.

Components should use appropriate semantic HTML and Angular behaviour in addition to Tailwind styling.

## 12. Portal Design Requirements

### Admin Portal

Prioritize operational oversight, searchable tables, filters, organization verification, pagination, reports and audit information.

### Donor Portal

Prioritize donation creation, available quantities, request processing, allocation visibility and pickup coordination.

### NGO Portal

Prioritize geographical discovery, food reservation, collector management, pickup scheduling, inventory and distribution.

### Collector Portal

Prioritize mobile-first assigned operations, food inspection, OTP verification, transportation and delivery.

All portals share the same design system while retaining role-specific information hierarchy.

## 13. Operational Safety

FoodBridge interfaces must communicate important operational conditions clearly.

Examples include:

- Donation expiration.
- Insufficient food quantity.
- Stale resource versions.
- Food inspection rejection.
- Failed handover verification.
- Incomplete receipt confirmation.
- Uncertain mutation outcomes.

Do not automatically repeat transactional operations after uncertain failures.

Use the existing centralized API and error-handling infrastructure.

Client-side presentation and permissions do not replace server-side authorization.

## 14. Performance and Maintainability

Prefer existing Tailwind utilities over custom CSS abstractions.

Use reusable Angular components for repeated visual patterns.

Avoid unnecessary CSS dependencies and duplicate resets.

Use server-side pagination and filtering for large operational datasets.

Avoid rendering every operational record simultaneously.

Use animation only when it improves feedback or understanding.

Prefer self-hosted fonts where appropriate.

Maintain compatibility with the future FoodBridge PWA architecture.

Tailwind CSS v4 targets modern browsers. Browser compatibility requirements must be reviewed before production deployment, particularly for older collector devices.

## 15. Development Roadmap

### FE-006 — Design Tokens, Typography, Spacing & Global Styling

| Subtask | Description |
|---|---|
| FE-006.01 | Tailwind-Based Design System Architecture & Standards |
| FE-006.02 | Tailwind CSS Installation & Configuration |
| FE-006.03 | Brand & Neutral Colour Tokens |
| FE-006.04 | Semantic Colour & Status Tokens |
| FE-006.05 | Font Setup & Typography Scale |
| FE-006.06 | Spacing & Sizing Tokens |
| FE-006.07 | Borders, Radius & Elevation |
| FE-006.08 | Responsive Breakpoints |
| FE-006.09 | CSS Custom Properties & Theme Foundation |
| FE-006.10 | Global Base Styles & Accessibility |
| FE-006.11 | Reusable Layout Patterns |
| FE-006.12 | Tailwind & Angular Integration |
| FE-006.13 | Design System Preview & Verification |
| FE-006.14 | Documentation & GitHub Push |

### Remaining Phase 02 Tasks

- FE-007: Buttons, Inputs, Dropdowns & Form Components.
- FE-008: Cards, Tables & Status Components.
- FE-009: Modals, Alerts, Skeletons & Notifications.
- FE-010: Header, Sidebar, Footer & Mobile Navigation.

## 16. Current Implementation Status

FE-006.01 establishes the Tailwind-first design system architecture and development standards.

Tailwind installation status must be verified locally. Installation and configuration changes are handled during FE-006.02.

Actual design tokens, fonts, themes, global styles, layouts and reusable Angular components will be introduced incrementally.

Existing Phase 01 architecture and functionality must remain unchanged.

No new npm dependencies or executable styling modules are introduced during FE-006.01.

Local verification is required before marking this subtask complete.


---

## Angular and Tailwind CSS Integration

### Component Styling

- Use Angular standalone components.
- Prefer Tailwind utilities inside component templates.
- Use existing semantic colour, typography, sizing and elevation tokens.
- Use existing `fb-*` classes for shared layout patterns.
- Prefer native CSS for component-specific styling.
- Retain SCSS only where Sass features are genuinely required.
- Preserve Angular's default Emulated view encapsulation.

### Component Variants

- Define variants using TypeScript union types.
- Use typed maps containing complete Tailwind class names.
- Use signal inputs for configurable components where appropriate.
- Use computed signals for derived styling state.
- Keep variant definitions close to their owning component.
- Avoid conflicting utilities for the same CSS property.

### Conditional Styling

- Use Angular native class bindings for boolean states.
- Use `[class]` for complete variant class strings.
- Prefer native class bindings over NgClass for simple cases.
- Avoid dynamically constructing Tailwind utility names.
- Use style bindings for genuinely dynamic numerical values.

### Theme-Aware Styling

- Use semantic utilities such as `bg-surface-card`,
  `text-content-primary` and `border-border-default`.
- Do not hardcode light-only surface or text colours.
- Avoid unnecessary `dark:` overrides.
- Use `dark:` only for genuine theme-specific exceptions.
- ThemeService remains the single source of application theme state.
- Do not access or update theme-related local storage directly
  from feature components.

### Source Detection

- Angular templates and TypeScript class maps must remain
  discoverable under `src/app/`.
- Tailwind utility names must appear as complete strings.
- Do not generate utility names using API values,
  string concatenation or template interpolation.
- Do not introduce broad safelists unnecessarily.

### Accessibility

- Use semantic HTML elements.
- Preserve keyboard focus indicators.
- Include accessible names for icon-only controls.
- Do not rely exclusively on colour to represent status.
- Respect reduced-motion preferences.
- Use `tabular-nums` for operational numerical information.
- Use native disabled attributes for disabled form controls.

### CSS and SCSS Boundaries

- Global tokens belong in `src/styles/tokens/`.
- Runtime theme values belong in `src/styles/themes/`.
- Document foundations belong in `src/styles/base/`.
- Reusable layout patterns belong in `src/styles/layouts/`.
- Component-specific rules belong beside their components.
- Do not import the complete Tailwind stylesheet
  into individual component stylesheets.
- Use `@reference` only when a component stylesheet
  genuinely requires Tailwind directives.

### Dependencies

No additional class-management or styling libraries
are required for the current implementation.

Additional abstractions must be justified by
actual component development requirements.
