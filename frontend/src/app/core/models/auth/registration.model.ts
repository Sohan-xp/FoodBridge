/**
 * FoodBridge Registration Models
 *
 * Task: FE-005.04
 *
 * Defines donor registration,
 * NGO registration and collector invitations.
 */

import type {

    Address,

    EntityId,

    IsoDateTimeString,

    VerificationStatus,

} from '../common';


import type {

    UserRole,

    PublicRegistrationRole,

} from '../user/role.model';


import type {
    DonorType,
} from '../user/donor.model';


import type {
    NgoType,
} from '../user/ngo.model';


/**
 * Common registration consent fields.
 */
export interface RegistrationConsent {

    readonly acceptedTerms: true;

    readonly acceptedPrivacyPolicy: true;

    readonly termsVersion: string;

    readonly privacyPolicyVersion: string;

}


/**
 * Common account registration fields.
 */
export interface BaseRegistrationRequest
    extends RegistrationConsent {

    readonly fullName: string;

    readonly email: string;

    readonly phoneNumber?: string;

    readonly password: string;

}


/**
 * Food donor registration request.
 */
export interface DonorRegistrationRequest
    extends BaseRegistrationRequest {

    readonly donorType: DonorType;

    readonly organizationName?: string;

}


/**
 * NGO organization registration request.
 */
export interface NgoRegistrationRequest
    extends BaseRegistrationRequest {

    readonly organizationName: string;

    readonly ngoType: NgoType;

    readonly registrationNumber?: string;

    readonly organizationAddress: Address;

}


/**
 * Collector invitation acceptance request.
 *
 * The backend determines the collector role,
 * organization and invited email from the token.
 */
export interface AcceptCollectorInvitationRequest
    extends RegistrationConsent {

    readonly invitationToken: string;

    readonly password: string;

    readonly fullName?: string;

    readonly phoneNumber?: string;

}


/**
 * Public registration form state.
 *
 * Password confirmation belongs to the form
 * and is not sent to the API.
 */
export interface RegistrationFormFields {

    readonly fullName: string;

    readonly email: string;

    readonly phoneNumber: string;

    readonly password: string;

    readonly confirmPassword: string;

    readonly acceptedTerms: boolean;

    readonly acceptedPrivacyPolicy: boolean;

}


/**
 * Successful public registration result.
 */
export interface RegistrationResponse {

    readonly userId: EntityId;

    readonly email: string;

    readonly role: PublicRegistrationRole;

    readonly emailVerificationRequired: boolean;

    readonly ngoVerificationStatus?:
    VerificationStatus;

}


/**
 * Successful collector invitation
 * acceptance result.
 */
export interface CollectorRegistrationResponse {

    readonly userId: EntityId;

    readonly collectorProfileId: EntityId;

    readonly ngoId: EntityId;

    readonly role: 'COLLECTOR';

    readonly emailVerificationRequired: boolean;

}


/**
 * Safe invitation details displayed
 * after validating an invitation token.
 */
export interface InvitationDetails {

    readonly invitationId: EntityId;

    readonly email: string;

    readonly organizationName: string;

    readonly fullName: string;

    readonly role: 'COLLECTOR';

    readonly expiresAt: IsoDateTimeString;

}


/**
 * Account registration result reference.
 */
export interface RegisteredAccountReference {

    readonly userId: EntityId;

    readonly role: UserRole;

}