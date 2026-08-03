import { ProductResponse } from './product.model';

export interface CartItem {
  productId: number;
  quantity: number;
  product?: ProductResponse;
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
}
