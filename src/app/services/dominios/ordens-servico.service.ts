import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, retry, tap } from 'rxjs/operators';

import { ApiBaseService } from '../../core/http/api-base.service';
import { OrdemServico } from '../../modelos/ordem-servico';

@Injectable({
  providedIn: 'root'
})
export class OrdensServicoService extends ApiBaseService {
  private readonly endpoint = 'ordens-servico';

  private ordens: OrdemServico[] = [];

  constructor(http: HttpClient) {
    super(http);
  }

  listar(): Observable<any> {
    return this.get<any>(this.endpoint).pipe(
      retry(2),
      tap((data) => {
        this.ordens = [...(data.content ?? data)];
      }),
      catchError((err) => throwError(() => err))
    );
  }

  adicionar(ordem: Omit<OrdemServico, 'id'>): Observable<OrdemServico> {
    return this.post<OrdemServico, Omit<OrdemServico, 'id'>>(this.endpoint, ordem).pipe(
      tap((ordemCriada) => {
        this.ordens = [...this.ordens, ordemCriada];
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
