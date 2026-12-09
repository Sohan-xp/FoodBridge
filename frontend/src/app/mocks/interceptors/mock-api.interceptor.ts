/**
 * FoodBridge Mock API Interceptor
 *
 * Task: FE-005.11
 * Updated: FE-005.13
 */

import {
    inject,
} from '@angular/core';

import type {
    HttpInterceptorFn,
    HttpEvent,
} from '@angular/common/http';

import {
    defer,
    of,
    throwError,
    timer,
    switchMap,
} from 'rxjs';

import type {
    Observable,
} from 'rxjs';

import {
    AppConfigService,
} from '../../core/config/app-config.service';

import {
    MOCK_API_CONFIG,
} from './mock-api.config';

import {
    createMockRequestContext,
} from './mock-request.utils';

import {
    createMockSuccessResponse,
    createMockErrorResponse,
} from './mock-response.utils';

import {
    MockApiRouterService,
} from './mock-api-router.service';


export const mockApiInterceptor:
    HttpInterceptorFn = (

        request,

        next,

    ) => {

        const config =
            inject(AppConfigService);


        /**
         * Forward integration and production
         * requests to the actual backend.
         */
        if (

            config.isProduction ||

            !config.useMockApi

        ) {

            return next(request);

        }


        const context =
            createMockRequestContext(

                request,

                config.apiBaseUrl,

            );


        if (!context) {

            return next(request);

        }


        const router =
            inject(MockApiRouterService);


        const executeRequest =
            (): Observable<HttpEvent<unknown>> => {

                return defer(() => {

                    try {

                        const result =
                            router.route(context);

                        return of(

                            createMockSuccessResponse(

                                context,

                                result,

                            ),

                        );

                    } catch (error) {

                        /**
                         * Centralized error logging is
                         * handled by apiErrorInterceptor.
                         *
                         * The mock interceptor only
                         * constructs the HTTP response.
                         */
                        return throwError(() =>

                            createMockErrorResponse(

                                context,

                                error,

                            ),

                        );

                    }

                });

            };


        return timer(

            MOCK_API_CONFIG.NETWORK_LATENCY_MS,

        ).pipe(

            switchMap(() =>
                executeRequest(),
            ),

        );

    };