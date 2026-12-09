/**
 * FoodBridge OTP Handover Models
 *
 * Task: FE-005.07
 */

import type {
    VersionedBaseEntity,
    EntityId,
    IsoDateTimeString,
    Quantity,
} from '../common';


export const OTP_STATUSES = {

    NOT_GENERATED: 'NOT_GENERATED',

    ACTIVE: 'ACTIVE',

    VERIFIED: 'VERIFIED',

    EXPIRED: 'EXPIRED',

    REVOKED: 'REVOKED',

    LOCKED: 'LOCKED',

} as const;


export type OtpStatus =
    typeof OTP_STATUSES[keyof typeof OTP_STATUSES];


export const HANDOVER_STATUSES = {

    PENDING: 'PENDING',

    COMPLETED: 'COMPLETED',

    CANCELLED: 'CANCELLED',

} as const;


export type HandoverStatus =
    typeof HANDOVER_STATUSES[
    keyof typeof HANDOVER_STATUSES
    ];


/**
 * Non-secret challenge metadata.
 */
export interface HandoverOtpChallenge {

    readonly challengeId: EntityId;

    readonly pickupId: EntityId;

    readonly inspectionId: EntityId;

    readonly assignmentId: EntityId;

    readonly quantity: Quantity;

    readonly status: OtpStatus;

    readonly generatedAt: IsoDateTimeString;

    readonly expiresAt: IsoDateTimeString;

    readonly remainingAttempts?: number;

}


/**
 * Authorized donor-only OTP response.
 *
 * Raw OTP must never be included
 * in general pickup responses.
 */
export interface GenerateHandoverOtpResponse {

    readonly challenge: HandoverOtpChallenge;

    readonly otp: string;

}


export interface GenerateHandoverOtpRequest {

    readonly pickupVersion: number;

    readonly inspectionId: EntityId;

    readonly quantity: Quantity;

}


export interface VerifyHandoverOtpRequest {

    readonly pickupVersion: number;

    readonly allocationVersion: number;

    readonly donationVersion: number;

    readonly challengeId: EntityId;

    readonly otp: string;

}


/**
 * Immutable completed handover information.
 *
 * Raw OTP is deliberately excluded.
 */
export interface FoodHandover
    extends VersionedBaseEntity {

    readonly pickupId: EntityId;

    readonly allocationId: EntityId;

    readonly inspectionId: EntityId;

    readonly assignmentId: EntityId;

    readonly donorId: EntityId;

    readonly collectorId: EntityId;

    readonly handedOverQuantity: Quantity;

    readonly status: 'COMPLETED';

    readonly verifiedAt: IsoDateTimeString;

    readonly handedOverAt: IsoDateTimeString;

}


export interface HandoverOtpState {

    readonly status: OtpStatus;

    readonly challenge?: HandoverOtpChallenge;

    readonly verifiedAt?: IsoDateTimeString;

}


/**
 * Proposed mock OTP configuration.
 *
 * Actual values are controlled by backend policy.
 */
export const HANDOVER_OTP_DEFAULTS = {

    LENGTH: 6,

    EXPIRY_SECONDS: 300,

    MAX_ATTEMPTS: 5,

} as const;


export function isValidHandoverOtpFormat(
    value: string,
): boolean {

    return /^\d{6}$/.test(value);

}


export function isHandoverChallengeExpired(
    challenge: HandoverOtpChallenge,
    referenceTime: number = Date.now(),
): boolean {

    const expiresAt = Date.parse(
        challenge.expiresAt,
    );

    return (

        !Number.isFinite(expiresAt) ||

        !Number.isFinite(referenceTime) ||

        expiresAt <= referenceTime

    );

}