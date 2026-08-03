import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiResponse, PagedResponse } from '../../models/api-response.model';
import { OrderRequest, OrderResponse } from '../../models/order.model';
import { ApiService } from './api.service';
import { buildHttpParams } from '../../shared/utils/http.util';
import { ORDER_IDS_STORAGE_KEY } from '../constants/app.constants';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly api = inject(ApiService);

  placeOrder(request: OrderRequest): Observable<OrderResponse> {
    return this.api.post<ApiResponse<OrderResponse>>('/api/v1/orders', request).pipe(
      map((r) => r.data!),
      map((order) => {
        this.saveOrderId(order.id);
        return order;
      })
    );
  }

  getOrderById(id: number): Observable<OrderResponse> {
    return this.api
      .get<ApiResponse<OrderResponse>>(`/api/v1/orders/${id}`)
      .pipe(map((r) => r.data!));
  }

  getOrdersByUser(userId: number, page = 0, size = 10): Observable<PagedResponse<OrderResponse>> {
    return this.api.get<PagedResponse<OrderResponse>>(`/api/v1/orders/user/${userId}`, {
      params: buildHttpParams({ page, size }),
    });
  }

  getAllOrders(page = 0, size = 10): Observable<PagedResponse<OrderResponse>> {
    return this.api.get<PagedResponse<OrderResponse>>('/api/v1/orders', {
      params: buildHttpParams({ page, size }),
    });
  }

  cancelOrder(id: number): Observable<OrderResponse> {
    return this.api
      .put<ApiResponse<OrderResponse>>(`/api/v1/orders/${id}/cancel`)
      .pipe(map((r) => r.data!));
  }

  getStoredOrderIds(): number[] {
    const raw = localStorage.getItem(ORDER_IDS_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    try {
      return JSON.parse(raw) as number[];
    } catch {
      return [];
    }
  }

  saveOrderId(orderId: number): void {
    const ids = this.getStoredOrderIds();
    if (!ids.includes(orderId)) {
      ids.unshift(orderId);
      localStorage.setItem(ORDER_IDS_STORAGE_KEY, JSON.stringify(ids));
    }
  }

  removeOrderId(orderId: number): void {
    const ids = this.getStoredOrderIds().filter((id) => id !== orderId);
    localStorage.setItem(ORDER_IDS_STORAGE_KEY, JSON.stringify(ids));
  }
}
