/**
 * FoodBridge Pickup Domain Models
 *
 * Task: FE-005.07
 */

import type {
    VersionedBaseEntity,
    EntityId,
    IsoDateTimeString,
    Quantity,
    TimeWindow,
    GeocodedLocation,
    ContactPerson,
    GeoCoordinates,
} from '../common';

import {
    isValidDateTimeRange,
    isValidDateTime,
} from '../common/date-time.model';

import {
    isPositiveQuantity,
    isValidQuantity,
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
    PickupStatus,
} from './pickup-status.model';

import {
    isTerminalPickupStatus,
} from './pickup-status.model';

import type {
    CollectorAssignmentSummary,
} from './assignment.model';

import type {
    FoodInspection,
} from './inspection.model';

import type {
    FoodHandover,
    HandoverOtpState,
} from './handover.model';

import type {
    TransportationDetails,
    FoodReceipt,
} from './transportation.model';


export interface PickupLocationDetails {

    readonly location: GeocodedLocation;

    readonly contactPerson: ContactPerson;

    readonly instructions?: string;

}


export interface PickupSchedule {

    readonly window: TimeWindow;

    readonly scheduledBy: EntityId;

    readonly scheduledAt: IsoDateTimeString;

    readonly rescheduledAt?: IsoDateTimeString;

    readonly rescheduleReason?: string;

}


export interface PickupArrival {

    readonly arrivedAt: IsoDateTimeString;

    readonly coordinates?: GeoCoordinates;

    readonly remarks?: string;

}


export interface PickupQuantities {

    readonly planned: Quantity;

    readonly accepted: Quantity;

    readonly handedOver: Quantity;

    readonly received: Quantity;

    readonly usableReceived: Quantity;

}


export interface Pickup
    extends VersionedBaseEntity {

    readonly allocationId: EntityId;

    readonly requestId: EntityId;

    readonly donationId: EntityId;

    readonly donation: RequestedDonationReference;

    readonly donorId: EntityId;

    readonly donor: DonorSummary;

    readonly ngoId: EntityId;

    readonly ngo: NgoSummary;

    readonly status: PickupStatus;

    readonly quantities: PickupQuantities;

    readonly pickupLocation: PickupLocationDetails;

    readonly deliveryLocation: PickupLocationDetails;

    readonly schedule?: PickupSchedule;

    readonly activeAssignment?:
    CollectorAssignmentSummary;

    readonly arrival?: PickupArrival;

    readonly inspection?: FoodInspection;

    readonly otpState: HandoverOtpState;

    readonly handover?: FoodHandover;

    readonly transportation?: TransportationDetails;

    readonly receipt?: FoodReceipt;

    readonly incidentCount: number;

    readonly openIncidentCount: number;

    readonly remarks?: string;

    readonly completedAt?: IsoDateTimeString;

    readonly cancelledAt?: IsoDateTimeString;

    readonly cancellationReason?: string;

    readonly failureReason?: string;

}


/**
 * Restricted pickup list representation.
 */
export interface PickupSummary {

    readonly id: EntityId;

    readonly allocationId: EntityId;

    readonly donationId: EntityId;

    readonly donationTitle: string;

    readonly status: PickupStatus;

    readonly donor: DonorSummary;

    readonly ngo: NgoSummary;

    readonly plannedQuantity: Quantity;

    readonly handedOverQuantity: Quantity;

    readonly scheduledWindow?: TimeWindow;

    readonly collectorName?: string;

    readonly pickupCity: string;

    readonly consumeBy: IsoDateTimeString;

    readonly createdAt: IsoDateTimeString;

    readonly version: number;

}


export interface PickupStatistics {

    readonly totalPickups: number;

    readonly scheduledPickups: number;

    readonly assignedPickups: number;

    readonly inTransitPickups: number;

    readonly awaitingReceiptPickups: number;

    readonly completedPickups: number;

    readonly cancelledPickups: number;

    readonly failedPickups: number;

    readonly openIncidents: number;

}


/**
 * Planning information derived from
 * all active pickups for an allocation.
 */
export interface AllocationPickupCapacity {

    readonly allocationId: EntityId;

    readonly reservedQuantity: Quantity;

    readonly plannedOutstandingQuantity: Quantity;

    readonly remainingPlannableQuantity: Quantity;

}


export function hasValidPickupQuantities(
    quantities: PickupQuantities,
): boolean {

    const values = [

        quantities.planned,
        quantities.accepted,
        quantities.handedOver,
        quantities.received,
        quantities.usableReceived,

    ];

    if (!isPositiveQuantity(quantities.planned)) {

        return false;

    }

    if (!values.every(quantity =>
        isValidQuantity(quantity) &&
        hasSameMeasurementUnit(
            quantities.planned,
            quantity,
        )
    )) {

        return false;

    }

    return (

        quantities.accepted.value <=
        quantities.planned.value &&

        quantities.handedOver.value <=
        quantities.accepted.value &&

        quantities.received.value <=
        quantities.handedOver.value &&

        quantities.usableReceived.value <=
        quantities.received.value

    );

}


export function hasValidPickupSchedule(
    pickup: Pickup,
): boolean {

    if (!pickup.schedule) {

        return false;

    }

    const window = pickup.schedule.window;

    if (

        !isValidDateTimeRange(window) ||

        !isValidDateTimeRange(
            pickup.donation.pickupWindow,
        ) ||

        !isValidDateTime(
            pickup.donation.consumeBy,
        )

    ) {

        return false;

    }

    return (

        Date.parse(window.startsAt) >=
        Date.parse(
            pickup.donation.pickupWindow.startsAt,
        ) &&

        Date.parse(window.endsAt) <=
        Date.parse(
            pickup.donation.pickupWindow.endsAt,
        ) &&

        Date.parse(window.endsAt) <
        Date.parse(pickup.donation.consumeBy)

    );

}


export function canCancelPickup(
    pickup: Pickup,
): boolean {

    return (

        !isTerminalPickupStatus(pickup.status) &&

        pickup.quantities.handedOver.value === 0 &&

        !pickup.handover &&

        ![
            'HANDOVER_COMPLETED',
            'IN_TRANSIT',
            'DELIVERED',
        ].includes(pickup.status)

    );

}


export function canPlanPickupQuantity(
    capacity: AllocationPickupCapacity,
    quantity: Quantity,
): boolean {

    if (!isPositiveQuantity(quantity)) {

        return false;

    }

    const quantities = [

        capacity.reservedQuantity,
        capacity.plannedOutstandingQuantity,
        capacity.remainingPlannableQuantity,

    ];

    if (!quantities.every(item =>
        isValidQuantity(item) &&
        hasSameMeasurementUnit(quantity, item)
    )) {

        return false;

    }

    return (

        capacity.plannedOutstandingQuantity.value <=
        capacity.reservedQuantity.value &&

        quantity.value <=
        capacity.remainingPlannableQuantity.value &&

        quantity.value <=
        capacity.reservedQuantity.value -
        capacity.plannedOutstandingQuantity.value

    );

}