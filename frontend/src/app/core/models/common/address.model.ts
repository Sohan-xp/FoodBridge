/**
 * FoodBridge Address Models
 *
 * Task: FE-005.03
 *
 * Defines reusable address structures
 * for organizations and operational locations.
 */

import type {
    EntityId,
} from './base-entity.model';


/**
 * Supported address categories.
 */
export const ADDRESS_TYPES = {

    HOME: 'HOME',

    BUSINESS: 'BUSINESS',

    OFFICE: 'OFFICE',

    PICKUP: 'PICKUP',

    DISTRIBUTION: 'DISTRIBUTION',

    OTHER: 'OTHER',

} as const;


export type AddressType =
    typeof ADDRESS_TYPES[
    keyof typeof ADDRESS_TYPES
    ];


/**
 * Standard postal address.
 */
export interface Address {

    readonly addressLine1: string;

    readonly addressLine2?: string;

    readonly landmark?: string;

    readonly locality?: string;

    readonly city: string;

    readonly district?: string;

    readonly state: string;

    readonly postalCode: string;

    readonly countryCode: string;

}


/**
 * Saved address associated with a user
 * or organization.
 */
export interface SavedAddress
    extends Address {

    readonly id: EntityId;

    readonly label: string;

    readonly type: AddressType;

    readonly isDefault: boolean;

}


/**
 * Default country configuration.
 */
export const DEFAULT_COUNTRY_CODE = 'IN';