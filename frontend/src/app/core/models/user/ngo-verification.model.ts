/**
 * FoodBridge NGO Verification Models
 *
 * Task: FE-005.04
 *
 * Defines organization verification documents,
 * applications and administrative review.
 */

import type {

    VersionedBaseEntity,

    EntityId,

    IsoDateTimeString,

    Attachment,

    VerificationStatus,

    StatusTransition,

} from '../common';


/**
 * Supported verification document categories.
 *
 * Actual document requirements will be
 * determined by the verification policy.
 */
export const NGO_DOCUMENT_TYPES = {

    REGISTRATION_CERTIFICATE:
        'REGISTRATION_CERTIFICATE',

    ORGANIZATION_PAN:
        'ORGANIZATION_PAN',

    ADDRESS_PROOF:
        'ADDRESS_PROOF',

    AUTHORIZATION_LETTER:
        'AUTHORIZATION_LETTER',

    OTHER:
        'OTHER',

} as const;


export type NgoDocumentType =
    typeof NGO_DOCUMENT_TYPES[
    keyof typeof NGO_DOCUMENT_TYPES
    ];


/**
 * Individual document review status.
 */
export const DOCUMENT_REVIEW_STATUSES = {

    PENDING: 'PENDING',

    ACCEPTED: 'ACCEPTED',

    REJECTED: 'REJECTED',

} as const;


export type DocumentReviewStatus =
    typeof DOCUMENT_REVIEW_STATUSES[
    keyof typeof DOCUMENT_REVIEW_STATUSES
    ];


/**
 * NGO verification document.
 */
export interface NgoVerificationDocument {

    readonly id: EntityId;

    readonly documentType: NgoDocumentType;

    readonly attachment: Attachment;

    readonly status: DocumentReviewStatus;

    readonly uploadedAt: IsoDateTimeString;

    readonly reviewedAt?: IsoDateTimeString;

    readonly reviewedBy?: EntityId;

    readonly reviewRemarks?: string;

}


/**
 * NGO verification application.
 */
export interface NgoVerification
    extends VersionedBaseEntity {

    readonly ngoId: EntityId;

    readonly status: VerificationStatus;

    readonly documents:
    readonly NgoVerificationDocument[];

    readonly submittedAt?: IsoDateTimeString;

    readonly submittedBy?: EntityId;

    readonly reviewStartedAt?: IsoDateTimeString;

    readonly reviewedAt?: IsoDateTimeString;

    readonly reviewedBy?: EntityId;

    readonly approvedAt?: IsoDateTimeString;

    readonly rejectionReason?: string;

    readonly applicantRemarks?: string;

    readonly timeline:
    readonly StatusTransition<VerificationStatus>[];

}


/**
 * Adds an already-uploaded document
 * to a verification application.
 */
export interface AddVerificationDocumentRequest {

    readonly documentType: NgoDocumentType;

    readonly attachmentId: EntityId;

}


/**
 * Verification submission request.
 */
export interface SubmitNgoVerificationRequest {

    readonly remarks?: string;

}


/**
 * Individual verification document decision.
 */
export interface VerificationDocumentDecision {

    readonly documentId: EntityId;

    readonly status:
    'ACCEPTED' | 'REJECTED';

    readonly remarks?: string;

}


/**
 * Administrative verification decision.
 */
export type ReviewNgoVerificationRequest =

    | {

        readonly decision: 'APPROVED';

        readonly version: number;

        readonly remarks?: string;

        readonly documentDecisions?:
        readonly VerificationDocumentDecision[];

    }

    | {

        readonly decision: 'REJECTED';

        readonly version: number;

        readonly rejectionReason: string;

        readonly documentDecisions?:
        readonly VerificationDocumentDecision[];

    };


/**
 * NGO verification queue filters.
 */
export interface NgoVerificationFilterParams {

    readonly search?: string;

    readonly status?: VerificationStatus;

    readonly submittedFrom?: IsoDateTimeString;

    readonly submittedTo?: IsoDateTimeString;

}