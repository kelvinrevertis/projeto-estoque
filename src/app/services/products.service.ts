import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, firstValueFrom } from 'rxjs';
import { Product } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductsService {
  private readonly _products$ = new BehaviorSubject<Product[] | null>(null);
  products$ = this._products$.asObservable();

  private base: Product[] = [];

  constructor(private http: HttpClient) {}

  async init(): Promise<void> {
    if (this._products$.value) return;

    const data = await firstValueFrom(
      this.http.get<Product[]>('/assets/products.json')
    );

    this.base = data;
    this._products$.next(data);
  }

  snapshot(): Product[] {
    return this._products$.value ?? [];
  }

  byCode(code: number): Product | undefined {
    return this.snapshot().find(p => p.codigoProduto === code);
  }

  updateStock(code: number, deltaBaseUnits: number): void {
    const next = this.snapshot().map(p =>
      p.codigoProduto === code ? { ...p, estoque: p.estoque + deltaBaseUnits } : p
    );
    this._products$.next(next);
  }
}
