/**
 * FoodBridge Mock API Types
 *
 * Task: FE-005.11
 */

import type {
    HttpRequest,
} from '@angular/common/http';

import type {
    EntityId,
    IsoDateTimeString,
} from '../../core/models';


export interface MockApiRequestContext {

    readonly request: HttpRequest<unknown>;

    readonly requestId: EntityId;

    readonly method: string;

    readonly path: string;

    readonly originalPath: string;

    readonly timestamp: IsoDateTimeString;

}


export interface MockApiResult<T = unknown> {

    readonly status: number;

    readonly message: string;

    readonly data: T;

}


/**
 * Undefined indicates that the handler
 * does not own the requested endpoint.
 */
export type MockApiHandlerResult =
    MockApiResult | undefined;


export function mockApiResult<T>(
    data: T,
    message: string = 'Request successful.',
    status: number = 200,
): MockApiResult<T> {

    return {

        status,

        message,

        data,

    };

}