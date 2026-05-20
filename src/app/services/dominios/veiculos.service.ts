import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, retry, tap } from 'rxjs/operators';

import { ApiBaseService } from '../../core/http/api-base.service';
import { Veiculo } from '../../modelos/veiculo';
@Injectable({
  providedIn: 'root'
})
export class VeiculosService extends ApiBaseService {
  private readonly endpoint = 'veiculos';

   private veiculos: Veiculo[] = [];


  constructor(http: HttpClient) {
    super(http);
  }

  listar(): Observable<any> {
    return this.get<any>(this.endpoint).pipe(
      retry(2),
      tap((data) => {
        this.veiculos = [...(data.content ?? data)];
      }),
      catchError((err) => throwError(() => err))
    );
  }

  adicionar(veiculo: Omit<Veiculo, 'id'>): Observable<Veiculo> {
    return this.post<Veiculo, Omit<Veiculo, 'id'>>(this.endpoint, veiculo).pipe(
      tap((veiculoCriado) => {
        this.veiculos = [...this.veiculos, veiculoCriado];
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
