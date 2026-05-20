import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

import { validarPlacaBasica } from '../../core/validacoes/campos.util';
import { Cliente } from '../../modelos/cliente';
import { Veiculo } from '../../modelos/veiculo';
import { ClientesService } from '../../services/dominios/clientes.service';
import { VeiculosService } from '../../services/dominios/veiculos.service';
import { MensagemService } from '../../shared/mensagens/mensagem.service';

@Component({
  selector: 'app-veiculos',
  imports: [CommonModule, FormsModule],
  templateUrl: './veiculos.component.html',
  styleUrl: './veiculos.component.css'
})
export class VeiculosComponent implements OnInit {
  clientes: Cliente[] = [];
  veiculos: Veiculo[] = [];
  errosFormulario: string[] = [];

  modoEdicao = false;
  idEditando: string | null = null;

  novoVeiculo: Veiculo = this.criarVeiculoVazio();

  constructor(
    private readonly clientesService: ClientesService,
    private readonly veiculosService: VeiculosService,
    private readonly mensagemService: MensagemService
  ) {}

  ngOnInit(): void {
    this.carregarClientes();
    this.carregarVeiculos();
  }

  editar(veiculo: Veiculo): void {
    this.modoEdicao = true;
    this.idEditando = veiculo.id ?? null;
    this.novoVeiculo = { ...veiculo };
  }

  cancelarEdicao(): void {
    this.modoEdicao = false;
    this.idEditando = null;
    this.novoVeiculo = this.criarVeiculoVazio();
    this.errosFormulario = [];
  }

  excluir(veiculo: Veiculo): void {
    const identificador = veiculo.placa ?? 'este veículo';
    if (!confirm(`Tem certeza que deseja excluir o veículo ${identificador}?`)) return;

    this.veiculosService.remover(veiculo.id!).subscribe({
      next: () => {
        this.mensagemService.sucesso('Veículo excluído com sucesso.');
        this.carregarVeiculos();
      },
      error: () => {
        this.mensagemService.erro('Não foi possível excluir o veículo.');
      }
    });
  }

  salvarVeiculo(form: NgForm): void {
    this.errosFormulario = this.validarFormulario();

    if (form.invalid || this.errosFormulario.length) {
      this.mensagemService.aviso('Revise os campos obrigatórios antes de salvar o veículo.');
      return;
    }

    const payload = {
      ...this.novoVeiculo,
      placa: this.novoVeiculo.placa.replace(/-/g, '').toUpperCase()
    };

    const acao = this.modoEdicao && this.idEditando
      ? this.veiculosService.atualizar(this.idEditando, payload)
      : this.veiculosService.adicionar(payload);

    acao.subscribe({
      next: () => {
        this.mensagemService.sucesso(
          this.modoEdicao ? 'Veículo atualizado com sucesso.' : 'Veículo salvo com sucesso.'
        );
        this.modoEdicao = false;
        this.idEditando = null;
        form.resetForm(this.criarVeiculoVazio());
        this.novoVeiculo = this.criarVeiculoVazio();
        this.carregarVeiculos();
      },
      error: () => {
        this.mensagemService.erro('Não foi possível salvar o veículo no momento.');
      }
    });
  }

  nomeCliente(clienteId: string): string {
    return this.clientes.find((cliente) => cliente.id === clienteId)?.nome ?? 'Não informado';
  }

  private carregarClientes(): void {
    this.clientesService.listar().subscribe({
      next: (data) => {
        this.clientes = data.content ?? data;
      },
      error: () => {
        this.mensagemService.erro('Falha ao carregar clientes para o cadastro de veículo.');
      }
    });
  }

  private carregarVeiculos(): void {
    this.veiculosService.listar().subscribe({
      next: (data) => {
        this.veiculos = data.content ?? data;
      },
      error: () => {
        this.mensagemService.erro('Falha ao carregar veículos.');
      }
    });
  }

  private validarFormulario(): string[] {
    const erros: string[] = [];
    const anoAtual = new Date().getFullYear();

    if (!this.novoVeiculo.clienteId) {
      erros.push('Selecione um cliente.');
    }

    if (!validarPlacaBasica(this.novoVeiculo.placa)) {
      erros.push('Informe uma placa válida (ex.: ABC-1234 ou ABC1D23).');
    }

    if (!this.novoVeiculo.modelo.trim()) {
      erros.push('Informe o modelo do veículo.');
    }

    if (!this.novoVeiculo.marca.trim()) {
      erros.push('Informe a marca do veículo.');
    }

    if (this.novoVeiculo.ano === null || this.novoVeiculo.ano < 1950 || this.novoVeiculo.ano > anoAtual) {
      erros.push(`Informe um ano entre 1950 e ${anoAtual}.`);
    }

    if (this.novoVeiculo.quilometragem === null || this.novoVeiculo.quilometragem < 0) {
      erros.push('Informe a quilometragem do veículo.');
    }

    return erros;
  }

  private criarVeiculoVazio(): Veiculo {
    return {
      clienteId: '',
      placa: '',
      modelo: '',
      marca: '',
      ano: new Date().getFullYear(),
      quilometragem: null
    };
  }
}
