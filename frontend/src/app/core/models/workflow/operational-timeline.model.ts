/**
 * FoodBridge Operational Timeline Models
 *
 * Task: FE-005.07
 */

import type {
    EntityId,
    IsoDateTimeString,
    AuditActor,
    Quantity,
    EntityTimeline,
} from '../common';

import type {
    PickupStatus,
} from '../pickup/pickup-status.model';

import type {
    DistributionStatus,
} from '../distribution/distribution-status.model';


export const PICKUP_EVENT_TYPES = {

    CREATED: 'CREATED',

    SCHEDULED: 'SCHEDULED',

    RESCHEDULED: 'RESCHEDULED',

    COLLECTOR_ASSIGNED: 'COLLECTOR_ASSIGNED',

    ASSIGNMENT_ACCEPTED: 'ASSIGNMENT_ACCEPTED',

    ASSIGNMENT_DECLINED: 'ASSIGNMENT_DECLINED',

    ASSIGNMENT_REVOKED: 'ASSIGNMENT_REVOKED',

    COLLECTOR_ARRIVED: 'COLLECTOR_ARRIVED',

    INSPECTION_SUBMITTED: 'INSPECTION_SUBMITTED',

    FOOD_REJECTED: 'FOOD_REJECTED',

    OTP_GENERATED: 'OTP_GENERATED',

    OTP_INVALIDATED: 'OTP_INVALIDATED',

    HANDOVER_COMPLETED: 'HANDOVER_COMPLETED',

    TRANSPORT_STARTED: 'TRANSPORT_STARTED',

    DELIVERY_REPORTED: 'DELIVERY_REPORTED',

    RECEIPT_CONFIRMED: 'RECEIPT_CONFIRMED',

    INCIDENT_REPORTED: 'INCIDENT_REPORTED',

    INCIDENT_RESOLVED: 'INCIDENT_RESOLVED',

    COMPLETED: 'COMPLETED',

    CANCELLED: 'CANCELLED',

    EXPIRED: 'EXPIRED',

    FAILED: 'FAILED',

} as const;


export type PickupEventType =
    typeof PICKUP_EVENT_TYPES[
    keyof typeof PICKUP_EVENT_TYPES
    ];


export const DISTRIBUTION_EVENT_TYPES = {

    CREATED: 'CREATED',

    UPDATED: 'UPDATED',

    PLANNED: 'PLANNED',

    STARTED: 'STARTED',

    QUANTITY_DISTRIBUTED: 'QUANTITY_DISTRIBUTED',

    QUANTITY_RELEASED: 'QUANTITY_RELEASED',

    QUANTITY_UNAVAILABLE: 'QUANTITY_UNAVAILABLE',

    EVIDENCE_ADDED: 'EVIDENCE_ADDED',

    COMPLETED: 'COMPLETED',

    CLOSED: 'CLOSED',

    CANCELLED: 'CANCELLED',

    EXPIRED: 'EXPIRED',

} as const;


export type DistributionEventType =
    typeof DISTRIBUTION_EVENT_TYPES[
    keyof typeof DISTRIBUTION_EVENT_TYPES
    ];


export interface OperationalActivityEvent {

    readonly id: EntityId;

    readonly donationId: EntityId;

    readonly allocationId: EntityId;

    readonly occurredAt: IsoDateTimeString;

    readonly actor: AuditActor;

    readonly description: string;

    readonly quantity?: Quantity;

    readonly remarks?: string;

}


export interface PickupEvent
    extends OperationalActivityEvent {

    readonly pickupId: EntityId;

    readonly type: PickupEventType;

    readonly assignmentId?: EntityId;

    readonly inspectionId?: EntityId;

    readonly handoverId?: EntityId;

    readonly receiptId?: EntityId;

    readonly incidentId?: EntityId;

    readonly previousStatus?: PickupStatus;

    readonly newStatus?: PickupStatus;

}


export interface DistributionEvent
    extends OperationalActivityEvent {

    readonly distributionId: EntityId;

    readonly receiptId: EntityId;

    readonly type: DistributionEventType;

    readonly evidenceId?: EntityId;

    readonly previousStatus?: DistributionStatus;

    readonly newStatus?: DistributionStatus;

}


export interface PickupTimeline
    extends EntityTimeline<PickupStatus> {

    readonly events: readonly PickupEvent[];

}


export interface DistributionTimeline
    extends EntityTimeline<DistributionStatus> {

    readonly events: readonly DistributionEvent[];

}


export type OperationalWorkflowEvent =

    | {
        readonly domain: 'PICKUP';
        readonly event: PickupEvent;
    }

    | {
        readonly domain: 'DISTRIBUTION';
        readonly event: DistributionEvent;
    };