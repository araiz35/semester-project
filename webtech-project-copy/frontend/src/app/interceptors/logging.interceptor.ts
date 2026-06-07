// src/app/interceptors/logging.interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';
import { tap } from 'rxjs';

export const loggingInterceptor: HttpInterceptorFn = (req, next) => {
  const startTime = Date.now();
  const clonedReq = req.clone({
    setHeaders: { 'X-Request-Time': new Date().toISOString() }
  });
  console.log(`%c[Interceptor] ➜ ${clonedReq.method} ${clonedReq.url}`, 'color:#F15A24;font-weight:bold;');
  return next(clonedReq).pipe(
    tap({
      next: () => console.log(`%c[Interceptor] ✓ ${clonedReq.method} ${clonedReq.url} — ${Date.now()-startTime}ms`, 'color:#4caf50;font-weight:bold;'),
      error: (err) => console.error(`[Interceptor] ✗ ${clonedReq.url} — Status: ${err.status}`)
    })
  );
};
