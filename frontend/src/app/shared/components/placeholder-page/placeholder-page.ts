import { Component, inject } from '@angular/core';

import { ActivatedRoute, RouterLink } from '@angular/router';

import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-placeholder-page',

  standalone: true,

  imports: [RouterLink],

  templateUrl: './placeholder-page.html',

  styleUrl: './placeholder-page.scss',
})
export class PlaceholderPage {
  private readonly route = inject(ActivatedRoute);

  protected readonly pageData = toSignal(
    this.route.data,
    {
      initialValue: this.route.snapshot.data,
    },
  );
}