/**
 * FoodBridge NGO Organization Models
 *
 * Task: FE-005.04
 *
 * Defines NGO profiles, organization
 * details and operational settings.
 */

import type {

    VersionedBaseEntity,

    EntityId,

    Address,

    Location,

    OrganizationContact,

    ContactPerson,

    Attachment,

    VerificationStatus,

    ResourceStatus,

} from '../common';


/**
 * Supported organization categories.
 */
export const NGO_TYPES = {

    CHARITABLE_TRUST:
        'CHARITABLE_TRUST',

    SOCIETY:
        'SOCIETY',

    SECTION_8_COMPANY:
        'SECTION_8_COMPANY',

    NON_PROFIT_ORGANIZATION:
        'NON_PROFIT_ORGANIZATION',

    OTHER:
        'OTHER',

} as const;


export type NgoType =
    typeof NGO_TYPES[keyof typeof NGO_TYPES];


/**
 * Organization type labels.
 */
export const NGO_TYPE_LABELS:
    Readonly<Record<NgoType, string>> = {

    CHARITABLE_TRUST:
        'Charitable Trust',

    SOCIETY:
        'Society',

    SECTION_8_COMPANY:
        'Section 8 Company',

    NON_PROFIT_ORGANIZATION:
        'Non-Profit Organization',

    OTHER:
        'Other',

};


/**
 * NGO operational information.
 */
export interface NgoOperationalDetails {

    readonly serviceAreas:
    readonly string[];

    readonly maximumPickupRadiusKm?: number;

    readonly approximateDailyMealCapacity?: number;

    readonly hasFoodStorageFacility: boolean;

    readonly hasRefrigerationFacility: boolean;

    readonly hasTransportFacility: boolean;

    readonly acceptsCookedFood: boolean;

    readonly acceptsPackagedFood: boolean;

    readonly acceptsRawFood: boolean;

}


/**
 * NGO organization profile.
 */
export interface NgoOrganization
    extends VersionedBaseEntity {

    readonly ownerUserId: EntityId;

    readonly organizationName: string;

    readonly ngoType: NgoType;

    readonly registrationNumber?: string;

    readonly registrationAuthority?: string;

    readonly description?: string;

    readonly address: Address;

    readonly contact: OrganizationContact;

    readonly primaryContact: ContactPerson;

    readonly operationalDetails?:
    NgoOperationalDetails;

    readonly defaultDeliveryLocation?: Location;

    readonly logo?: Attachment;

    readonly verificationStatus:
    VerificationStatus;

    readonly status: ResourceStatus;

}


/**
 * Minimal NGO information used
 * in authorized workflow views.
 */
export interface NgoSummary {

    readonly id: EntityId;

    readonly organizationName: string;

    readonly city: string;

    readonly verificationStatus:
    VerificationStatus;

}


/**
 * Editable NGO profile fields.
 *
 * Verification and account status cannot
 * be directly modified through this request.
 */
export interface UpdateNgoProfileRequest {

    readonly organizationName?: string;

    readonly ngoType?: NgoType;

    readonly registrationNumber?: string;

    readonly registrationAuthority?: string;

    readonly description?: string;

    readonly address?: Address;

    readonly contact?: OrganizationContact;

    readonly primaryContact?: ContactPerson;

    readonly operationalDetails?:
    NgoOperationalDetails;

    readonly defaultDeliveryLocation?: Location;

}


/**
 * NGO dashboard statistics.
 */
export interface NgoStatistics {

    readonly totalRequests: number;

    readonly pendingRequests: number;

    readonly approvedRequests: number;

    readonly activeAllocations: number;

    readonly activeCollectors: number;

    readonly scheduledPickups: number;

    readonly completedPickups: number;

    readonly completedDistributions: number;

    readonly mealsDistributed?: number;

    readonly foodWeightRescuedKg?: number;

    readonly beneficiariesReached?: number;

}