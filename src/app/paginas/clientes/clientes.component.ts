import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

import { somenteDigitos, validarCpfBasico, validarTelefoneBasico } from '../../core/validacoes/campos.util';
import { Cliente } from '../../modelos/cliente';
import { ClientesService } from '../../services/dominios/clientes.service';
import { CpfPipe } from '../../shared/pipes/cpf.pipe';
import { MensagemService } from '../../shared/mensagens/mensagem.service';
import { TelefonePipe } from '../../shared/pipes/telefone.pipe';

@Component({
  selector: 'app-clientes',
  imports: [CommonModule, FormsModule, CpfPipe, TelefonePipe],
  templateUrl: './clientes.component.html',
  styleUrl: './clientes.component.css'
})
export class ClientesComponent implements OnInit {
  clientes: Cliente[] = [];
  errosFormulario: string[] = [];

  modoEdicao = false;
  idEditando: string | null = null;

  novoCliente: Omit<Cliente, 'id'> = {
    nome: '',
    cpf: '',
    telefone: '',
    email: ''
  };

  constructor(
    private readonly clientesService: ClientesService,
    private readonly mensagemService: MensagemService
  ) {}

  ngOnInit(): void {
    this.carregarClientes();
  }

  editar(cliente: Cliente): void {
    this.modoEdicao = true;
    this.idEditando = cliente.id;
    this.novoCliente = {
      nome: cliente.nome,
      cpf: cliente.cpf,
      telefone: cliente.telefone,
      email: cliente.email
    };
  }

  cancelarEdicao(): void {
    this.modoEdicao = false;
    this.idEditando = null;
    this.novoCliente = { nome: '', cpf: '', telefone: '', email: '' };
    this.errosFormulario = [];
  }

  excluir(cliente: Cliente): void {
    if (!confirm(`Tem certeza que deseja excluir ${cliente.nome}?`)) return;

    this.clientesService.remover(cliente.id).subscribe({
      next: () => {
        this.mensagemService.sucesso('Cliente excluído com sucesso.');
        this.carregarClientes();
      },
      error: () => {
        this.mensagemService.erro('Não foi possível excluir o cliente.');
      }
    });
  }

  salvarCliente(form: NgForm): void {
    this.errosFormulario = this.validarFormulario();

    if (form.invalid || this.errosFormulario.length) {
      this.mensagemService.aviso('Revise os campos obrigatórios antes de salvar o cliente.');
      return;
    }

    const clienteParaSalvar: Omit<Cliente, 'id'> = {
      ...this.novoCliente,
      cpf: somenteDigitos(this.novoCliente.cpf),
      telefone: somenteDigitos(this.novoCliente.telefone)
    };

    const acao = this.modoEdicao && this.idEditando
      ? this.clientesService.atualizar(this.idEditando, clienteParaSalvar)
      : this.clientesService.adicionar(clienteParaSalvar);

    acao.subscribe({
      next: () => {
        this.mensagemService.sucesso(
          this.modoEdicao ? 'Cliente atualizado com sucesso.' : 'Cliente salvo com sucesso.'
        );
        this.modoEdicao = false;
        this.idEditando = null;
        form.resetForm({ nome: '', cpf: '', telefone: '', email: '' });
        this.novoCliente = { nome: '', cpf: '', telefone: '', email: '' };
        this.errosFormulario = [];
        this.carregarClientes();
      },
      error: () => {
        this.mensagemService.erro('Não foi possível salvar o cliente no momento.');
      }
    });
  }

  private carregarClientes(): void {
    this.clientesService.listar().subscribe({
      next: (data) => {
        this.clientes = data.content ?? data;
      },
      error: () => {
        this.mensagemService.erro('Falha ao carregar clientes.');
      }
    });
  }

  private validarFormulario(): string[] {
    const erros: string[] = [];

    if (!this.novoCliente.nome.trim()) {
      erros.push('Informe o nome do cliente.');
    }

    if (!validarCpfBasico(this.novoCliente.cpf)) {
      erros.push('Informe um CPF válido com 11 dígitos.');
    }

    if (!validarTelefoneBasico(this.novoCliente.telefone)) {
      erros.push('Informe um telefone válido com DDD.');
    }

    return erros;
  }
}
