/**
 * FoodBridge Food Request Models
 *
 * Task: FE-005.06
 *
 * Defines NGO food requests, donor decisions
 * and request quantity validation.
 */

import type {

    VersionedBaseEntity,

    EntityId,

    IsoDateTimeString,

    Quantity,

    TimeWindow,

    AuditActor,

} from '../common';


import {

    isPositiveQuantity,

    hasSameMeasurementUnit,

} from '../common/quantity.model';


import type {

    DonorSummary,

    NgoSummary,

} from '../user';


import type {

    FoodCategory,

    DietaryType,

} from '../donation/food-category.model';


import type {

    FoodRequestStatus,

} from './request-status.model';


import {

    isPendingFoodRequest,

} from './request-status.model';


/**
 * Donation information associated
 * with a food request.
 */
export interface RequestedDonationReference {

    readonly id: EntityId;

    readonly title: string;

    readonly category: FoodCategory;

    readonly dietaryType: DietaryType;

    readonly consumeBy: IsoDateTimeString;

    readonly pickupWindow: TimeWindow;

}


/**
 * Final donor decision.
 */
export type FoodRequestDecision =

    | {

        readonly type: 'APPROVED';

        readonly approvedQuantity: Quantity;

        readonly decidedAt: IsoDateTimeString;

        readonly decidedBy: AuditActor;

        readonly remarks?: string;

    }

    | {

        readonly type: 'PARTIALLY_APPROVED';

        readonly approvedQuantity: Quantity;

        readonly decidedAt: IsoDateTimeString;

        readonly decidedBy: AuditActor;

        readonly remarks?: string;

    }

    | {

        readonly type: 'REJECTED';

        readonly decidedAt: IsoDateTimeString;

        readonly decidedBy: AuditActor;

        readonly reason: string;

    };


/**
 * Complete persisted food request.
 */
export interface FoodRequest
    extends VersionedBaseEntity {

    readonly donationId: EntityId;

    readonly donation:
    RequestedDonationReference;

    readonly donorId: EntityId;

    readonly donor: DonorSummary;

    readonly ngoId: EntityId;

    readonly ngo: NgoSummary;

    readonly requestedBy: EntityId;

    readonly requestedQuantity: Quantity;

    readonly approvedQuantity: Quantity | null;

    readonly status: FoodRequestStatus;

    readonly message?: string;

    readonly preferredPickupWindow?: TimeWindow;

    readonly intendedUse?: string;

    readonly requestedAt: IsoDateTimeString;

    readonly expiresAt: IsoDateTimeString;

    readonly decision?: FoodRequestDecision;

    readonly allocationId?: EntityId;

    readonly cancelledAt?: IsoDateTimeString;

    readonly cancellationReason?: string;

}


/**
 * Lightweight request list item.
 */
export interface FoodRequestSummary {

    readonly id: EntityId;

    readonly donationId: EntityId;

    readonly donationTitle: string;

    readonly donor: DonorSummary;

    readonly ngo: NgoSummary;

    readonly requestedQuantity: Quantity;

    readonly approvedQuantity: Quantity | null;

    readonly status: FoodRequestStatus;

    readonly requestedAt: IsoDateTimeString;

    readonly expiresAt: IsoDateTimeString;

    readonly allocationId?: EntityId;

    readonly version: number;

}


/**
 * Request dashboard statistics.
 */
export interface FoodRequestStatistics {

    readonly totalRequests: number;

    readonly pendingRequests: number;

    readonly approvedRequests: number;

    readonly partiallyApprovedRequests: number;

    readonly rejectedRequests: number;

    readonly cancelledRequests: number;

    readonly expiredRequests: number;

}


/**
 * Checks whether a request deadline
 * has been reached.
 */
export function isFoodRequestExpired(

    request: FoodRequest,

    referenceTime: number = Date.now(),

): boolean {

    const expiresAt = Date.parse(
        request.expiresAt,
    );

    return (

        !Number.isFinite(expiresAt) ||

        !Number.isFinite(referenceTime) ||

        expiresAt <= referenceTime

    );

}


/**
 * Checks basic request-level conditions
 * for a donor decision.
 */
export function canReviewFoodRequest(

    request: FoodRequest,

    referenceTime: number = Date.now(),

): boolean {

    return (

        isPendingFoodRequest(request.status) &&

        !isFoodRequestExpired(
            request,
            referenceTime,
        )

    );

}


/**
 * Validates the quantity proposed for approval.
 *
 * The available quantity supplied here
 * must represent the latest donation state.
 */
export function isValidRequestApprovalQuantity(

    requested: Quantity,

    proposed: Quantity,

    available: Quantity,

): boolean {

    if (

        !isPositiveQuantity(requested) ||

        !isPositiveQuantity(proposed) ||

        !isPositiveQuantity(available)

    ) {

        return false;

    }

    if (

        !hasSameMeasurementUnit(
            requested,
            proposed,
        ) ||

        !hasSameMeasurementUnit(
            requested,
            available,
        )

    ) {

        return false;

    }

    return (

        proposed.value <= requested.value &&

        proposed.value <= available.value

    );

}


/**
 * Determines whether the approved quantity
 * represents a full or partial approval.
 */
export function getRequestApprovalStatus(

    requested: Quantity,

    approved: Quantity,

): 'APPROVED' | 'PARTIALLY_APPROVED' {

    if (

        !isPositiveQuantity(requested) ||

        !isPositiveQuantity(approved) ||

        !hasSameMeasurementUnit(
            requested,
            approved,
        ) ||

        approved.value > requested.value

    ) {

        throw new RangeError(
            'Invalid food request approval quantity.',
        );

    }

    return approved.value === requested.value

        ? 'APPROVED'

        : 'PARTIALLY_APPROVED';

}