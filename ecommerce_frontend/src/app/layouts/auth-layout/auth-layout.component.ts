import { Component } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

/**
 * Auth Layout — shell for login and register pages.
 *
 * Structure:
 *   Full-height split screen:
 *   - Left panel: brand illustration / marketing copy (hidden on mobile)
 *   - Right panel: centered auth form card via router-outlet
 *
 * The form card itself is rendered by the child route component (Login/Register).
 */
@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, MatIconModule],
  templateUrl: './auth-layout.component.html',
  styleUrl: './auth-layout.component.scss',
})
export class AuthLayoutComponent {}
