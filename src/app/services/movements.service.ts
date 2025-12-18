import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { StockMovement } from '../models/movement.model';
import { ProductsService } from './products.service';

const LS_KEY = 'movements_v1';

@Injectable({ providedIn: 'root' })
export class MovementsService {
  private readonly _movements$ = new BehaviorSubject<StockMovement[]>([]);
  movements$ = this._movements$.asObservable();

  constructor(private products: ProductsService) {}

  init(): void {
    const saved = localStorage.getItem(LS_KEY);
    if (saved) this._movements$.next(JSON.parse(saved));
  }

  add(m: StockMovement): void {
    if (this._movements$.value.some(x => x.id === m.id)) {
      throw new Error('ID já existe');
    }

    const prod = this.products.byCode(m.codigoProduto);
    if (!prod) throw new Error('Produto não encontrado');

    const newStock = prod.estoque + m.qtde;
    if (newStock < 0) throw new Error('Estoque insuficiente');

    this.products.updateStock(m.codigoProduto, m.qtde);

    const next = [m, ...this._movements$.value];
    this._movements$.next(next);
    this.persist();
  }

  isReversed(originalId: string): boolean {
    return this._movements$.value.some(m => m.reversedFromId === originalId);
  }

  reverse(originalId: string): void {
    if (this.isReversed(originalId)) throw new Error('Movimentação já estornada');

    const original = this._movements$.value.find(m => m.id === originalId);
    if (!original) throw new Error('Movimentação não encontrada');

    if (original.reversedFromId) throw new Error('Estorno não pode ser estornado');

    const estorno: StockMovement = {
      id: crypto.randomUUID(),
      descricao: `ESTORNO: ${original.descricao}`,
      codigoProduto: original.codigoProduto,
      data: new Date().toISOString(),
      qtde: -original.qtde,
      reversedFromId: original.id,
    };

    this.add(estorno);
  }

  private persist(): void {
    localStorage.setItem(LS_KEY, JSON.stringify(this._movements$.value));
  }
}
