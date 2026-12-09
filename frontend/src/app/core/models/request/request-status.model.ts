/**
 * FoodBridge Food Request Status Models
 *
 * Task: FE-005.06
 *
 * Defines food request lifecycle states,
 * presentation metadata and state transitions.
 */

import type {
    StatusPresentation,
} from '../common';


export const FOOD_REQUEST_STATUSES = {

    PENDING: 'PENDING',

    APPROVED: 'APPROVED',

    PARTIALLY_APPROVED: 'PARTIALLY_APPROVED',

    REJECTED: 'REJECTED',

    CANCELLED: 'CANCELLED',

    EXPIRED: 'EXPIRED',

} as const;


export type FoodRequestStatus =
    typeof FOOD_REQUEST_STATUSES[
    keyof typeof FOOD_REQUEST_STATUSES
    ];


/**
 * Food request status presentation.
 */
export const FOOD_REQUEST_STATUS_PRESENTATION:
    Readonly<
        Record<FoodRequestStatus, StatusPresentation>
    > = {

    PENDING: {
        label: 'Pending Approval',
        tone: 'warning',
    },

    APPROVED: {
        label: 'Approved',
        tone: 'success',
    },

    PARTIALLY_APPROVED: {
        label: 'Partially Approved',
        tone: 'info',
    },

    REJECTED: {
        label: 'Rejected',
        tone: 'danger',
    },

    CANCELLED: {
        label: 'Cancelled',
        tone: 'neutral',
    },

    EXPIRED: {
        label: 'Expired',
        tone: 'warning',
    },

};


/**
 * Food request lifecycle transitions.
 */
export const FOOD_REQUEST_STATUS_TRANSITIONS:
    Readonly<
        Record<
            FoodRequestStatus,
            readonly FoodRequestStatus[]
        >
    > = {

    PENDING: [
        FOOD_REQUEST_STATUSES.APPROVED,
        FOOD_REQUEST_STATUSES.PARTIALLY_APPROVED,
        FOOD_REQUEST_STATUSES.REJECTED,
        FOOD_REQUEST_STATUSES.CANCELLED,
        FOOD_REQUEST_STATUSES.EXPIRED,
    ],

    APPROVED: [],

    PARTIALLY_APPROVED: [],

    REJECTED: [],

    CANCELLED: [],

    EXPIRED: [],

};


/**
 * Checks whether a request is awaiting
 * a donor decision.
 */
export function isPendingFoodRequest(
    status: FoodRequestStatus,
): boolean {

    return status === FOOD_REQUEST_STATUSES.PENDING;

}


/**
 * Checks whether a request has received
 * a full or partial approval.
 */
export function isApprovedFoodRequest(
    status: FoodRequestStatus,
): boolean {

    return (

        status === FOOD_REQUEST_STATUSES.APPROVED ||

        status ===
        FOOD_REQUEST_STATUSES.PARTIALLY_APPROVED

    );

}


/**
 * Checks whether the request decision
 * has been finalized.
 */
export function isTerminalFoodRequestStatus(
    status: FoodRequestStatus,
): boolean {

    return status !== FOOD_REQUEST_STATUSES.PENDING;

}


/**
 * Validates a proposed request transition.
 */
export function canTransitionFoodRequestStatus(

    currentStatus: FoodRequestStatus,

    nextStatus: FoodRequestStatus,

): boolean {

    return FOOD_REQUEST_STATUS_TRANSITIONS[
        currentStatus
    ].includes(nextStatus);

}