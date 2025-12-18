export interface ProductUnit {
    unidade: string;
    fator: number;
  }
  
  export interface Product {
    codigoProduto: number;
    descricaoProduto: string;
    estoque: number;
    unidade: ProductUnit[];
  }
  