import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiResponse } from '../../models/api-response.model';
import { StockResponse, StockUpdateRequest } from '../../models/inventory.model';
import { ApiService } from './api.service';
import { buildHttpParams } from '../../shared/utils/http.util';

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private readonly api = inject(ApiService);

  getStock(productId: number): Observable<StockResponse> {
    return this.api
      .get<ApiResponse<StockResponse>>(`/api/v1/inventory/${productId}`)
      .pipe(map((r) => r.data!));
  }

  checkStock(productIds: number[]): Observable<StockResponse[]> {
    let params = buildHttpParams({});
    productIds.forEach((id) => {
      params = params.append('productIds', String(id));
    });
    return this.api
      .get<ApiResponse<StockResponse[]>>('/api/v1/inventory/check', { params })
      .pipe(map((r) => r.data ?? []));
  }

  updateStock(request: StockUpdateRequest): Observable<StockResponse> {
    return this.api
      .put<ApiResponse<StockResponse>>('/api/v1/inventory', request)
      .pipe(map((r) => r.data!));
  }
}
