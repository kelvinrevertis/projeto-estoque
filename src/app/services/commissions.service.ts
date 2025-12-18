import { Injectable } from '@angular/core';

export interface Sale {
  vendedor: string;
  valor: number;
}

export interface RankingRow {
  vendedor: string;
  qtdVendas: number;
  totalVendas: number;
  totalComissao: number;
}

@Injectable({ providedIn: 'root' })
export class CommissionsService {
  private commission(valor: number): number {
    if (valor < 100) return 0;
    if (valor < 500) return valor * 0.01;
    return valor * 0.05;
  }

  buildRanking(vendas: Sale[]): RankingRow[] {
    const map = new Map<string, RankingRow>();

    for (const v of vendas) {
      const row =
        map.get(v.vendedor) ??
        { vendedor: v.vendedor, qtdVendas: 0, totalVendas: 0, totalComissao: 0 };

      row.qtdVendas += 1;
      row.totalVendas += v.valor;
      row.totalComissao += this.commission(v.valor);

      map.set(v.vendedor, row);
    }

    return [...map.values()].sort((a, b) => b.totalVendas - a.totalVendas);
  }
}
