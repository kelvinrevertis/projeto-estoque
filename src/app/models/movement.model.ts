export interface StockMovement {
    id: string;
    descricao: string;
    codigoProduto: number;
    data: string; 
    qtde: number; 
    reversedFromId?: string;
  }
  