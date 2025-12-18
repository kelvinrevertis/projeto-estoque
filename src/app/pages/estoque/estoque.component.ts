import { Component, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MATERIAL } from '../../shared/material';
import { ProductsService } from '../../services/products.service';
import { MovementsService } from '../../services/movements.service';
import { StockMovement } from '../../models/movement.model';
import { MovementDialogComponent } from './movement-dialog/movement-dialog.component';
import { combineLatest } from 'rxjs';

type TipoFiltro = 'TODOS' | 'ENTRADA' | 'SAIDA';

@Component({
  standalone: true,
  selector: 'app-estoque',
  imports: [CommonModule, ReactiveFormsModule, ...MATERIAL],
  templateUrl: './estoque.component.html',
  styleUrl: './estoque.component.scss',
})
export class EstoqueComponent {
  private fb = inject(FormBuilder);
  private products = inject(ProductsService);
  private movements = inject(MovementsService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  displayedColumns = ['data', 'produto', 'descricao', 'qtde', 'acoes'];
  dataSource = new MatTableDataSource<StockMovement>([]);

  productsList = this.products.snapshot();

  filters = this.fb.group({
    texto: [''],
    codigoProduto: [null as number | null],
    tipo: ['TODOS' as TipoFiltro],
    de: [null as Date | null],
    ate: [null as Date | null],
  });

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor() {
    combineLatest([this.products.products$, this.movements.movements$]).subscribe(
      ([prods, movs]) => {
        if (prods) this.productsList = prods;
        this.applyFilters(movs);
      }
    );

    this.filters.valueChanges.subscribe(() => {
      this.applyFilters(this.movements['\u005fmovements$'].value);
    });
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  productLabel(code: number): string {
    const p = this.products.byCode(code);
    return p ? `${p.codigoProduto} - ${p.descricaoProduto}` : String(code);
  }

  abs(n: number): number {
    return Math.abs(n);
  }

  tipoMov(m: StockMovement): 'Entrada' | 'Saída' {
    return m.qtde >= 0 ? 'Entrada' : 'Saída';
  }

  canReverse(m: StockMovement): boolean {
    return !m.reversedFromId && !this.movements.isReversed(m.id);
  }

  openNewMovement(): void {
    this.dialog.open(MovementDialogComponent, { width: '560px' });
  }

  reverse(m: StockMovement): void {
    try {
      this.movements.reverse(m.id);
      this.snack.open('Movimentação estornada com sucesso', 'OK', { duration: 2500 });
    } catch (e: any) {
      this.snack.open(e?.message ?? 'Erro ao estornar', 'OK', { duration: 3000 });
    }
  }

  private applyFilters(list: StockMovement[]): void {
    const { texto, codigoProduto, tipo, de, ate } = this.filters.value;

    const t = (texto ?? '').trim().toLowerCase();
    const start = de ? new Date(de).getTime() : null;
    const end = ate ? new Date(ate).getTime() : null;

    const filtered = list.filter(m => {
      if (codigoProduto && m.codigoProduto !== codigoProduto) return false;

      if (tipo === 'ENTRADA' && m.qtde < 0) return false;
      if (tipo === 'SAIDA' && m.qtde >= 0) return false;

      const dt = new Date(m.data).getTime();
      if (start !== null && dt < start) return false;
      if (end !== null && dt > end) return false;

      if (t) {
        const hay = `${m.id} ${m.descricao} ${this.productLabel(m.codigoProduto)}`.toLowerCase();
        if (!hay.includes(t)) return false;
      }

      return true;
    });

    this.dataSource.data = filtered;
  }
}
