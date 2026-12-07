import { TestBed } from '@angular/core/testing';

import { provideRouter } from '@angular/router';

import {
  beforeEach,
  describe,
  expect,
  it,
} from 'vitest';

import { App } from './app';

/**
 * FoodBridge Root Application Unit Tests
 *
 * Task: FE-004
 * Global Routing and Application Configuration
 */

describe('App', () => {

  beforeEach(async () => {

    await TestBed.configureTestingModule({

      imports: [App],

      providers: [
        provideRouter([]),
      ],

    }).compileComponents();

  });

  it('should create the application', () => {

    const fixture = TestBed.createComponent(App);

    expect(fixture.componentInstance).toBeTruthy();

  });

  it('should contain a root router outlet', () => {

    const fixture = TestBed.createComponent(App);

    fixture.detectChanges();

    const element: HTMLElement =
      fixture.nativeElement;

    expect(
      element.querySelector('router-outlet'),
    ).not.toBeNull();

  });

});