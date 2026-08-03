import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiResponse, PagedResponse, PaginationParams } from '../../models/api-response.model';
import { UserResponse, UserUpdateRequest } from '../../models/user.model';
import { ApiService } from './api.service';
import { buildHttpParams, buildPaginationParams } from '../../shared/utils/http.util';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly api = inject(ApiService);

  getUserById(id: number): Observable<UserResponse> {
    return this.api
      .get<ApiResponse<UserResponse>>(`/api/v1/users/${id}`)
      .pipe(map((r) => r.data!));
  }

  getUsers(params: PaginationParams = {}): Observable<PagedResponse<UserResponse>> {
    return this.api.get<PagedResponse<UserResponse>>('/api/v1/users', {
      params: buildPaginationParams(params),
    });
  }

  searchUsers(
    keyword: string,
    params: PaginationParams = {}
  ): Observable<PagedResponse<UserResponse>> {
    const pagination = buildPaginationParams(params);
    return this.api.get<PagedResponse<UserResponse>>('/api/v1/users/search', {
      params: buildHttpParams({
        keyword,
        page: pagination.get('page'),
        size: pagination.get('size'),
        sortBy: pagination.get('sortBy'),
        direction: pagination.get('direction'),
      }),
    });
  }

  updateUser(id: number, request: UserUpdateRequest): Observable<UserResponse> {
    return this.api
      .put<ApiResponse<UserResponse>>(`/api/v1/users/${id}`, request)
      .pipe(map((r) => r.data!));
  }

  deleteUser(id: number): Observable<void> {
    return this.api
      .delete<ApiResponse<null>>(`/api/v1/users/${id}`)
      .pipe(map(() => undefined));
  }
}
