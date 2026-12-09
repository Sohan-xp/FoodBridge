/**
 * FoodBridge Audit Models
 *
 * Task: FE-005.03
 *
 * Defines reusable audit information
 * and entity modification metadata.
 */

import type {
    EntityId,
    IsoDateTimeString,
} from './base-entity.model';


/**
 * Supported audit actor categories.
 */
export const AUDIT_ACTOR_TYPES = {

    USER: 'USER',

    SYSTEM: 'SYSTEM',

} as const;


export type AuditActorType =
    typeof AUDIT_ACTOR_TYPES[
    keyof typeof AUDIT_ACTOR_TYPES
    ];


/**
 * Identifies the actor responsible
 * for an operation.
 */
export interface AuditActor {

    readonly type: AuditActorType;

    readonly userId?: EntityId;

    readonly displayName?: string;

}


/**
 * Common entity audit information.
 */
export interface AuditMetadata {

    readonly createdBy?: AuditActor;

    readonly updatedBy?: AuditActor;

    readonly createdAt: IsoDateTimeString;

    readonly updatedAt: IsoDateTimeString;

}


/**
 * Optional deletion metadata.
 *
 * Used by resources supporting soft deletion.
 */
export interface SoftDeleteMetadata {

    readonly deletedAt: IsoDateTimeString | null;

    readonly deletedBy?: AuditActor;

}


/**
 * Records a single entity lifecycle transition.
 */
export interface StatusTransition<TStatus extends string> {

    readonly previousStatus: TStatus | null;

    readonly newStatus: TStatus;

    readonly changedAt: IsoDateTimeString;

    readonly changedBy: AuditActor;

    readonly reason?: string;

}


/**
 * Generic entity lifecycle timeline.
 */
export interface EntityTimeline<TStatus extends string> {

    readonly entityId: EntityId;

    readonly transitions:
    readonly StatusTransition<TStatus>[];

}