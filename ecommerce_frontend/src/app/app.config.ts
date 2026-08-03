import { ApplicationConfig } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

import { routes } from './app.routes';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { loadingInterceptor, errorInterceptor } from './core/interceptors/http.interceptors';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      routes,
      withComponentInputBinding(),  // enables route param binding via @Input()
      withViewTransitions()          // smooth page transitions
    ),
    provideHttpClient(
      withInterceptors([
        loadingInterceptor,  // must be first — wraps all requests
        authInterceptor,     // attaches token, handles 401 refresh
        errorInterceptor,    // global error notifications + retry
      ])
    ),
    provideAnimationsAsync(), // Angular Material requires animations
  ],
};
