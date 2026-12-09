/**
 * FoodBridge Rescue Timeline Models
 *
 * Task: FE-005.06
 *
 * Defines request and allocation activity
 * records for authorized workflow views.
 */

import type {

    EntityId,

    IsoDateTimeString,

    AuditActor,

    Quantity,

    EntityTimeline,

} from '../common';


import type {

    FoodRequestStatus,

} from '../request/request-status.model';


import type {

    AllocationStatus,

} from '../allocation/allocation-status.model';


/**
 * Food request timeline events.
 */
export const FOOD_REQUEST_EVENT_TYPES = {

    REQUEST_CREATED:
        'REQUEST_CREATED',

    REQUEST_APPROVED:
        'REQUEST_APPROVED',

    REQUEST_PARTIALLY_APPROVED:
        'REQUEST_PARTIALLY_APPROVED',

    REQUEST_REJECTED:
        'REQUEST_REJECTED',

    REQUEST_CANCELLED:
        'REQUEST_CANCELLED',

    REQUEST_EXPIRED:
        'REQUEST_EXPIRED',

} as const;


export type FoodRequestEventType =
    typeof FOOD_REQUEST_EVENT_TYPES[
    keyof typeof FOOD_REQUEST_EVENT_TYPES
    ];


/**
 * Allocation timeline events.
 */
export const ALLOCATION_EVENT_TYPES = {

    ALLOCATION_CREATED:
        'ALLOCATION_CREATED',

    QUANTITY_RESERVED:
        'QUANTITY_RESERVED',

    PICKUP_SCHEDULED:
        'PICKUP_SCHEDULED',

    QUANTITY_COLLECTED:
        'QUANTITY_COLLECTED',

    QUANTITY_RELEASED:
        'QUANTITY_RELEASED',

    QUANTITY_MARKED_UNAVAILABLE:
        'QUANTITY_MARKED_UNAVAILABLE',

    ALLOCATION_COLLECTED:
        'ALLOCATION_COLLECTED',

    ALLOCATION_CLOSED:
        'ALLOCATION_CLOSED',

    ALLOCATION_CANCELLED:
        'ALLOCATION_CANCELLED',

    ALLOCATION_EXPIRED:
        'ALLOCATION_EXPIRED',

} as const;


export type AllocationEventType =
    typeof ALLOCATION_EVENT_TYPES[
    keyof typeof ALLOCATION_EVENT_TYPES
    ];


/**
 * Shared workflow activity information.
 */
export interface RescueActivityEvent {

    readonly id: EntityId;

    readonly donationId: EntityId;

    readonly occurredAt: IsoDateTimeString;

    readonly actor: AuditActor;

    readonly description: string;

    readonly quantity?: Quantity;

    readonly remarks?: string;

}


/**
 * Individual food request event.
 */
export interface FoodRequestEvent
    extends RescueActivityEvent {

    readonly requestId: EntityId;

    readonly type: FoodRequestEventType;

    readonly allocationId?: EntityId;

    readonly previousStatus?: FoodRequestStatus;

    readonly newStatus?: FoodRequestStatus;

}


/**
 * Individual allocation event.
 */
export interface AllocationEvent
    extends RescueActivityEvent {

    readonly allocationId: EntityId;

    readonly requestId: EntityId;

    readonly type: AllocationEventType;

    readonly pickupId?: EntityId;

    readonly previousStatus?: AllocationStatus;

    readonly newStatus?: AllocationStatus;

}


/**
 * Complete food request timeline.
 */
export interface FoodRequestTimeline
    extends EntityTimeline<FoodRequestStatus> {

    readonly events:
    readonly FoodRequestEvent[];

}


/**
 * Complete allocation timeline.
 */
export interface AllocationTimeline
    extends EntityTimeline<AllocationStatus> {

    readonly events:
    readonly AllocationEvent[];

}


/**
 * Combined request and allocation activity.
 */
export type RescueWorkflowEvent =

    | {

        readonly domain: 'REQUEST';

        readonly event: FoodRequestEvent;

    }

    | {

        readonly domain: 'ALLOCATION';

        readonly event: AllocationEvent;

    };