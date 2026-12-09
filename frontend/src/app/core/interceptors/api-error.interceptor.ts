/**
 * FoodBridge API Error Interceptor
 *
 * Task: FE-005.13
 */

import {
    inject,
} from '@angular/core';

import type {
    HttpInterceptorFn,
} from '@angular/common/http';

import {
    catchError,
    throwError,
} from 'rxjs';

import {
    AppConfigService,
} from '../config/app-config.service';

import {
    ErrorHandlerService,
} from '../services/error/error-handler.service';

import {
    isFoodBridgeApiUrl,
} from '../services/api/api-url.utils';


export const apiErrorInterceptor:
    HttpInterceptorFn = (

        request,

        next,

    ) => {

        const config =
            inject(AppConfigService);


        const isApiRequest =
            isFoodBridgeApiUrl(

                request.url,

                config.apiBaseUrl,

                window.location.origin,

            );


        /**
         * External requests retain their
         * normal Angular HTTP behaviour.
         */
        if (!isApiRequest) {

            return next(request);

        }


        const errorHandler =
            inject(ErrorHandlerService);


        return next(request).pipe(

            catchError((error: unknown) => {

                const normalized =
                    errorHandler.handle(

                        error,

                        {

                            method:
                                request.method,

                        },

                    );

                return throwError(
                    () => normalized,
                );

            }),

        );

    };