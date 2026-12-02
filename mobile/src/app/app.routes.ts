import type { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'atendimento',
    loadComponent: () => import('./atendimento/atendimento.page').then((m) => m.AtendimentoPage),
  },
  {
    path: 'gestao',
    loadComponent: () => import('./gestao/gestao.page').then((m) => m.GestaoPage),
  },
];
