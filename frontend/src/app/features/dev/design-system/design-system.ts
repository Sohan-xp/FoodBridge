/**
 * ============================================================
 * FOODBRIDGE — DESIGN SYSTEM PREVIEW
 * ============================================================
 *
 * Task: FE-006.13
 *
 * Development-only visual reference.
 * Does not access the API or modify application business data.
 *
 * ============================================================
 */

import {
    ChangeDetectionStrategy,
    Component,
    inject,
    signal
} from '@angular/core';

import { RouterLink } from '@angular/router';

import {
    ThemeSwitcher
} from '../../../shared/components/theme-switcher/theme-switcher';

import {
    ThemeService
} from '../../../core/services/theme/theme.service';

import {
    BREAKPOINT_SAMPLES,
    BUTTON_SAMPLES,
    COLOUR_GROUPS,
    CONTROL_SAMPLES,
    ELEVATION_SAMPLES,
    METRIC_SAMPLES,
    RADIUS_SAMPLES,
    SPACING_SAMPLES,
    STATUS_SAMPLES,
    SURFACE_SAMPLES,
    TYPOGRAPHY_SAMPLES
} from './design-system.data';


@Component({

    selector: 'fb-design-system',

    standalone: true,

    imports: [
        RouterLink,
        ThemeSwitcher
    ],

    templateUrl: './design-system.html',

    changeDetection: ChangeDetectionStrategy.OnPush

})
export class DesignSystem {

    readonly theme = inject(ThemeService);


    /* Design system specimens */

    readonly colourGroups = COLOUR_GROUPS;

    readonly surfaces = SURFACE_SAMPLES;

    readonly typography = TYPOGRAPHY_SAMPLES;

    readonly spacing = SPACING_SAMPLES;

    readonly controls = CONTROL_SAMPLES;

    readonly radii = RADIUS_SAMPLES;

    readonly elevations = ELEVATION_SAMPLES;

    readonly buttons = BUTTON_SAMPLES;

    readonly statuses = STATUS_SAMPLES;

    readonly metrics = METRIC_SAMPLES;

    readonly breakpoints = BREAKPOINT_SAMPLES;


    /* Interactive preview state */

    readonly mealCount = signal(12480);

    readonly progress = signal(60);

    readonly otp = signal('084261');

    readonly selectedCard = signal(false);

    readonly feedback = signal(
        'Interact with a specimen to test its behaviour.'
    );


    increaseMealCount(): void {

        this.mealCount.update(value => value + 10);

    }


    decreaseMealCount(): void {

        this.mealCount.update(
            value => Math.max(0, value - 10)
        );

    }


    formatNumber(value: number): string {

        return new Intl.NumberFormat(
            'en-IN'
        ).format(value);

    }


    updateProgress(event: Event): void {

        const target =
            event.target as HTMLInputElement;

        const value = Number(target.value);

        if (!Number.isFinite(value)) {
            return;
        }

        this.progress.set(
            Math.min(
                100,
                Math.max(0, value)
            )
        );

    }


    updateOtp(event: Event): void {

        const target =
            event.target as HTMLInputElement;

        const value = target.value
            .replace(/\D/g, '')
            .slice(0, 6);

        target.value = value;

        this.otp.set(value);

    }


    toggleSelectedCard(): void {

        this.selectedCard.update(value => !value);

    }


    testAction(label: string): void {

        this.feedback.set(
            `${label} action activated successfully.`
        );

    }


    resetPreview(): void {

        this.mealCount.set(12480);

        this.progress.set(60);

        this.otp.set('084261');

        this.selectedCard.set(false);

        this.feedback.set(
            'Preview values have been reset.'
        );

    }


    skipToContent(event: Event): void {

        event.preventDefault();

        const link = event.currentTarget as HTMLElement;

        const target = link.ownerDocument
            .getElementById('design-system-content');

        target?.focus();

        target?.scrollIntoView({
            block: 'start'
        });

    }

}
