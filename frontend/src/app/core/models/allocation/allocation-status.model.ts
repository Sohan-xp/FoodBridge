/**
 * FoodBridge Allocation Status Models
 *
 * Task: FE-005.06
 *
 * Defines allocation reservation lifecycle
 * and status transition rules.
 */

import type {
    StatusPresentation,
} from '../common';


export const ALLOCATION_STATUSES = {

    RESERVED: 'RESERVED',

    PARTIALLY_COLLECTED: 'PARTIALLY_COLLECTED',

    COLLECTED: 'COLLECTED',

    CLOSED: 'CLOSED',

    CANCELLED: 'CANCELLED',

    EXPIRED: 'EXPIRED',

} as const;


export type AllocationStatus =
    typeof ALLOCATION_STATUSES[
    keyof typeof ALLOCATION_STATUSES
    ];


/**
 * Allocation status presentation.
 */
export const ALLOCATION_STATUS_PRESENTATION:
    Readonly<
        Record<AllocationStatus, StatusPresentation>
    > = {

    RESERVED: {
        label: 'Reserved',
        tone: 'info',
    },

    PARTIALLY_COLLECTED: {
        label: 'Partially Collected',
        tone: 'warning',
    },

    COLLECTED: {
        label: 'Collected',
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


/**
 * Allocations with possible outstanding
 * reserved food quantities.
 */
export const ACTIVE_ALLOCATION_STATUSES:
    readonly AllocationStatus[] = [

        ALLOCATION_STATUSES.RESERVED,

        ALLOCATION_STATUSES.PARTIALLY_COLLECTED,

    ];


/**
 * Allocation lifecycle transitions.
 */
export const ALLOCATION_STATUS_TRANSITIONS:
    Readonly<
        Record<
            AllocationStatus,
            readonly AllocationStatus[]
        >
    > = {

    RESERVED: [

        ALLOCATION_STATUSES.PARTIALLY_COLLECTED,

        ALLOCATION_STATUSES.COLLECTED,

        ALLOCATION_STATUSES.CANCELLED,

        ALLOCATION_STATUSES.EXPIRED,

        ALLOCATION_STATUSES.CLOSED,

    ],

    PARTIALLY_COLLECTED: [

        ALLOCATION_STATUSES.COLLECTED,

        ALLOCATION_STATUSES.CLOSED,

    ],

    COLLECTED: [],

    CLOSED: [],

    CANCELLED: [],

    EXPIRED: [],

};


export function isActiveAllocationStatus(
    status: AllocationStatus,
): boolean {

    return ACTIVE_ALLOCATION_STATUSES.includes(
        status,
    );

}


export function isTerminalAllocationStatus(
    status: AllocationStatus,
): boolean {

    return !isActiveAllocationStatus(status);

}


export function canTransitionAllocationStatus(

    currentStatus: AllocationStatus,

    nextStatus: AllocationStatus,

): boolean {

    return ALLOCATION_STATUS_TRANSITIONS[
        currentStatus
    ].includes(nextStatus);

}