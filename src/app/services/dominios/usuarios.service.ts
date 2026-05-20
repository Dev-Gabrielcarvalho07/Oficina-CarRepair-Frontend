import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, retry, tap } from 'rxjs/operators';

import { ApiBaseService } from '../../core/http/api-base.service';
import { Usuario } from '../../modelos/usuario';

@Injectable({
  providedIn: 'root'
})
export class UsuariosService extends ApiBaseService {
  private readonly endpoint = 'usuarios';

  private usuarios: Usuario[] = [];

  constructor(http: HttpClient) {
    super(http);
  }

  listar(): Observable<any> {
    return this.get<any>(this.endpoint).pipe(
      retry(2),
      tap((data) => {
        this.usuarios = [...(data.content ?? data)];
      }),
      catchError((err) => throwError(() => err))
    );
  }

  adicionar(usuario: any): Observable<Usuario> {
    return this.post<Usuario, any>(this.endpoint, usuario).pipe(
      tap((usuarioCriado) => {
        this.usuarios = [...this.usuarios, usuarioCriado];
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
