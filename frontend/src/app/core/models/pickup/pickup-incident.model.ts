/**
 * FoodBridge Pickup Incident Models
 *
 * Task: FE-005.07
 */

import type {
    VersionedBaseEntity,
    EntityId,
    IsoDateTimeString,
    Quantity,
    GeoCoordinates,
    Attachment,
} from '../common';

import type {
    UserSummary,
} from '../user/user.model';


export const PICKUP_INCIDENT_TYPES = {

    DONOR_UNAVAILABLE: 'DONOR_UNAVAILABLE',

    COLLECTOR_UNAVAILABLE: 'COLLECTOR_UNAVAILABLE',

    FOOD_NOT_AVAILABLE: 'FOOD_NOT_AVAILABLE',

    QUANTITY_MISMATCH: 'QUANTITY_MISMATCH',

    FOOD_SAFETY_CONCERN: 'FOOD_SAFETY_CONCERN',

    PACKAGING_DAMAGE: 'PACKAGING_DAMAGE',

    TRANSPORT_DELAY: 'TRANSPORT_DELAY',

    VEHICLE_BREAKDOWN: 'VEHICLE_BREAKDOWN',

    TEMPERATURE_CONTROL_FAILURE:
        'TEMPERATURE_CONTROL_FAILURE',

    FOOD_LOSS: 'FOOD_LOSS',

    DELIVERY_FAILED: 'DELIVERY_FAILED',

    OTP_PROBLEM: 'OTP_PROBLEM',

    OTHER: 'OTHER',

} as const;


export type PickupIncidentType =
    typeof PICKUP_INCIDENT_TYPES[
    keyof typeof PICKUP_INCIDENT_TYPES
    ];


export const INCIDENT_SEVERITIES = {

    LOW: 'LOW',

    MEDIUM: 'MEDIUM',

    HIGH: 'HIGH',

    CRITICAL: 'CRITICAL',

} as const;


export type IncidentSeverity =
    typeof INCIDENT_SEVERITIES[
    keyof typeof INCIDENT_SEVERITIES
    ];


export const INCIDENT_STATUSES = {

    OPEN: 'OPEN',

    UNDER_REVIEW: 'UNDER_REVIEW',

    RESOLVED: 'RESOLVED',

    CLOSED: 'CLOSED',

} as const;


export type IncidentStatus =
    typeof INCIDENT_STATUSES[
    keyof typeof INCIDENT_STATUSES
    ];


export type IncidentFoodDisposition =

    | 'NOT_APPLICABLE'

    | 'RETAINED_BY_DONOR'

    | 'HELD_IN_SAFE_CUSTODY'

    | 'DELIVERED_TO_AUTHORIZED_NGO'

    | 'DISPOSED_AS_UNSAFE'

    | 'LOST'

    | 'OTHER';


export interface PickupIncidentResolution {

    readonly resolvedBy: EntityId;

    readonly resolvedAt: IsoDateTimeString;

    readonly remarks: string;

    readonly foodDisposition?:
    IncidentFoodDisposition;

    readonly affectedQuantity?: Quantity;

}


export interface PickupIncident
    extends VersionedBaseEntity {

    readonly pickupId: EntityId;

    readonly allocationId: EntityId;

    readonly type: PickupIncidentType;

    readonly severity: IncidentSeverity;

    readonly status: IncidentStatus;

    readonly reportedBy: UserSummary;

    readonly reportedAt: IsoDateTimeString;

    readonly description: string;

    readonly affectedQuantity?: Quantity;

    readonly coordinates?: GeoCoordinates;

    readonly evidence: readonly Attachment[];

    readonly resolution?: PickupIncidentResolution;

}


export interface ReportPickupIncidentRequest {

    readonly type: PickupIncidentType;

    readonly description: string;

    readonly affectedQuantity?: Quantity;

    readonly coordinates?: GeoCoordinates;

    readonly evidenceIds?: readonly EntityId[];

}


export interface ResolvePickupIncidentRequest {

    readonly version: number;

    readonly remarks: string;

    readonly foodDisposition?:
    IncidentFoodDisposition;

    readonly affectedQuantity?: Quantity;

}


export function isOpenPickupIncident(
    status: IncidentStatus,
): boolean {

    return (

        status === 'OPEN' ||

        status === 'UNDER_REVIEW'

    );

}