import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { MATERIAL } from '../../../shared/material';
import { ProductsService } from '../../../services/products.service';
import { MovementsService } from '../../../services/movements.service';
import { StockMovement } from '../../../models/movement.model';

type Tipo = 'ENTRADA' | 'SAIDA';

@Component({
  standalone: true,
  selector: 'app-movement-dialog',
  imports: [CommonModule, ReactiveFormsModule, ...MATERIAL],
  templateUrl: './movement-dialog.component.html',
  styleUrl: './movement-dialog.component.scss',
})
export class MovementDialogComponent {
  private fb = inject(FormBuilder);
  private ref = inject(MatDialogRef<MovementDialogComponent>);
  private products = inject(ProductsService);
  private movements = inject(MovementsService);

  productsList = this.products.snapshot();
  units: { unidade: string; fator: number }[] = [];

  form = this.fb.group({
    codigoProduto: [null as number | null, Validators.required],
    unidade: ['UN', Validators.required],
    tipo: ['ENTRADA' as Tipo, Validators.required],
    quantidade: [1, [Validators.required, Validators.min(1)]],
    descricao: ['', [Validators.required, Validators.maxLength(80)]],
    data: [new Date(), Validators.required],
  });

  errorMsg = '';

  constructor() {
    this.form.controls.codigoProduto.valueChanges.subscribe(code => {
      const p = code ? this.products.byCode(code) : undefined;
      this.units = p?.unidade ?? [];
      this.form.controls.unidade.setValue(this.units[0]?.unidade ?? 'UN');
    });
  }

  close(): void {
    this.ref.close();
  }

  save(): void {
    this.errorMsg = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const v = this.form.getRawValue();
    const prod = this.products.byCode(v.codigoProduto!);
    if (!prod) {
      this.errorMsg = 'Produto inválido';
      return;
    }

    const unit = prod.unidade.find(u => u.unidade === v.unidade);
    const fator = unit?.fator ?? 1;

    const qtdeBase = (v.quantidade ?? 0) * fator;
    const signed = v.tipo === 'SAIDA' ? -qtdeBase : qtdeBase;

    const movement: StockMovement = {
      id: crypto.randomUUID(),
      descricao: v.descricao!,
      codigoProduto: v.codigoProduto!,
      data: (v.data as Date).toISOString(),
      qtde: signed,
    };

    try {
      this.movements.add(movement);
      this.ref.close(true);
    } catch (e: any) {
      this.errorMsg = e?.message ?? 'Erro ao lançar movimentação';
    }
  }
}
