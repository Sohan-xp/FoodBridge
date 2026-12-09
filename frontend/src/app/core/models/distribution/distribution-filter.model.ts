/**
 * FoodBridge Distribution Filter Models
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
    DistributionStatus,
} from './distribution-status.model';

import type {
    DistributionMethod,
} from './distribution.model';


export const DISTRIBUTION_SORT_FIELDS = {

    CREATED_AT: 'createdAt',

    UPDATED_AT: 'updatedAt',

    SCHEDULED_START: 'scheduledStart',

    COMPLETED_AT: 'completedAt',

    STATUS: 'status',

} as const;


export type DistributionSortField =
    typeof DISTRIBUTION_SORT_FIELDS[
    keyof typeof DISTRIBUTION_SORT_FIELDS
    ];


export interface DistributionFilterParams
    extends SearchPaginationParams {

    readonly status?: DistributionStatus;

    readonly method?: DistributionMethod;

    readonly receiptId?: EntityId;

    readonly pickupId?: EntityId;

    readonly allocationId?: EntityId;

    readonly donationId?: EntityId;

    readonly scheduledFrom?: IsoDateString;

    readonly scheduledTo?: IsoDateString;

    readonly completedFrom?: IsoDateString;

    readonly completedTo?: IsoDateString;

    readonly city?: string;

    readonly sortBy?: DistributionSortField;

}


export interface NgoDistributionFilterParams
    extends DistributionFilterParams {

    readonly activeOnly?: boolean;

}


export interface AdminDistributionFilterParams
    extends DistributionFilterParams {

    readonly ngoId?: EntityId;

    readonly state?: string;

}


export interface ReceiptInventoryFilterParams
    extends SearchPaginationParams {

    readonly pickupId?: EntityId;

    readonly donationId?: EntityId;

    readonly availableOnly?: boolean;

    readonly includeExpired?: boolean;

}