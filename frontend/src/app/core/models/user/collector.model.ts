/**
 * FoodBridge Collector Models
 *
 * Task: FE-005.04
 *
 * Defines collector profiles, organization
 * membership and operational availability.
 */

import type {

    BaseEntity,

    EntityId,

    IsoDateTimeString,

    ContactInformation,

    Attachment,

} from '../common';


/**
 * Collector organization membership states.
 */
export const COLLECTOR_STATUSES = {

    INVITED: 'INVITED',

    ACTIVE: 'ACTIVE',

    SUSPENDED: 'SUSPENDED',

    INACTIVE: 'INACTIVE',

} as const;


export type CollectorStatus =
    typeof COLLECTOR_STATUSES[
    keyof typeof COLLECTOR_STATUSES
    ];


/**
 * Operational availability.
 */
export const COLLECTOR_AVAILABILITIES = {

    AVAILABLE: 'AVAILABLE',

    BUSY: 'BUSY',

    OFF_DUTY: 'OFF_DUTY',

    UNAVAILABLE: 'UNAVAILABLE',

} as const;


export type CollectorAvailability =
    typeof COLLECTOR_AVAILABILITIES[
    keyof typeof COLLECTOR_AVAILABILITIES
    ];


/**
 * Availability states editable by collectors.
 *
 * BUSY is derived from active operations.
 */
export type EditableCollectorAvailability =
    | 'AVAILABLE'
    | 'OFF_DUTY'
    | 'UNAVAILABLE';


/**
 * Supported transportation categories.
 */
export const TRANSPORT_MODES = {

    WALKING: 'WALKING',

    BICYCLE: 'BICYCLE',

    MOTORCYCLE: 'MOTORCYCLE',

    CAR: 'CAR',

    VAN: 'VAN',

    OTHER: 'OTHER',

} as const;


export type TransportMode =
    typeof TRANSPORT_MODES[
    keyof typeof TRANSPORT_MODES
    ];


/**
 * Collector profile.
 *
 * This profile exists for a registered
 * collector associated with an NGO.
 */
export interface CollectorProfile
    extends BaseEntity {

    readonly userId: EntityId;

    readonly ngoId: EntityId;

    readonly fullName: string;

    readonly contact: ContactInformation;

    readonly status: CollectorStatus;

    readonly availability:
    CollectorAvailability;

    readonly transportMode?: TransportMode;

    readonly serviceAreas?:
    readonly string[];

    readonly maximumPickupRadiusKm?: number;

    readonly joinedAt?: IsoDateTimeString;

    readonly profileImage?: Attachment;

}


/**
 * Minimal collector reference.
 */
export interface CollectorSummary {

    readonly id: EntityId;

    readonly fullName: string;

    readonly ngoId: EntityId;

    readonly status: CollectorStatus;

    readonly availability:
    CollectorAvailability;

    readonly transportMode?: TransportMode;

}


/**
 * Collector profile update request.
 */
export interface UpdateCollectorProfileRequest {

    readonly fullName?: string;

    readonly contact?: ContactInformation;

    readonly transportMode?: TransportMode;

    readonly serviceAreas?:
    readonly string[];

    readonly maximumPickupRadiusKm?: number;

}


/**
 * Collector availability update request.
 */
export interface UpdateCollectorAvailabilityRequest {

    readonly availability:
    EditableCollectorAvailability;

}


/**
 * Collector invitation lifecycle.
 */
export const COLLECTOR_INVITATION_STATUSES = {

    PENDING: 'PENDING',

    ACCEPTED: 'ACCEPTED',

    EXPIRED: 'EXPIRED',

    REVOKED: 'REVOKED',

} as const;


export type CollectorInvitationStatus =
    typeof COLLECTOR_INVITATION_STATUSES[
    keyof typeof COLLECTOR_INVITATION_STATUSES
    ];


/**
 * Collector invitation record.
 *
 * Raw invitation tokens must not be
 * included in invitation list responses.
 */
export interface CollectorInvitation
    extends BaseEntity {

    readonly ngoId: EntityId;

    readonly invitedBy: EntityId;

    readonly fullName: string;

    readonly email: string;

    readonly phoneNumber?: string;

    readonly status:
    CollectorInvitationStatus;

    readonly expiresAt: IsoDateTimeString;

    readonly acceptedAt?: IsoDateTimeString;

    readonly acceptedUserId?: EntityId;

}


/**
 * NGO collector invitation request.
 */
export interface InviteCollectorRequest {

    readonly fullName: string;

    readonly email: string;

    readonly phoneNumber?: string;

}


/**
 * Collector dashboard statistics.
 */
export interface CollectorStatistics {

    readonly totalAssignments: number;

    readonly pendingAssignments: number;

    readonly activePickups: number;

    readonly completedPickups: number;

    readonly cancelledPickups: number;

    readonly reportedIncidents: number;

}