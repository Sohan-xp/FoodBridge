/**
 * FoodBridge Pickup Filter Models
 *
 * Task: FE-005.07
 */

import type {
    EntityId,
    IsoDateString,
} from '../common';

import type {
    SearchPaginationParams,
} from '../api';

import type {
    PickupStatus,
} from './pickup-status.model';

import type {
    AssignmentStatus,
} from './assignment.model';


export const PICKUP_SORT_FIELDS = {

    CREATED_AT: 'createdAt',

    UPDATED_AT: 'updatedAt',

    SCHEDULED_START: 'scheduledStart',

    CONSUME_BY: 'consumeBy',

    STATUS: 'status',

} as const;


export type PickupSortField =
    typeof PICKUP_SORT_FIELDS[
    keyof typeof PICKUP_SORT_FIELDS
    ];


export interface PickupFilterParams
    extends SearchPaginationParams {

    readonly status?: PickupStatus;

    readonly allocationId?: EntityId;

    readonly donationId?: EntityId;

    readonly scheduledFrom?: IsoDateString;

    readonly scheduledTo?: IsoDateString;

    readonly hasOpenIncidents?: boolean;

    readonly sortBy?: PickupSortField;

}


export interface NgoPickupFilterParams
    extends PickupFilterParams {

    readonly collectorId?: EntityId;

    readonly donorId?: EntityId;

    readonly unassignedOnly?: boolean;

}


export interface DonorPickupFilterParams
    extends PickupFilterParams {

    readonly ngoId?: EntityId;

}


export interface CollectorPickupFilterParams
    extends PickupFilterParams {

    readonly assignmentStatus?: AssignmentStatus;

    readonly activeOnly?: boolean;

}


export interface AdminPickupFilterParams
    extends PickupFilterParams {

    readonly donorId?: EntityId;

    readonly ngoId?: EntityId;

    readonly collectorId?: EntityId;

    readonly city?: string;

    readonly state?: string;

}