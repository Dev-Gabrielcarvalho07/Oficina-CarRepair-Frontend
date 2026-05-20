import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, retry, tap } from 'rxjs/operators';

import { ApiBaseService } from '../../core/http/api-base.service';
import { Mecanico } from '../../modelos/mecanico';

@Injectable({
  providedIn: 'root'
})
export class MecanicosService extends ApiBaseService {
  private readonly endpoint = 'mecanicos';

  private mecanicos: Mecanico[] = [];

  constructor(http: HttpClient) {
    super(http);
  }

  listar(): Observable<any> {
    return this.get<any>(this.endpoint).pipe(
      retry(2),
      tap((data) => {
        this.mecanicos = [...(data.content ?? data)];
      }),
      catchError((err) => throwError(() => err))
    );
  }

  adicionar(mecanico: Omit<Mecanico, 'id'>): Observable<Mecanico> {
    return this.post<Mecanico, Omit<Mecanico, 'id'>>(this.endpoint, mecanico).pipe(
      tap((mecanicoCriado) => {
        this.mecanicos = [...this.mecanicos, mecanicoCriado];
      }),
      catchError((err) => throwError(() => err))
    );
  }

  atualizar(id: string, payload: any): Observable<any> {
    return this.put<any, any>(this.endpoint, id, payload).pipe(
      catchError((err) => throwError(() => err))
    );
  }

  remover(id: string): Observable<any> {
    return this.delete(this.endpoint, id).pipe(
      catchError((err) => throwError(() => err))
    );
  }
}
