/**
 * FoodBridge Donation Domain Models
 *
 * Task: FE-005.05
 *
 * Defines the complete food donation entity
 * and supporting quantity and pickup contracts.
 */

import type {

    VersionedBaseEntity,

    EntityId,

    IsoDateTimeString,

    Quantity,

    GeocodedLocation,

    TimeWindow,

    ContactPerson,

    Attachment,

} from '../common';


import {

    isValidQuantity,

    hasSameMeasurementUnit,

} from '../common/quantity.model';


import {

    isValidDateTime,

    isValidDateTimeRange,

} from '../common/date-time.model';


import type {
    DonorSummary,
} from '../user/donor.model';


import type {
    FoodInformation,
} from './food-category.model';


import type {
    FoodSafetyInformation,
} from './food-safety.model';


import {

    getFoodTimeEligibility,

} from './food-safety.model';


import type {
    DonationStatus,
} from './donation-status.model';


import {

    isRequestableDonationStatus,

} from './donation-status.model';


/**
 * Donation quantity accounting.
 *
 * All quantities must use the same unit.
 *
 * Invariant:
 *
 * total = reserved + collected
 *       + unavailable + available
 *
 * allocated = reserved + collected
 */
export interface DonationQuantities {

    readonly total: Quantity;

    readonly reserved: Quantity;

    readonly collected: Quantity;

    readonly unavailable: Quantity;

    readonly available: Quantity;

    readonly allocated: Quantity;

}


/**
 * Donation pickup information.
 *
 * Exact location and contact details
 * must only be exposed to authorized users.
 */
export interface DonationPickupDetails {

    readonly location:
    GeocodedLocation;

    readonly window:
    TimeWindow;

    readonly contactPerson:
    ContactPerson;

    readonly instructions?: string;

    readonly requiresCollectorTransport:
    boolean;

}


/**
 * Donation-level activity counters.
 */
export interface DonationActivityCounts {

    readonly totalRequests: number;

    readonly pendingRequests: number;

    readonly approvedRequests: number;

    readonly rejectedRequests: number;

    readonly totalAllocations: number;

    readonly activeAllocations: number;

    readonly totalPickups: number;

    readonly completedPickups: number;

}


/**
 * Complete persisted donation entity.
 *
 * Intended for authorized donor and
 * administrative detail views.
 */
export interface Donation
    extends VersionedBaseEntity {

    readonly donorId: EntityId;

    readonly donor: DonorSummary;

    readonly title: string;

    readonly description?: string;

    readonly food: FoodInformation;

    readonly foodSafety:
    FoodSafetyInformation;

    readonly quantities:
    DonationQuantities;

    readonly pickup:
    DonationPickupDetails;

    readonly status:
    DonationStatus;

    readonly attachments:
    readonly Attachment[];

    readonly activity:
    DonationActivityCounts;

    readonly publishedAt?:
    IsoDateTimeString;

    readonly closedAt?:
    IsoDateTimeString;

    readonly cancelledAt?:
    IsoDateTimeString;

    readonly cancellationReason?: string;

    readonly closureReason?: string;

}


/**
 * Checks donation quantity consistency.
 *
 * Floating-point tolerance is used only
 * for frontend representation checks.
 *
 * The backend must use reliable decimal
 * arithmetic for transactional accounting.
 */
export function hasValidDonationQuantities(

    quantities: DonationQuantities,

): boolean {

    const values = [

        quantities.total,

        quantities.reserved,

        quantities.collected,

        quantities.unavailable,

        quantities.available,

        quantities.allocated,

    ];

    const quantitiesValid = values.every(

        quantity =>

            isValidQuantity(quantity) &&

            hasSameMeasurementUnit(

                quantities.total,

                quantity,

            ),

    );

    if (!quantitiesValid) {

        return false;

    }

    const expectedTotal =

        quantities.reserved.value +

        quantities.collected.value +

        quantities.unavailable.value +

        quantities.available.value;

    const expectedAllocated =

        quantities.reserved.value +

        quantities.collected.value;

    if (

        !Number.isFinite(expectedTotal) ||

        !Number.isFinite(expectedAllocated)

    ) {

        return false;

    }

    const totalTolerance =

        Number.EPSILON *

        Math.max(

            1,

            quantities.total.value,

            expectedTotal,

        ) *

        8;

    const allocatedTolerance =

        Number.EPSILON *

        Math.max(

            1,

            quantities.allocated.value,

            expectedAllocated,

        ) *

        8;

    return (

        Math.abs(

            quantities.total.value -

            expectedTotal,

        ) <= totalTolerance &&

        Math.abs(

            quantities.allocated.value -

            expectedAllocated,

        ) <= allocatedTolerance

    );

}


/**
 * Checks whether the donation pickup
 * window is chronologically valid.
 */
export function hasValidDonationPickupWindow(

    donation: Donation,

): boolean {

    if (

        !isValidDateTimeRange(

            donation.pickup.window,

        ) ||

        !isValidDateTime(

            donation.foodSafety.consumeBy,

        )

    ) {

        return false;

    }

    return (

        Date.parse(

            donation.pickup.window.endsAt,

        ) <=

        Date.parse(

            donation.foodSafety.consumeBy,

        )

    );

}


/**
 * Determines whether donation-level
 * conditions support new food requests.
 *
 * NGO eligibility, food safety inspection,
 * ownership and transactional constraints
 * must still be enforced separately.
 */
export function canDonationReceiveRequests(

    donation: Donation,

    referenceTime: number = Date.now(),

): boolean {

    if (

        !isRequestableDonationStatus(

            donation.status,

        ) ||

        !hasValidDonationQuantities(

            donation.quantities,

        ) ||

        !hasValidDonationPickupWindow(

            donation,

        )

    ) {

        return false;

    }

    if (

        donation.quantities.available.value <= 0 ||

        !donation.foodSafety
            .donorSafetyDeclarationAccepted

    ) {

        return false;

    }

    const deadlineValid =

        getFoodTimeEligibility(

            donation.foodSafety.consumeBy,

            referenceTime,

        ) === 'WITHIN_DECLARED_DEADLINE';

    const pickupWindowOpenForFutureCollection =

        Date.parse(

            donation.pickup.window.endsAt,

        ) > referenceTime;

    return (

        deadlineValid &&

        pickupWindowOpenForFutureCollection

    );

}