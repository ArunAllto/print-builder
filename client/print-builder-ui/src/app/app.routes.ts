import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./home/home.component').then(m => m.HomeComponent) },
  { path: 'editor', loadComponent: () => import('./editor/editor.component').then(m => m.EditorComponent) },
  { path: 'editor/:id', loadComponent: () => import('./editor/editor.component').then(m => m.EditorComponent) },
];
