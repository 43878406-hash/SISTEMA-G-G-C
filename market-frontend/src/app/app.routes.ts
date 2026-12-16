import { Routes } from '@angular/router';
import { Login } from './login/login';
import { Dashboard } from './dashboard/dashboard';
import { authGuard } from './shared/guard/auth.guard';
import { MainLayout } from './layout/main-layout/main-layout';
import { Puesto } from './puesto/puesto';
import { Debts } from './debts/debts';
import { Charge } from './charge/charge';
import { Transfer } from './transfer/transfer';
import { Morosos } from './morosos/morosos';
import { Duenos } from './duenos/duenos';

export const routes: Routes = [
  { path: 'login', component: Login },
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: 'dashboard', component: Dashboard, canActivate: [authGuard]
      },
      { path: 'puesto/:id', component: Puesto, canActivate: [authGuard] },
      { path: 'deudas/:stallId', component: Debts, canActivate: [authGuard] },
      { path: 'cargos', component: Charge, canActivate: [authGuard] },
      { path: 'traspasos', component: Transfer, canActivate: [authGuard] },
      { path: 'morosos', component: Morosos, canActivate: [authGuard] },
      { path: 'duenos', component: Duenos, canActivate: [authGuard] },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
];