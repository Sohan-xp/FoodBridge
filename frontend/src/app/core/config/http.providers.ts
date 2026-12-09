/**
 * FoodBridge Default HTTP Providers
 *
 * Task: FE-005.14
 *
 * Used by integration and production builds.
 *
 * IMPORTANT:
 * Do not import mock services, mock interceptors
 * or seed data into this file.
 */

import type {
    EnvironmentProviders,
} from '@angular/core';

import {
    provideHttpClient,
    withInterceptors,
} from '@angular/common/http';

import {
    apiErrorInterceptor,
} from '../interceptors/api-error.interceptor';

import {
    authorizationInterceptor,
} from '../interceptors/authorization.interceptor';


export function provideFoodBridgeHttp():
    EnvironmentProviders {

    return provideHttpClient(

        withInterceptors([

            apiErrorInterceptor,

            authorizationInterceptor,

        ]),

    );

}