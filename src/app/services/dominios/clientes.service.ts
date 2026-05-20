import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, retry, tap } from 'rxjs/operators';

import { ApiBaseService } from '../../core/http/api-base.service';
import { Cliente } from '../../modelos/cliente';
@Injectable({
  providedIn: 'root'
})
export class ClientesService extends ApiBaseService {
  private readonly endpoint = 'clientes';

  private clientes: Cliente[] = [];


  constructor(http: HttpClient) {
    super(http);
  }

  listar(): Observable<any> {
    return this.get<any>(this.endpoint).pipe(
      retry(2),
      tap((data) => {
        this.clientes = [...(data.content ?? data)];
      }),
      catchError((err) => throwError(() => err))
    );
  }

  adicionar(cliente: Omit<Cliente, 'id'>): Observable<Cliente> {
    return this.post<Cliente, Omit<Cliente, 'id'>>(this.endpoint, cliente).pipe(
      tap((clienteCriado) => {
        this.clientes = [...this.clientes, clienteCriado];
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
