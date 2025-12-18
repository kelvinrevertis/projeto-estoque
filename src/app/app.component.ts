import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MATERIAL } from './shared/material';
import { ProductsService } from './services/products.service';
import { MovementsService } from './services/movements.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterOutlet, ...MATERIAL],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  constructor(products: ProductsService, movements: MovementsService) {
    movements.init();
    void products.init();
  }
}
