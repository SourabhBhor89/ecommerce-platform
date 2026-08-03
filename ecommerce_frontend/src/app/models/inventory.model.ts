export interface StockUpdateRequest {
  productId: number;
  quantity: number;
}

export interface StockResponse {
  productId: number;
  quantity: number;
  inStock: boolean;
}
