/**
 * FoodBridge Distribution Evidence Models
 *
 * Task: FE-005.07
 */

import type {
    BaseEntity,
    EntityId,
    IsoDateTimeString,
    Attachment,
} from '../common';


export const DISTRIBUTION_EVIDENCE_TYPES = {

    FOOD_PREPARATION_AREA:
        'FOOD_PREPARATION_AREA',

    FOOD_PACKAGES:
        'FOOD_PACKAGES',

    DISTRIBUTION_SITE:
        'DISTRIBUTION_SITE',

    NON_IDENTIFYING_ACTIVITY:
        'NON_IDENTIFYING_ACTIVITY',

    ORGANIZATION_RECORD:
        'ORGANIZATION_RECORD',

    OTHER:
        'OTHER',

} as const;


export type DistributionEvidenceType =
    typeof DISTRIBUTION_EVIDENCE_TYPES[
    keyof typeof DISTRIBUTION_EVIDENCE_TYPES
    ];


export const EVIDENCE_REVIEW_STATUSES = {

    PENDING: 'PENDING',

    APPROVED: 'APPROVED',

    REJECTED: 'REJECTED',

} as const;


export type EvidenceReviewStatus =
    typeof EVIDENCE_REVIEW_STATUSES[
    keyof typeof EVIDENCE_REVIEW_STATUSES
    ];


export type EvidenceVisibility =
    | 'RESTRICTED'
    | 'ORGANIZATION_ONLY';


export interface EvidencePrivacyDeclaration {

    readonly containsIdentifiablePeople: boolean;

    readonly containsPersonalInformation: boolean;

    readonly privacyPolicyAccepted: true;

}


export interface DistributionEvidence
    extends BaseEntity {

    readonly distributionId: EntityId;

    readonly type: DistributionEvidenceType;

    readonly attachment: Attachment;

    readonly uploadedBy: EntityId;

    readonly capturedAt?: IsoDateTimeString;

    readonly description?: string;

    readonly visibility: EvidenceVisibility;

    readonly privacyDeclaration:
    EvidencePrivacyDeclaration;

    readonly reviewStatus: EvidenceReviewStatus;

    readonly reviewedAt?: IsoDateTimeString;

    readonly reviewRemarks?: string;

}


export interface AddDistributionEvidenceRequest {

    readonly version: number;

    readonly attachmentId: EntityId;

    readonly type: DistributionEvidenceType;

    readonly capturedAt?: IsoDateTimeString;

    readonly description?: string;

    readonly privacyDeclaration:
    EvidencePrivacyDeclaration;

}


/**
 * Aggregate beneficiary statistics only.
 *
 * No beneficiary identities are required.
 */
export interface BeneficiaryStatistics {

    readonly peopleServed: number;

    readonly householdsServed?: number;

    readonly mealsServed?: number;

    readonly countMethod:
    | 'ACTUAL'
    | 'ESTIMATED';

    readonly estimationNotes?: string;

}


export function hasValidBeneficiaryStatistics(
    statistics: BeneficiaryStatistics,
): boolean {

    const counts = [

        statistics.peopleServed,

        statistics.householdsServed,

        statistics.mealsServed,

    ];

    const countsValid = counts.every(value =>

        value === undefined ||

        (
            Number.isSafeInteger(value) &&
            value >= 0
        )

    );

    if (!countsValid) {

        return false;

    }

    if (statistics.countMethod === 'ESTIMATED') {

        return Boolean(
            statistics.estimationNotes?.trim(),
        );

    }

    return statistics.countMethod === 'ACTUAL';

}