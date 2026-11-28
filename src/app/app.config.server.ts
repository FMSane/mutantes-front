import { mergeApplicationConfig, ApplicationConfig, inject, REQUEST } from '@angular/core';
import { provideServerRendering } from '@angular/platform-server';
import { provideServerRoutesConfig } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { INITIAL_LANG, detectServerLang } from './core/services/language.service';

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(),
    provideServerRoutesConfig(serverRoutes),
    {
      provide: INITIAL_LANG,
      useFactory: () => detectServerLang(inject(REQUEST, { optional: true })),
    },
  ],
};

export const config = mergeApplicationConfig(appConfig, serverConfig);