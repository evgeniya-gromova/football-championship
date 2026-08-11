import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ApiError } from '../shared/models';
import { ToastService } from './toast.service';

export const errorInterceptor: HttpInterceptorFn = (request, next) => {
  const toast = inject(ToastService);
  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      const apiError = error.error as Partial<ApiError> | null;
      const message =
        apiError?.message || `Request failed (${error.status || 'network'})`;
      toast.show(message, 'error');
      return throwError(() => error);
    }),
  );
};
