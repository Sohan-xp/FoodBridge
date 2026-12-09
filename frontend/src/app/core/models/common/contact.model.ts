/**
 * FoodBridge Contact Models
 *
 * Task: FE-005.03
 *
 * Defines reusable contact information
 * and communication preferences.
 */


/**
 * Supported communication channels.
 */
export const CONTACT_CHANNELS = {

    EMAIL: 'EMAIL',

    PHONE: 'PHONE',

    SMS: 'SMS',

    WHATSAPP: 'WHATSAPP',

} as const;


export type ContactChannel =
    typeof CONTACT_CHANNELS[
    keyof typeof CONTACT_CHANNELS
    ];


/**
 * Standard contact information.
 *
 * Phone numbers should be normalized
 * into international format where possible.
 */
export interface ContactInformation {

    readonly email?: string;

    readonly phoneNumber?: string;

    readonly alternatePhoneNumber?: string;

}


/**
 * Contact person associated with a
 * donation, organization or pickup.
 */
export interface ContactPerson
    extends ContactInformation {

    readonly fullName: string;

    readonly designation?: string;

}


/**
 * Organization contact information.
 */
export interface OrganizationContact
    extends ContactInformation {

    readonly website?: string;

    readonly primaryContact?: ContactPerson;

}


/**
 * Preferred communication settings.
 */
export interface ContactPreferences {

    readonly preferredChannel?: ContactChannel;

    readonly emailNotifications: boolean;

    readonly smsNotifications: boolean;

    readonly inAppNotifications: boolean;

}


/**
 * Default country calling code for India.
 */
export const DEFAULT_PHONE_COUNTRY_CODE = '+91';