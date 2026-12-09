/**
 * FoodBridge Donor Models
 *
 * Task: FE-005.04
 *
 * Defines donor profile types,
 * donor details and profile operations.
 */

import type {

    BaseEntity,

    EntityId,

    Address,

    Location,

    ContactPerson,

    OrganizationContact,

    Attachment,

} from '../common';


/**
 * Supported donor categories.
 */
export const DONOR_TYPES = {

    INDIVIDUAL: 'INDIVIDUAL',

    RESTAURANT: 'RESTAURANT',

    HOTEL: 'HOTEL',

    CATERER: 'CATERER',

    FOOD_BUSINESS: 'FOOD_BUSINESS',

    EDUCATIONAL_INSTITUTION:
        'EDUCATIONAL_INSTITUTION',

    CORPORATE: 'CORPORATE',

    COMMUNITY_ORGANIZATION:
        'COMMUNITY_ORGANIZATION',

    OTHER: 'OTHER',

} as const;


export type DonorType =
    typeof DONOR_TYPES[keyof typeof DONOR_TYPES];


/**
 * Human-readable donor type labels.
 */
export const DONOR_TYPE_LABELS:
    Readonly<Record<DonorType, string>> = {

    INDIVIDUAL: 'Individual',

    RESTAURANT: 'Restaurant',

    HOTEL: 'Hotel',

    CATERER: 'Caterer',

    FOOD_BUSINESS: 'Food Business',

    EDUCATIONAL_INSTITUTION:
        'Educational Institution',

    CORPORATE: 'Corporate',

    COMMUNITY_ORGANIZATION:
        'Community Organization',

    OTHER: 'Other',

};


/**
 * Food donor profile.
 */
export interface DonorProfile
    extends BaseEntity {

    readonly userId: EntityId;

    readonly donorType: DonorType;

    readonly displayName: string;

    readonly organizationName?: string;

    readonly description?: string;

    readonly address?: Address;

    readonly contact: OrganizationContact;

    readonly primaryContact?: ContactPerson;

    readonly defaultPickupLocation?: Location;

    readonly logo?: Attachment;

}


/**
 * Privacy-conscious donor information
 * for donation discovery.
 */
export interface DonorSummary {

    readonly id: EntityId;

    readonly displayName: string;

    readonly donorType: DonorType;

    readonly city?: string;

}


/**
 * Editable donor profile information.
 */
export interface UpdateDonorProfileRequest {

    readonly donorType?: DonorType;

    readonly displayName?: string;

    readonly organizationName?: string;

    readonly description?: string;

    readonly address?: Address;

    readonly contact?: OrganizationContact;

    readonly primaryContact?: ContactPerson;

    readonly defaultPickupLocation?: Location;

}


/**
 * Donor dashboard statistics.
 */
export interface DonorStatistics {

    readonly totalDonations: number;

    readonly activeDonations: number;

    readonly completedDonations: number;

    readonly cancelledDonations: number;

    readonly pendingRequests: number;

    readonly activeAllocations: number;

    readonly completedPickups: number;

    readonly mealsContributed?: number;

    readonly foodWeightKg?: number;

}