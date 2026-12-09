/**
 * FoodBridge Food Allocation Models
 *
 * Task: FE-005.06
 *
 * Defines allocation entities, quantity
 * accounting and reservation validation.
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

    isValidQuantity,

    isPositiveQuantity,

    hasSameMeasurementUnit,

} from '../common/quantity.model';


import type {

    DonorSummary,

    NgoSummary,

} from '../user';


import type {

    RequestedDonationReference,

} from '../request/food-request.model';


import type {

    AllocationStatus,

} from './allocation-status.model';


import {

    isActiveAllocationStatus,

} from './allocation-status.model';


/**
 * Allocation quantity accounting.
 *
 * Invariant:
 *
 * approved = reserved + collected
 *          + released + unavailable
 */
export interface AllocationQuantities {

    readonly approved: Quantity;

    readonly reserved: Quantity;

    readonly collected: Quantity;

    readonly released: Quantity;

    readonly unavailable: Quantity;

}


/**
 * Allocation closure reasons.
 */
export const ALLOCATION_CLOSURE_REASONS = {

    RESERVATION_RELEASED:
        'RESERVATION_RELEASED',

    PARTIAL_COLLECTION:
        'PARTIAL_COLLECTION',

    FOOD_UNAVAILABLE:
        'FOOD_UNAVAILABLE',

    SAFETY_REJECTION:
        'SAFETY_REJECTION',

    RESERVATION_EXPIRED:
        'RESERVATION_EXPIRED',

    OTHER:
        'OTHER',

} as const;


export type AllocationClosureReason =
    typeof ALLOCATION_CLOSURE_REASONS[
    keyof typeof ALLOCATION_CLOSURE_REASONS
    ];


/**
 * Allocation closure information.
 */
export interface AllocationClosure {

    readonly reason:
    AllocationClosureReason;

    readonly remarks?: string;

    readonly closedAt: IsoDateTimeString;

    readonly closedBy: AuditActor;

}


/**
 * Lightweight pickup progress reference.
 *
 * Detailed pickup models will be created
 * in FE-005.07.
 */
export interface AllocationPickupProgress {

    readonly totalPickups: number;

    readonly activePickups: number;

    readonly completedPickups: number;

    readonly cancelledPickups: number;

}


/**
 * Complete food allocation resource.
 */
export interface FoodAllocation
    extends VersionedBaseEntity {

    readonly requestId: EntityId;

    readonly donationId: EntityId;

    readonly donation:
    RequestedDonationReference;

    readonly donorId: EntityId;

    readonly donor: DonorSummary;

    readonly ngoId: EntityId;

    readonly ngo: NgoSummary;

    readonly status: AllocationStatus;

    readonly quantities:
    AllocationQuantities;

    readonly approvedBy: EntityId;

    readonly approvedAt: IsoDateTimeString;

    readonly reservationExpiresAt:
    IsoDateTimeString;

    readonly pickupWindow: TimeWindow;

    readonly pickupProgress:
    AllocationPickupProgress;

    readonly remarks?: string;

    readonly closure?: AllocationClosure;

    readonly cancelledAt?: IsoDateTimeString;

    readonly cancellationReason?: string;

    readonly collectedAt?: IsoDateTimeString;

}


/**
 * Lightweight allocation list item.
 */
export interface FoodAllocationSummary {

    readonly id: EntityId;

    readonly requestId: EntityId;

    readonly donationId: EntityId;

    readonly donationTitle: string;

    readonly donor: DonorSummary;

    readonly ngo: NgoSummary;

    readonly status: AllocationStatus;

    readonly quantities:
    AllocationQuantities;

    readonly pickupWindow: TimeWindow;

    readonly reservationExpiresAt:
    IsoDateTimeString;

    readonly approvedAt: IsoDateTimeString;

    readonly version: number;

}


/**
 * Allocation dashboard statistics.
 */
export interface AllocationStatistics {

    readonly totalAllocations: number;

    readonly activeAllocations: number;

    readonly reservedAllocations: number;

    readonly partiallyCollectedAllocations: number;

    readonly collectedAllocations: number;

    readonly closedAllocations: number;

    readonly cancelledAllocations: number;

    readonly expiredAllocations: number;

}


/**
 * Validates allocation quantity accounting.
 *
 * Frontend consistency check only.
 */
export function hasValidAllocationQuantities(

    quantities: AllocationQuantities,

): boolean {

    if (!isPositiveQuantity(quantities.approved)) {

        return false;

    }

    const values = [

        quantities.approved,

        quantities.reserved,

        quantities.collected,

        quantities.released,

        quantities.unavailable,

    ];

    const valid = values.every(

        quantity =>

            isValidQuantity(quantity) &&

            hasSameMeasurementUnit(

                quantities.approved,

                quantity,

            ),

    );

    if (!valid) {

        return false;

    }

    const expectedApproved =

        quantities.reserved.value +

        quantities.collected.value +

        quantities.released.value +

        quantities.unavailable.value;

    if (!Number.isFinite(expectedApproved)) {

        return false;

    }

    const tolerance =

        Number.EPSILON *

        Math.max(

            1,

            expectedApproved,

            quantities.approved.value,

        ) *

        8;

    return Math.abs(

        quantities.approved.value -

        expectedApproved,

    ) <= tolerance;

}


/**
 * Checks whether a reservation
 * has reached its expiry time.
 */
export function isAllocationReservationExpired(

    allocation: FoodAllocation,

    referenceTime: number = Date.now(),

): boolean {

    const expiresAt = Date.parse(

        allocation.reservationExpiresAt,

    );

    return (

        !Number.isFinite(expiresAt) ||

        !Number.isFinite(referenceTime) ||

        expiresAt <= referenceTime

    );

}


/**
 * Checks whether basic allocation conditions
 * permit further pickup planning.
 */
export function canAllocationSchedulePickup(

    allocation: FoodAllocation,

    referenceTime: number = Date.now(),

): boolean {

    const pickupEndsAt = Date.parse(
        allocation.pickupWindow.endsAt,
    );

    const consumeBy = Date.parse(
        allocation.donation.consumeBy,
    );

    return (

        isActiveAllocationStatus(
            allocation.status,
        ) &&

        hasValidAllocationQuantities(
            allocation.quantities,
        ) &&

        allocation.quantities.reserved.value > 0 &&

        !isAllocationReservationExpired(
            allocation,
            referenceTime,
        ) &&

        Number.isFinite(pickupEndsAt) &&

        Number.isFinite(consumeBy) &&

        pickupEndsAt > referenceTime &&

        consumeBy > referenceTime

    );

}


/**
 * Checks whether an entire allocation
 * could be cancelled before collection.
 *
 * Active pickup and handover constraints
 * must still be validated separately.
 */
export function canCancelFoodAllocation(

    allocation: FoodAllocation,

): boolean {

    return (

        allocation.status === 'RESERVED' &&

        hasValidAllocationQuantities(
            allocation.quantities,
        ) &&

        allocation.quantities.collected.value === 0 &&

        allocation.quantities.reserved.value > 0

    );

}


/**
 * Checks whether a quantity can be released
 * from the current allocation reservation.
 */
export function canReleaseAllocationQuantity(

    allocation: FoodAllocation,

    quantity: Quantity,

): boolean {

    if (

        !isActiveAllocationStatus(
            allocation.status,
        ) ||

        !hasValidAllocationQuantities(
            allocation.quantities,
        ) ||

        !isPositiveQuantity(quantity)

    ) {

        return false;

    }

    return (

        hasSameMeasurementUnit(

            allocation.quantities.reserved,

            quantity,

        ) &&

        quantity.value <=

        allocation.quantities.reserved.value

    );

}