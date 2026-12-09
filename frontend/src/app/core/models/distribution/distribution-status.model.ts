/**
 * FoodBridge Distribution Status Models
 *
 * Task: FE-005.07
 */

import type {
    StatusPresentation,
} from '../common';


export const DISTRIBUTION_STATUSES = {

    DRAFT: 'DRAFT',

    PLANNED: 'PLANNED',

    IN_PROGRESS: 'IN_PROGRESS',

    COMPLETED: 'COMPLETED',

    CLOSED: 'CLOSED',

    CANCELLED: 'CANCELLED',

    EXPIRED: 'EXPIRED',

} as const;


export type DistributionStatus =
    typeof DISTRIBUTION_STATUSES[
    keyof typeof DISTRIBUTION_STATUSES
    ];


export const DISTRIBUTION_STATUS_PRESENTATION:
    Readonly<
        Record<DistributionStatus, StatusPresentation>
    > = {

    DRAFT: {
        label: 'Draft',
        tone: 'neutral',
    },

    PLANNED: {
        label: 'Planned',
        tone: 'info',
    },

    IN_PROGRESS: {
        label: 'Distribution in Progress',
        tone: 'warning',
    },

    COMPLETED: {
        label: 'Completed',
        tone: 'success',
    },

    CLOSED: {
        label: 'Closed',
        tone: 'neutral',
    },

    CANCELLED: {
        label: 'Cancelled',
        tone: 'danger',
    },

    EXPIRED: {
        label: 'Expired',
        tone: 'warning',
    },

};


export const DISTRIBUTION_STATUS_TRANSITIONS:
    Readonly<
        Record<
            DistributionStatus,
            readonly DistributionStatus[]
        >
    > = {

    DRAFT: [
        'PLANNED',
        'CANCELLED',
        'EXPIRED',
    ],

    PLANNED: [
        'IN_PROGRESS',
        'CANCELLED',
        'EXPIRED',
    ],

    IN_PROGRESS: [
        'COMPLETED',
        'CLOSED',
    ],

    COMPLETED: [],

    CLOSED: [],

    CANCELLED: [],

    EXPIRED: [],

};


export const TERMINAL_DISTRIBUTION_STATUSES:
    readonly DistributionStatus[] = [

        'COMPLETED',
        'CLOSED',
        'CANCELLED',
        'EXPIRED',

    ];


export function isTerminalDistributionStatus(
    status: DistributionStatus,
): boolean {

    return TERMINAL_DISTRIBUTION_STATUSES.includes(
        status,
    );

}


export function canTransitionDistributionStatus(
    currentStatus: DistributionStatus,
    nextStatus: DistributionStatus,
): boolean {

    return DISTRIBUTION_STATUS_TRANSITIONS[
        currentStatus
    ].includes(nextStatus);

}