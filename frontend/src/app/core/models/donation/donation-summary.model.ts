/**
 * FoodBridge Donation Summary Models
 *
 * Task: FE-005.05
 *
 * Defines lightweight donation summaries,
 * privacy-conscious discovery responses
 * and dashboard statistics.
 */

import type {

    EntityId,

    IsoDateTimeString,

    Quantity,

    GeoCoordinates,

    DistanceInfo,

    TimeWindow,

} from '../common';


import type {

    DonorSummary,

} from '../user/donor.model';


import type {

    FoodCategory,

    DietaryType,

    FoodInformation,

} from './food-category.model';


import type {

    StorageCondition,

} from './food-safety.model';


import type {

    DonationStatus,

} from './donation-status.model';


/**
 * Privacy-conscious image reference.
 *
 * The backend must authorize access to
 * the referenced image.
 */
export interface DonationImageReference {

    readonly attachmentId: EntityId;

    readonly altText?: string;

}


/**
 * Lightweight donor-side donation list item.
 */
export interface DonationSummary {

    readonly id: EntityId;

    readonly title: string;

    readonly category: FoodCategory;

    readonly dietaryType: DietaryType;

    readonly status: DonationStatus;

    readonly totalQuantity: Quantity;

    readonly allocatedQuantity: Quantity;

    readonly availableQuantity: Quantity;

    readonly pendingRequests: number;

    readonly pickupWindow: TimeWindow;

    readonly consumeBy: IsoDateTimeString;

    readonly city: string;

    readonly thumbnail?: DonationImageReference;

    readonly createdAt: IsoDateTimeString;

    readonly publishedAt?: IsoDateTimeString;

}


/**
 * Approximate public discovery location.
 *
 * Does not expose the exact pickup address,
 * private contact details or instructions.
 */
export interface DonationDiscoveryLocation {

    readonly locality?: string;

    readonly city: string;

    readonly state: string;

    readonly approximateCoordinates?:
    GeoCoordinates;

}


/**
 * Donation card returned to eligible NGOs.
 */
export interface DonationDiscoveryItem {

    readonly id: EntityId;

    readonly title: string;

    readonly donor: DonorSummary;

    readonly category: FoodCategory;

    readonly dietaryType: DietaryType;

    readonly availableQuantity: Quantity;

    readonly storageCondition:
    StorageCondition;

    readonly requiresTemperatureControl:
    boolean;

    readonly pickupWindow: TimeWindow;

    readonly consumeBy: IsoDateTimeString;

    readonly location:
    DonationDiscoveryLocation;

    readonly distance?:
    DistanceInfo;

    readonly thumbnail?:
    DonationImageReference;

    readonly publishedAt: IsoDateTimeString;

}


/**
 * NGO-facing donation detail before
 * authorized pickup coordination.
 */
export interface DonationDiscoveryDetails
    extends DonationDiscoveryItem {

    readonly description?: string;

    readonly food:
    FoodInformation;

    readonly preparedAt?:
    IsoDateTimeString;

    readonly storageInstructions?: string;

    readonly handlingInstructions?: string;

    readonly images:
    readonly DonationImageReference[];

}


/**
 * Donation counts grouped by lifecycle status.
 */
export type DonationStatusCounts =
    Readonly<Record<DonationStatus, number>>;


/**
 * Quantity totals grouped by measurement unit.
 */
export interface DonationQuantityTotal {

    readonly quantity: Quantity;

}


/**
 * Aggregated donation dashboard statistics.
 */
export interface DonationStatistics {

    readonly totalDonations: number;

    readonly activeDonations: number;

    readonly donationsAwaitingRequests: number;

    readonly pendingFoodRequests: number;

    readonly statusCounts:
    DonationStatusCounts;

    readonly donatedQuantities:
    readonly DonationQuantityTotal[];

    readonly collectedQuantities:
    readonly DonationQuantityTotal[];

    readonly lastUpdatedAt:
    IsoDateTimeString;

}