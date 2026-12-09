/**
 * FoodBridge Collector Assignment Models
 *
 * Task: FE-005.07
 */

import type {
    VersionedBaseEntity,
    EntityId,
    IsoDateTimeString,
    StatusPresentation,
} from '../common';

import type {
    CollectorSummary,
    TransportMode,
} from '../user/collector.model';


export const ASSIGNMENT_STATUSES = {

    PENDING: 'PENDING',
    ACCEPTED: 'ACCEPTED',
    DECLINED: 'DECLINED',
    REVOKED: 'REVOKED',
    EXPIRED: 'EXPIRED',
    COMPLETED: 'COMPLETED',
    FAILED: 'FAILED',

} as const;


export type AssignmentStatus =
    typeof ASSIGNMENT_STATUSES[keyof typeof ASSIGNMENT_STATUSES];


export const ASSIGNMENT_STATUS_PRESENTATION:
    Readonly<Record<AssignmentStatus, StatusPresentation>> = {

    PENDING: {
        label: 'Awaiting Acceptance',
        tone: 'warning',
    },

    ACCEPTED: {
        label: 'Accepted',
        tone: 'success',
    },

    DECLINED: {
        label: 'Declined',
        tone: 'danger',
    },

    REVOKED: {
        label: 'Revoked',
        tone: 'neutral',
    },

    EXPIRED: {
        label: 'Expired',
        tone: 'warning',
    },

    COMPLETED: {
        label: 'Completed',
        tone: 'success',
    },

    FAILED: {
        label: 'Failed',
        tone: 'danger',
    },

};


export interface CollectorAssignment
    extends VersionedBaseEntity {

    readonly pickupId: EntityId;

    readonly allocationId: EntityId;

    readonly ngoId: EntityId;

    readonly collectorId: EntityId;

    readonly collector: CollectorSummary;

    readonly assignedBy: EntityId;

    readonly assignedAt: IsoDateTimeString;

    readonly acceptanceExpiresAt: IsoDateTimeString;

    readonly status: AssignmentStatus;

    readonly transportMode?: TransportMode;

    readonly acceptedAt?: IsoDateTimeString;

    readonly declinedAt?: IsoDateTimeString;

    readonly declineReason?: string;

    readonly revokedAt?: IsoDateTimeString;

    readonly revocationReason?: string;

    readonly completedAt?: IsoDateTimeString;

    readonly remarks?: string;

}


export interface CollectorAssignmentSummary {

    readonly id: EntityId;

    readonly collectorId: EntityId;

    readonly collectorName: string;

    readonly status: AssignmentStatus;

    readonly assignedAt: IsoDateTimeString;

    readonly acceptedAt?: IsoDateTimeString;

}


export interface AssignmentFilterParams {

    readonly status?: AssignmentStatus;

    readonly pickupId?: EntityId;

    readonly collectorId?: EntityId;

}


export interface AcceptAssignmentRequest {

    readonly version: number;

    readonly pickupVersion: number;

}


export interface DeclineAssignmentRequest {

    readonly version: number;

    readonly pickupVersion: number;

    readonly reason: string;

}


export function isActiveAssignment(
    status: AssignmentStatus,
): boolean {

    return (
        status === 'PENDING' ||
        status === 'ACCEPTED'
    );

}


export function canAcceptAssignment(
    assignment: CollectorAssignment,
    referenceTime: number = Date.now(),
): boolean {

    const expiresAt = Date.parse(
        assignment.acceptanceExpiresAt,
    );

    return (

        assignment.status === 'PENDING' &&

        Number.isFinite(expiresAt) &&

        Number.isFinite(referenceTime) &&

        expiresAt > referenceTime

    );

}