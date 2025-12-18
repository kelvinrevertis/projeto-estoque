import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatTableDataSource } from '@angular/material/table';
import { firstValueFrom } from 'rxjs';

import { MATERIAL } from '../../shared/material';
import { CommissionsService, RankingRow, Sale } from '../../services/commissions.service';

@Component({
  standalone: true,
  selector: 'app-comissoes',
  imports: [CommonModule, ...MATERIAL],
  templateUrl: './comissoes.component.html',
  styleUrl: './comissoes.component.scss',
})
export class ComissoesComponent {
  private http = inject(HttpClient);
  private commissions = inject(CommissionsService);
  private cdr = inject(ChangeDetectorRef);

  loading = true;
  errorMsg = '';

  displayedColumns = ['rank', 'vendedor', 'qtdVendas', 'totalVendas', 'totalComissao'];
  dataSource = new MatTableDataSource<RankingRow>([]);

  async ngOnInit(): Promise<void> {
    try {
      const resp = await firstValueFrom(
        this.http.get<{ vendas: Sale[] }>('/assets/vendas.json')
      );

      const ranking = this.commissions.buildRanking(resp?.vendas ?? []);
      this.dataSource.data = ranking;
    } catch (e) {
      console.error('Erro ao carregar /assets/vendas.json', e);
      this.errorMsg = 'Falha ao carregar vendas.json. Verifique o console/network.';
    } finally {
      this.loading = false;

      // Garante que a tela atualiza mesmo em setups com fetch/zoneless/HMR
      this.cdr.detectChanges();
    }
  }
}
