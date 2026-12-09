/**
 * FoodBridge Donation Status Models
 *
 * Task: FE-005.05
 *
 * Defines the donation lifecycle,
 * presentation metadata and state helpers.
 */

import type {
    StatusPresentation,
} from '../common';


/**
 * Donation lifecycle statuses.
 */
export const DONATION_STATUSES = {

    DRAFT:
        'DRAFT',

    AVAILABLE:
        'AVAILABLE',

    PARTIALLY_ALLOCATED:
        'PARTIALLY_ALLOCATED',

    FULLY_ALLOCATED:
        'FULLY_ALLOCATED',

    CLOSED:
        'CLOSED',

    EXPIRED:
        'EXPIRED',

    CANCELLED:
        'CANCELLED',

} as const;


export type DonationStatus =
    typeof DONATION_STATUSES[
    keyof typeof DONATION_STATUSES
    ];


/**
 * Donation status presentation mapping.
 */
export const DONATION_STATUS_PRESENTATION:
    Readonly<
        Record<DonationStatus, StatusPresentation>
    > = {

    DRAFT: {

        label: 'Draft',

        tone: 'neutral',

    },

    AVAILABLE: {

        label: 'Available',

        tone: 'success',

    },

    PARTIALLY_ALLOCATED: {

        label: 'Partially Allocated',

        tone: 'info',

    },

    FULLY_ALLOCATED: {

        label: 'Fully Allocated',

        tone: 'info',

    },

    CLOSED: {

        label: 'Closed',

        tone: 'neutral',

    },

    EXPIRED: {

        label: 'Expired',

        tone: 'warning',

    },

    CANCELLED: {

        label: 'Cancelled',

        tone: 'danger',

    },

};


/**
 * Statuses that may accept new NGO requests,
 * subject to additional eligibility checks.
 */
export const REQUESTABLE_DONATION_STATUSES:
    readonly DonationStatus[] = [

        DONATION_STATUSES.AVAILABLE,

        DONATION_STATUSES.PARTIALLY_ALLOCATED,

    ];


/**
 * Terminal donation statuses.
 *
 * Related allocation and pickup operations
 * may have their own independent lifecycle.
 */
export const TERMINAL_DONATION_STATUSES:
    readonly DonationStatus[] = [

        DONATION_STATUSES.CLOSED,

        DONATION_STATUSES.EXPIRED,

        DONATION_STATUSES.CANCELLED,

    ];


/**
 * Proposed donation state transitions.
 *
 * Actual transitions require server-side
 * workflow and authorization validation.
 */
export const DONATION_STATUS_TRANSITIONS:
    Readonly<
        Record<
            DonationStatus,
            readonly DonationStatus[]
        >
    > = {

    DRAFT: [

        DONATION_STATUSES.AVAILABLE,

        DONATION_STATUSES.CANCELLED,

    ],


    AVAILABLE: [

        DONATION_STATUSES.PARTIALLY_ALLOCATED,

        DONATION_STATUSES.FULLY_ALLOCATED,

        DONATION_STATUSES.CLOSED,

        DONATION_STATUSES.EXPIRED,

        DONATION_STATUSES.CANCELLED,

    ],


    PARTIALLY_ALLOCATED: [

        DONATION_STATUSES.AVAILABLE,

        DONATION_STATUSES.FULLY_ALLOCATED,

        DONATION_STATUSES.CLOSED,

        DONATION_STATUSES.EXPIRED,

    ],


    FULLY_ALLOCATED: [

        DONATION_STATUSES.AVAILABLE,

        DONATION_STATUSES.PARTIALLY_ALLOCATED,

        DONATION_STATUSES.CLOSED,

        DONATION_STATUSES.EXPIRED,

    ],


    CLOSED: [],

    EXPIRED: [],

    CANCELLED: [],

};


/**
 * Checks whether a donation status
 * supports new requests.
 */
export function isRequestableDonationStatus(

    status: DonationStatus,

): boolean {

    return REQUESTABLE_DONATION_STATUSES.includes(
        status,
    );

}


/**
 * Checks whether a donation is terminal.
 */
export function isTerminalDonationStatus(

    status: DonationStatus,

): boolean {

    return TERMINAL_DONATION_STATUSES.includes(
        status,
    );

}


/**
 * Checks a proposed status transition.
 *
 * This is not a substitute for backend
 * validation or resource ownership checks.
 */
export function canTransitionDonationStatus(

    currentStatus: DonationStatus,

    nextStatus: DonationStatus,

): boolean {

    return DONATION_STATUS_TRANSITIONS[
        currentStatus
    ].includes(nextStatus);

}