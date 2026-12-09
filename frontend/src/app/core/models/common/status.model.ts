/**
 * FoodBridge Common Status Models
 *
 * Task: FE-005.03
 *
 * Defines reusable account, verification,
 * resource and asynchronous operation states.
 */


/**
 * Common account lifecycle states.
 */
export const ACCOUNT_STATUSES = {

    PENDING_ACTIVATION:
        'PENDING_ACTIVATION',

    ACTIVE:
        'ACTIVE',

    SUSPENDED:
        'SUSPENDED',

    DISABLED:
        'DISABLED',

} as const;


export type AccountStatus =
    typeof ACCOUNT_STATUSES[
    keyof typeof ACCOUNT_STATUSES
    ];


/**
 * Common verification lifecycle states.
 */
export const VERIFICATION_STATUSES = {

    NOT_SUBMITTED:
        'NOT_SUBMITTED',

    PENDING:
        'PENDING',

    UNDER_REVIEW:
        'UNDER_REVIEW',

    APPROVED:
        'APPROVED',

    REJECTED:
        'REJECTED',

} as const;


export type VerificationStatus =
    typeof VERIFICATION_STATUSES[
    keyof typeof VERIFICATION_STATUSES
    ];


/**
 * Generic resource availability states.
 */
export const RESOURCE_STATUSES = {

    ACTIVE:
        'ACTIVE',

    INACTIVE:
        'INACTIVE',

    ARCHIVED:
        'ARCHIVED',

} as const;


export type ResourceStatus =
    typeof RESOURCE_STATUSES[
    keyof typeof RESOURCE_STATUSES
    ];


/**
 * Frontend asynchronous operation states.
 */
export const ASYNC_STATUSES = {

    IDLE:
        'IDLE',

    LOADING:
        'LOADING',

    SUCCESS:
        'SUCCESS',

    ERROR:
        'ERROR',

} as const;


export type AsyncStatus =
    typeof ASYNC_STATUSES[
    keyof typeof ASYNC_STATUSES
    ];


/**
 * Reusable asynchronous operation state.
 */
export type AsyncState<T> =

    | {

        readonly status: 'IDLE';

    }

    | {

        readonly status: 'LOADING';

        readonly previousData?: T;

    }

    | {

        readonly status: 'SUCCESS';

        readonly data: T;

    }

    | {

        readonly status: 'ERROR';

        readonly errorMessage: string;

        readonly previousData?: T;

    };


/**
 * Common presentation tones for
 * future status components.
 */
export type StatusTone =

    | 'neutral'

    | 'info'

    | 'success'

    | 'warning'

    | 'danger';


/**
 * Generic status presentation contract.
 */
export interface StatusPresentation {

    readonly label: string;

    readonly tone: StatusTone;

}