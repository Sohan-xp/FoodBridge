import { TestBed } from '@angular/core/testing';

import { beforeEach, describe, expect, it } from 'vitest';

import { AppConfigService } from './app-config.service';

import { environment } from '../../../environments/environment';

describe('AppConfigService', () => {
    let service: AppConfigService;

    beforeEach(() => {
        TestBed.configureTestingModule({});

        service = TestBed.inject(AppConfigService);
    });

    it('should create the configuration service', () => {
        expect(service).toBeTruthy();
    });

    it('should return the application name', () => {
        expect(service.appName).toBe('FoodBridge');
    });

    it('should return the configured version', () => {
        expect(service.appVersion).toBe(environment.appVersion);
    });

    it('should return the active environment', () => {
        expect(service.environmentName)
            .toBe(environment.environmentName);
    });

    it('should return the configured API base URL', () => {
        expect(service.apiBaseUrl).toBe('/api/v1');
    });

    it('should return the configured mock API mode', () => {
        expect(service.useMockApi)
            .toBe(environment.useMockApi);
    });

    it('should generate an API endpoint', () => {
        expect(service.getApiUrl('donations'))
            .toBe('/api/v1/donations');
    });

    it('should normalize endpoint slashes', () => {
        expect(service.getApiUrl('/auth/login'))
            .toBe('/api/v1/auth/login');
    });

    it('should return the configured timeout', () => {
        expect(service.apiTimeout).toBe(15000);
    });

    it('should return the configured PWA feature flag', () => {
        expect(service.isFeatureEnabled('pwa'))
            .toBe(environment.features.pwa);
    });

    it('should return a configuration copy', () => {
        expect(service.getConfiguration())
            .toEqual(environment);

        expect(service.getConfiguration())
            .not.toBe(environment);
    });
});