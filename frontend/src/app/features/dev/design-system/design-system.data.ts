/**
 * FoodBridge — Design System Preview Data
 *
 * Task: FE-006.13
 *
 * Development-only specimens.
 * These values are not application business data.
 */

export interface ColourSwatch {

    readonly label: string;
    readonly className: string;
    readonly token: string;

}

export interface ColourGroup {

    readonly name: string;
    readonly swatches: readonly ColourSwatch[];

}


/* ============================================================
   01. PRIMITIVE COLOUR PALETTES
   ============================================================ */

export const COLOUR_GROUPS = [

    {
        name: 'Brand',
        swatches: [
            { label: '50', className: 'bg-brand-50', token: '--color-brand-50' },
            { label: '100', className: 'bg-brand-100', token: '--color-brand-100' },
            { label: '200', className: 'bg-brand-200', token: '--color-brand-200' },
            { label: '300', className: 'bg-brand-300', token: '--color-brand-300' },
            { label: '400', className: 'bg-brand-400', token: '--color-brand-400' },
            { label: '500', className: 'bg-brand-500', token: '--color-brand-500' },
            { label: '600', className: 'bg-brand-600', token: '--color-brand-600' },
            { label: '700', className: 'bg-brand-700', token: '--color-brand-700' },
            { label: '800', className: 'bg-brand-800', token: '--color-brand-800' },
            { label: '900', className: 'bg-brand-900', token: '--color-brand-900' },
            { label: '950', className: 'bg-brand-950', token: '--color-brand-950' }
        ]
    },

    {
        name: 'Emerald',
        swatches: [
            { label: '50', className: 'bg-emerald-50', token: '--color-emerald-50' },
            { label: '100', className: 'bg-emerald-100', token: '--color-emerald-100' },
            { label: '200', className: 'bg-emerald-200', token: '--color-emerald-200' },
            { label: '300', className: 'bg-emerald-300', token: '--color-emerald-300' },
            { label: '400', className: 'bg-emerald-400', token: '--color-emerald-400' },
            { label: '500', className: 'bg-emerald-500', token: '--color-emerald-500' },
            { label: '600', className: 'bg-emerald-600', token: '--color-emerald-600' },
            { label: '700', className: 'bg-emerald-700', token: '--color-emerald-700' },
            { label: '800', className: 'bg-emerald-800', token: '--color-emerald-800' },
            { label: '900', className: 'bg-emerald-900', token: '--color-emerald-900' },
            { label: '950', className: 'bg-emerald-950', token: '--color-emerald-950' }
        ]
    },

    {
        name: 'Mint',
        swatches: [
            { label: '50', className: 'bg-mint-50', token: '--color-mint-50' },
            { label: '100', className: 'bg-mint-100', token: '--color-mint-100' },
            { label: '200', className: 'bg-mint-200', token: '--color-mint-200' },
            { label: '300', className: 'bg-mint-300', token: '--color-mint-300' },
            { label: '400', className: 'bg-mint-400', token: '--color-mint-400' },
            { label: '500', className: 'bg-mint-500', token: '--color-mint-500' },
            { label: '600', className: 'bg-mint-600', token: '--color-mint-600' },
            { label: '700', className: 'bg-mint-700', token: '--color-mint-700' },
            { label: '800', className: 'bg-mint-800', token: '--color-mint-800' },
            { label: '900', className: 'bg-mint-900', token: '--color-mint-900' },
            { label: '950', className: 'bg-mint-950', token: '--color-mint-950' }
        ]
    },

    {
        name: 'Lime',
        swatches: [
            { label: '50', className: 'bg-lime-50', token: '--color-lime-50' },
            { label: '100', className: 'bg-lime-100', token: '--color-lime-100' },
            { label: '200', className: 'bg-lime-200', token: '--color-lime-200' },
            { label: '300', className: 'bg-lime-300', token: '--color-lime-300' },
            { label: '400', className: 'bg-lime-400', token: '--color-lime-400' },
            { label: '500', className: 'bg-lime-500', token: '--color-lime-500' },
            { label: '600', className: 'bg-lime-600', token: '--color-lime-600' },
            { label: '700', className: 'bg-lime-700', token: '--color-lime-700' },
            { label: '800', className: 'bg-lime-800', token: '--color-lime-800' },
            { label: '900', className: 'bg-lime-900', token: '--color-lime-900' },
            { label: '950', className: 'bg-lime-950', token: '--color-lime-950' }
        ]
    },

    {
        name: 'Neutral',
        swatches: [
            { label: '50', className: 'bg-neutral-50', token: '--color-neutral-50' },
            { label: '100', className: 'bg-neutral-100', token: '--color-neutral-100' },
            { label: '200', className: 'bg-neutral-200', token: '--color-neutral-200' },
            { label: '300', className: 'bg-neutral-300', token: '--color-neutral-300' },
            { label: '400', className: 'bg-neutral-400', token: '--color-neutral-400' },
            { label: '500', className: 'bg-neutral-500', token: '--color-neutral-500' },
            { label: '600', className: 'bg-neutral-600', token: '--color-neutral-600' },
            { label: '700', className: 'bg-neutral-700', token: '--color-neutral-700' },
            { label: '800', className: 'bg-neutral-800', token: '--color-neutral-800' },
            { label: '900', className: 'bg-neutral-900', token: '--color-neutral-900' },
            { label: '950', className: 'bg-neutral-950', token: '--color-neutral-950' }
        ]
    },

    {
        name: 'Absolute colours',
        swatches: [
            { label: 'White', className: 'bg-white', token: '--color-white' },
            { label: 'Black', className: 'bg-black', token: '--color-black' }
        ]
    }

] as const satisfies readonly ColourGroup[];


/* ============================================================
   02. SEMANTIC SURFACES
   ============================================================ */

export const SURFACE_SAMPLES = [

    { label: 'Page', className: 'bg-surface-page' },
    { label: 'Card', className: 'bg-surface-card' },
    { label: 'Elevated', className: 'bg-surface-elevated' },
    { label: 'Subtle', className: 'bg-surface-subtle' },
    { label: 'Muted', className: 'bg-surface-muted' },
    { label: 'Selected', className: 'bg-surface-selected' },
    { label: 'Hover', className: 'bg-surface-hover' },
    { label: 'Brand', className: 'bg-surface-brand' },
    { label: 'Inverse', className: 'bg-surface-inverse' },
    { label: 'Disabled', className: 'bg-surface-disabled' }

] as const;


/* ============================================================
   03. TYPOGRAPHY
   ============================================================ */

export const TYPOGRAPHY_SAMPLES = [

    { label: 'Display XL', size: '72 / 80px', className: 'text-7xl' },
    { label: 'Display', size: '60 / 68px', className: 'text-6xl' },
    { label: 'Hero', size: '48 / 56px', className: 'text-5xl' },
    { label: 'Heading XL', size: '36 / 44px', className: 'text-4xl' },
    { label: 'Heading LG', size: '30 / 36px', className: 'text-3xl' },
    { label: 'Heading MD', size: '24 / 32px', className: 'text-2xl' },
    { label: 'Heading SM', size: '20 / 28px', className: 'text-xl' },
    { label: 'Body LG', size: '18 / 28px', className: 'text-lg' },
    { label: 'Body', size: '16 / 24px', className: 'text-base' },
    { label: 'Small', size: '14 / 20px', className: 'text-sm' },
    { label: 'Caption', size: '12 / 16px', className: 'text-xs' }

] as const;


/* ============================================================
   04. SPACING
   ============================================================ */

export const SPACING_SAMPLES = [

    { label: '1', pixels: 4, className: 'w-1' },
    { label: '2', pixels: 8, className: 'w-2' },
    { label: '3', pixels: 12, className: 'w-3' },
    { label: '4', pixels: 16, className: 'w-4' },
    { label: '6', pixels: 24, className: 'w-6' },
    { label: '8', pixels: 32, className: 'w-8' },
    { label: '12', pixels: 48, className: 'w-12' },
    { label: '16', pixels: 64, className: 'w-16' },
    { label: '20', pixels: 80, className: 'w-20' },
    { label: '24', pixels: 96, className: 'w-24' }

] as const;


/* ============================================================
   05. CONTROL SIZES
   ============================================================ */

export const CONTROL_SAMPLES = [

    { label: 'Small', pixels: 36, className: 'min-h-control-sm' },
    { label: 'Medium', pixels: 44, className: 'min-h-control-md' },
    { label: 'Large', pixels: 48, className: 'min-h-control-lg' },
    { label: 'Extra large', pixels: 56, className: 'min-h-control-xl' }

] as const;


/* ============================================================
   06. CORNER RADIUS
   ============================================================ */

export const RADIUS_SAMPLES = [

    { label: 'Checkbox', pixels: 4, className: 'rounded-checkbox' },
    { label: 'Small', pixels: 6, className: 'rounded-small' },
    { label: 'Control', pixels: 10, className: 'rounded-control' },
    { label: 'Panel', pixels: 12, className: 'rounded-panel' },
    { label: 'Card', pixels: 16, className: 'rounded-card' },
    { label: 'Dialog', pixels: 20, className: 'rounded-dialog' },
    { label: 'Feature', pixels: 24, className: 'rounded-feature' },
    { label: 'Hero', pixels: 32, className: 'rounded-hero' }

] as const;


/* ============================================================
   07. ELEVATION
   ============================================================ */

export const ELEVATION_SAMPLES = [

    { label: 'Flat', className: 'shadow-none' },
    { label: 'Subtle', className: 'shadow-subtle' },
    { label: 'Card', className: 'shadow-card' },
    { label: 'Raised', className: 'shadow-raised' },
    { label: 'Dropdown', className: 'shadow-dropdown' },
    { label: 'Dialog', className: 'shadow-dialog' },
    { label: 'Floating', className: 'shadow-floating' }

] as const;


/* ============================================================
   08. BUTTON VARIANTS
   ============================================================ */

export const BUTTON_SAMPLES = [

    {
        label: 'Primary',
        className:
            'bg-action-primary text-action-primary-content hover:bg-action-primary-hover active:bg-action-primary-active'
    },

    {
        label: 'Secondary',
        className:
            'bg-action-secondary text-action-secondary-content hover:bg-action-secondary-hover active:bg-action-secondary-active'
    },

    {
        label: 'Accent',
        className:
            'bg-action-accent text-action-accent-content hover:bg-action-accent-hover active:bg-action-accent-active'
    },

    {
        label: 'Ghost',
        className:
            'bg-action-ghost text-action-ghost-content hover:bg-action-ghost-hover active:bg-action-ghost-active'
    },

    {
        label: 'Danger',
        className:
            'bg-action-danger text-action-danger-content hover:bg-action-danger-hover active:bg-action-danger-active'
    }

] as const;


/* ============================================================
   09. OPERATIONAL STATUSES
   ============================================================ */

export const STATUS_SAMPLES = [

    {
        label: 'Completed',
        category: 'Success',
        className:
            'bg-status-success-bg text-status-success border-status-success-border'
    },

    {
        label: 'Pending',
        category: 'Warning',
        className:
            'bg-status-warning-bg text-status-warning border-status-warning-border'
    },

    {
        label: 'Rejected',
        category: 'Danger',
        className:
            'bg-status-danger-bg text-status-danger border-status-danger-border'
    },

    {
        label: 'In transit',
        category: 'Information',
        className:
            'bg-status-info-bg text-status-info border-status-info-border'
    },

    {
        label: 'Draft',
        category: 'Neutral',
        className:
            'bg-status-neutral-bg text-status-neutral border-status-neutral-border'
    },

    {
        label: 'Available',
        category: 'Brand',
        className:
            'bg-status-brand-bg text-status-brand border-status-brand-border'
    }

] as const;


/* ============================================================
   10. ILLUSTRATIVE METRICS
   ============================================================ */

export const METRIC_SAMPLES = [

    {
        label: 'Meals rescued',
        value: '12,480',
        description: 'Successfully rescued portions'
    },

    {
        label: 'Active donations',
        value: '24',
        description: 'Currently available donations'
    },

    {
        label: 'Completed pickups',
        value: '86',
        description: 'Successfully completed pickups'
    },

    {
        label: 'Pending requests',
        value: '12',
        description: 'Awaiting donor approval'
    }

] as const;


/* ============================================================
   11. RESPONSIVE BREAKPOINTS
   ============================================================ */

export const BREAKPOINT_SAMPLES = [

    { label: 'Base', width: '320px target', description: 'Mobile-first' },
    { label: 'xs', width: '480px', description: 'Large mobile' },
    { label: 'sm', width: '640px', description: 'Small tablet' },
    { label: 'md', width: '768px', description: 'Tablet' },
    { label: 'lg', width: '1024px', description: 'Laptop' },
    { label: 'xl', width: '1280px', description: 'Desktop' },
    { label: '2xl', width: '1536px', description: 'Large desktop' },
    { label: '3xl', width: '1920px', description: 'Wide desktop' }

] as const;
