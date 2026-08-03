import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiResponse, PagedResponse, PaginationParams } from '../../models/api-response.model';
import {
  CategoryRequest,
  CategoryResponse,
  ProductRequest,
  ProductResponse,
  ProductSearchParams,
} from '../../models/product.model';
import { ApiService } from './api.service';
import { buildHttpParams, buildPaginationParams } from '../../shared/utils/http.util';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly api = inject(ApiService);

  getProducts(params: PaginationParams = {}): Observable<PagedResponse<ProductResponse>> {
    return this.api.get<PagedResponse<ProductResponse>>('/api/v1/products', {
      params: buildPaginationParams(params),
    });
  }

  searchProducts(params: ProductSearchParams): Observable<PagedResponse<ProductResponse>> {
    return this.api.get<PagedResponse<ProductResponse>>('/api/v1/products/search', {
      params: buildHttpParams({
        keyword: params.keyword,
        categoryId: params.categoryId,
        minPrice: params.minPrice,
        maxPrice: params.maxPrice,
        page: params.page ?? 0,
        size: params.size ?? 12,
        sortBy: params.sortBy ?? 'createdAt',
        direction: params.direction ?? 'desc',
      }),
    });
  }

  getProductsByCategory(
    categoryId: number,
    page = 0,
    size = 12
  ): Observable<PagedResponse<ProductResponse>> {
    return this.api.get<PagedResponse<ProductResponse>>(
      `/api/v1/products/category/${categoryId}`,
      { params: buildHttpParams({ page, size }) }
    );
  }

  getProductById(id: number): Observable<ProductResponse> {
    return this.api
      .get<ApiResponse<ProductResponse>>(`/api/v1/products/${id}`)
      .pipe(map((r) => r.data!));
  }

  createProduct(request: ProductRequest): Observable<ProductResponse> {
    return this.api
      .post<ApiResponse<ProductResponse>>('/api/v1/products', request)
      .pipe(map((r) => r.data!));
  }

  updateProduct(id: number, request: ProductRequest): Observable<ProductResponse> {
    return this.api
      .put<ApiResponse<ProductResponse>>(`/api/v1/products/${id}`, request)
      .pipe(map((r) => r.data!));
  }

  deleteProduct(id: number): Observable<void> {
    return this.api
      .delete<ApiResponse<null>>(`/api/v1/products/${id}`)
      .pipe(map(() => undefined));
  }

  getCategories(): Observable<CategoryResponse[]> {
    return this.api
      .get<ApiResponse<CategoryResponse[]>>('/api/v1/categories')
      .pipe(map((r) => r.data ?? []));
  }

  getCategoryById(id: number): Observable<CategoryResponse> {
    return this.api
      .get<ApiResponse<CategoryResponse>>(`/api/v1/categories/${id}`)
      .pipe(map((r) => r.data!));
  }

  createCategory(request: CategoryRequest): Observable<CategoryResponse> {
    return this.api
      .post<ApiResponse<CategoryResponse>>('/api/v1/categories', request)
      .pipe(map((r) => r.data!));
  }

  updateCategory(id: number, request: CategoryRequest): Observable<CategoryResponse> {
    return this.api
      .put<ApiResponse<CategoryResponse>>(`/api/v1/categories/${id}`, request)
      .pipe(map((r) => r.data!));
  }

  deleteCategory(id: number): Observable<void> {
    return this.api
      .delete<ApiResponse<null>>(`/api/v1/categories/${id}`)
      .pipe(map(() => undefined));
  }
}
