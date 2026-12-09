/**
 * FoodBridge Donation Timeline Models
 *
 * Task: FE-005.05
 *
 * Defines donation lifecycle events
 * and authorized activity history.
 */

import type {

    EntityId,

    IsoDateTimeString,

    AuditActor,

    Quantity,

    EntityTimeline,

} from '../common';


import type {

    DonationStatus,

} from './donation-status.model';


/**
 * Supported donation activity events.
 */
export const DONATION_EVENT_TYPES = {

    CREATED:
        'CREATED',

    UPDATED:
        'UPDATED',

    PUBLISHED:
        'PUBLISHED',

    REQUEST_RECEIVED:
        'REQUEST_RECEIVED',

    REQUEST_APPROVED:
        'REQUEST_APPROVED',

    REQUEST_REJECTED:
        'REQUEST_REJECTED',

    QUANTITY_RESERVED:
        'QUANTITY_RESERVED',

    RESERVATION_RELEASED:
        'RESERVATION_RELEASED',

    QUANTITY_COLLECTED:
        'QUANTITY_COLLECTED',

    QUANTITY_MARKED_UNAVAILABLE:
        'QUANTITY_MARKED_UNAVAILABLE',

    STATUS_CHANGED:
        'STATUS_CHANGED',

    ATTACHMENT_ADDED:
        'ATTACHMENT_ADDED',

    ATTACHMENT_REMOVED:
        'ATTACHMENT_REMOVED',

    CLOSED:
        'CLOSED',

    EXPIRED:
        'EXPIRED',

    CANCELLED:
        'CANCELLED',

} as const;


export type DonationEventType =
    typeof DONATION_EVENT_TYPES[
    keyof typeof DONATION_EVENT_TYPES
    ];


/**
 * References a related workflow resource.
 */
export interface DonationEventReferences {

    readonly requestId?: EntityId;

    readonly allocationId?: EntityId;

    readonly pickupId?: EntityId;

    readonly attachmentId?: EntityId;

}


/**
 * Donation quantity change event.
 */
export interface DonationQuantityChange {

    readonly quantity: Quantity;

    readonly previousAvailable?: Quantity;

    readonly newAvailable?: Quantity;

}


/**
 * Donation activity event.
 */
export interface DonationEvent {

    readonly id: EntityId;

    readonly donationId: EntityId;

    readonly type: DonationEventType;

    readonly occurredAt: IsoDateTimeString;

    readonly actor: AuditActor;

    readonly description: string;

    readonly previousStatus?:
    DonationStatus;

    readonly newStatus?:
    DonationStatus;

    readonly quantityChange?:
    DonationQuantityChange;

    readonly references?:
    DonationEventReferences;

}


/**
 * Complete authorized donation timeline.
 */
export interface DonationTimeline
    extends EntityTimeline<DonationStatus> {

    readonly events:
    readonly DonationEvent[];

}