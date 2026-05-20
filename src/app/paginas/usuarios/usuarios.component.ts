import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

import { Usuario } from '../../modelos/usuario';
import { UsuariosService } from '../../services/dominios/usuarios.service';
import { MensagemService } from '../../shared/mensagens/mensagem.service';

interface UsuarioForm {
  nome: string;
  login: string;
  email: string;
  perfil: 'administrativo' | 'atendente' | 'gestor';
  senha: string;
}

@Component({
  selector: 'app-usuarios',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './usuarios.component.html',
  styleUrls: ['./usuarios.component.css']
})
export class UsuariosComponent implements OnInit {
  usuarios: Usuario[] = [];
  errosFormulario: string[] = [];

  modoEdicao = false;
  idEditando: string | null = null;

  novoUsuario: UsuarioForm = this.criarUsuarioVazio();

  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly mensagemService: MensagemService
  ) {}

  ngOnInit(): void {
    this.carregarUsuarios();
  }

  editar(usuario: Usuario): void {
    this.modoEdicao = true;
    this.idEditando = usuario.id;
    this.novoUsuario = {
      nome: usuario.nome,
      login: usuario.login,
      email: usuario.email,
      perfil: usuario.perfil,
      senha: ''
    };
  }

  cancelarEdicao(): void {
    this.modoEdicao = false;
    this.idEditando = null;
    this.novoUsuario = this.criarUsuarioVazio();
    this.errosFormulario = [];
  }

  excluir(usuario: Usuario): void {
    if (!confirm(`Tem certeza que deseja excluir ${usuario.nome}?`)) return;

    this.usuariosService.remover(usuario.id).subscribe({
      next: () => {
        this.mensagemService.sucesso('Usuário excluído com sucesso.');
        this.carregarUsuarios();
      },
      error: () => {
        this.mensagemService.erro('Não foi possível excluir o usuário.');
      }
    });
  }

  salvarUsuario(form: NgForm): void {
    this.errosFormulario = this.validarFormulario();

    if (form.invalid || this.errosFormulario.length) {
      this.mensagemService.aviso('Revise os campos obrigatórios antes de salvar o usuário.');
      return;
    }

    const acao = this.modoEdicao && this.idEditando
      ? this.usuariosService.atualizar(this.idEditando, {
          nome: this.novoUsuario.nome,
          login: this.novoUsuario.login,
          email: this.novoUsuario.email,
          perfil: this.novoUsuario.perfil
        })
      : this.usuariosService.adicionar(this.novoUsuario);

    acao.subscribe({
      next: () => {
        this.mensagemService.sucesso(
          this.modoEdicao ? 'Usuário atualizado com sucesso.' : 'Usuário salvo com sucesso.'
        );
        this.modoEdicao = false;
        this.idEditando = null;
        form.resetForm(this.criarUsuarioVazio());
        this.novoUsuario = this.criarUsuarioVazio();
        this.errosFormulario = [];
        this.carregarUsuarios();
      },
      error: () => {
        this.mensagemService.erro('Não foi possível salvar o usuário no momento.');
      }
    });
  }

  private carregarUsuarios(): void {
    this.usuariosService.listar().subscribe({
      next: (data) => {
        this.usuarios = data.content ?? data;
      },
      error: () => {
        this.mensagemService.erro('Falha ao carregar usuários.');
      }
    });
  }

  private validarFormulario(): string[] {
    const erros: string[] = [];

    if (!this.novoUsuario.nome.trim()) {
      erros.push('Informe o nome do usuário.');
    }

    if (!this.novoUsuario.login.trim()) {
      erros.push('Informe o login do usuário.');
    }

    if (!this.novoUsuario.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.novoUsuario.email)) {
      erros.push('Informe um e-mail válido.');
    }

    if (!this.novoUsuario.perfil) {
      erros.push('Selecione o perfil do usuário.');
    }

    if (!this.modoEdicao && (!this.novoUsuario.senha || this.novoUsuario.senha.length < 6)) {
      erros.push('A senha deve ter pelo menos 6 caracteres.');
    }

    return erros;
  }

  private criarUsuarioVazio(): UsuarioForm {
    return {
      nome: '',
      login: '',
      email: '',
      perfil: 'atendente',
      senha: ''
    };
  }
}
