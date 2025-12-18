import { Routes } from '@angular/router';
import { EstoqueComponent } from './pages/estoque/estoque.component';
import { ComissoesComponent } from './pages/comissoes/comissoes.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'estoque' },
  { path: 'estoque', component: EstoqueComponent },
  { path: 'comissoes', component: ComissoesComponent },
  { path: '**', redirectTo: 'estoque' },
];
