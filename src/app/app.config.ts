import { ApplicationConfig, provideZonelessChangeDetection, importProvidersFrom } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { LucideAngularModule, Workflow, Users, Filter, GitFork, Zap, Clock, CircleStop, Code2, Copy, X, Trash2, Save, ChevronRight, ChevronLeft, ChevronDown, Plus, Minus, Search, Undo, Redo, CheckCircle, AlertCircle, Info, Download } from 'lucide-angular';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    // Use zoneless change detection — no Zone.js import required
    provideZonelessChangeDetection(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(),
    provideAnimationsAsync(),
    importProvidersFrom(LucideAngularModule.pick({ Workflow, Users, Filter, GitFork, Zap, Clock, CircleStop, Code2, Copy, X, Trash2, Save, ChevronRight, ChevronLeft, ChevronDown, Plus, Minus, Search, Undo, Redo, CheckCircle, AlertCircle, Info, Download }))
  ]
};
