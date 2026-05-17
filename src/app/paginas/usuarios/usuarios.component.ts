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

  novoUsuario: UsuarioForm = this.criarUsuarioVazio();

  constructor(
    private readonly usuariosService: UsuariosService,
    private readonly mensagemService: MensagemService
  ) {}

  ngOnInit(): void {
    this.carregarUsuarios();
  }

  salvarUsuario(form: NgForm): void {
    this.errosFormulario = this.validarFormulario();

    if (form.invalid || this.errosFormulario.length) {
      this.mensagemService.aviso('Revise os campos obrigatórios antes de salvar o usuário.');
      return;
    }

    this.usuariosService.adicionar(this.novoUsuario).subscribe({
      next: () => {
        this.mensagemService.sucesso('Usuário salvo com sucesso.');
        form.resetForm(this.criarUsuarioVazio());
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

    if (!this.novoUsuario.senha || this.novoUsuario.senha.length < 6) {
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
