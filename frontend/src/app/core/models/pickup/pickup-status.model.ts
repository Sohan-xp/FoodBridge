/**
 * FoodBridge Pickup Status Models
 *
 * Task: FE-005.07
 *
 * Defines pickup lifecycle states,
 * presentation metadata and transitions.
 */

import type {
    StatusPresentation,
} from '../common';


export const PICKUP_STATUSES = {

    PENDING_SCHEDULING: 'PENDING_SCHEDULING',
    SCHEDULED: 'SCHEDULED',
    ASSIGNED: 'ASSIGNED',
    ACCEPTED: 'ACCEPTED',
    ARRIVED: 'ARRIVED',
    INSPECTED: 'INSPECTED',
    HANDOVER_COMPLETED: 'HANDOVER_COMPLETED',
    IN_TRANSIT: 'IN_TRANSIT',
    DELIVERED: 'DELIVERED',
    COMPLETED: 'COMPLETED',
    REJECTED: 'REJECTED',
    CANCELLED: 'CANCELLED',
    EXPIRED: 'EXPIRED',
    FAILED: 'FAILED',

} as const;


export type PickupStatus =
    typeof PICKUP_STATUSES[keyof typeof PICKUP_STATUSES];


export const PICKUP_STATUS_PRESENTATION:
    Readonly<Record<PickupStatus, StatusPresentation>> = {

    PENDING_SCHEDULING: {
        label: 'Pending Scheduling',
        tone: 'neutral',
    },

    SCHEDULED: {
        label: 'Scheduled',
        tone: 'info',
    },

    ASSIGNED: {
        label: 'Collector Assigned',
        tone: 'info',
    },

    ACCEPTED: {
        label: 'Assignment Accepted',
        tone: 'success',
    },

    ARRIVED: {
        label: 'Collector Arrived',
        tone: 'info',
    },

    INSPECTED: {
        label: 'Food Inspected',
        tone: 'success',
    },

    HANDOVER_COMPLETED: {
        label: 'Handover Completed',
        tone: 'success',
    },

    IN_TRANSIT: {
        label: 'In Transit',
        tone: 'info',
    },

    DELIVERED: {
        label: 'Awaiting NGO Receipt',
        tone: 'warning',
    },

    COMPLETED: {
        label: 'Completed',
        tone: 'success',
    },

    REJECTED: {
        label: 'Food Rejected',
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

    FAILED: {
        label: 'Pickup Failed',
        tone: 'danger',
    },

};


export const PICKUP_STATUS_TRANSITIONS:
    Readonly<Record<PickupStatus, readonly PickupStatus[]>> = {

    PENDING_SCHEDULING: [
        'SCHEDULED',
        'CANCELLED',
        'EXPIRED',
    ],

    SCHEDULED: [
        'ASSIGNED',
        'CANCELLED',
        'EXPIRED',
    ],

    ASSIGNED: [
        'ACCEPTED',
        'SCHEDULED',
        'CANCELLED',
        'EXPIRED',
    ],

    ACCEPTED: [
        'ARRIVED',
        'SCHEDULED',
        'CANCELLED',
        'EXPIRED',
    ],

    ARRIVED: [
        'INSPECTED',
        'REJECTED',
        'CANCELLED',
        'EXPIRED',
        'FAILED',
    ],

    INSPECTED: [
        'HANDOVER_COMPLETED',
        'ARRIVED',
        'REJECTED',
        'CANCELLED',
        'EXPIRED',
        'FAILED',
    ],

    HANDOVER_COMPLETED: [
        'IN_TRANSIT',
        'FAILED',
    ],

    IN_TRANSIT: [
        'DELIVERED',
        'FAILED',
    ],

    DELIVERED: [
        'COMPLETED',
        'FAILED',
    ],

    COMPLETED: [],

    REJECTED: [],

    CANCELLED: [],

    EXPIRED: [],

    FAILED: [],

};


export const TERMINAL_PICKUP_STATUSES:
    readonly PickupStatus[] = [

        'COMPLETED',
        'REJECTED',
        'CANCELLED',
        'EXPIRED',
        'FAILED',

    ];


export function isTerminalPickupStatus(
    status: PickupStatus,
): boolean {

    return TERMINAL_PICKUP_STATUSES.includes(status);

}


export function isActivePickupStatus(
    status: PickupStatus,
): boolean {

    return !isTerminalPickupStatus(status);

}


export function canTransitionPickupStatus(
    currentStatus: PickupStatus,
    nextStatus: PickupStatus,
): boolean {

    return PICKUP_STATUS_TRANSITIONS[
        currentStatus
    ].includes(nextStatus);

}


/**
 * Basic scheduling eligibility.
 *
 * Backend must validate assignments,
 * quantities and scheduling conflicts.
 */
export function isPickupReschedulable(
    status: PickupStatus,
): boolean {

    return (
        status === 'SCHEDULED' ||
        status === 'ASSIGNED' ||
        status === 'ACCEPTED'
    );

}
