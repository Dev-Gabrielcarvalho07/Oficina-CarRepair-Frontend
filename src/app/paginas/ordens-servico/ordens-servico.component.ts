import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { Cliente } from '../../modelos/cliente';
import { Mecanico } from '../../modelos/mecanico';
import { OrdemServico, PecaAplicada, ServicoExecutado } from '../../modelos/ordem-servico';
import { Usuario } from '../../modelos/usuario';
import { Veiculo } from '../../modelos/veiculo';
import { ClientesService } from '../../services/dominios/clientes.service';
import { MecanicosService } from '../../services/dominios/mecanicos.service';
import { OrdensServicoService } from '../../services/dominios/ordens-servico.service';
import { UsuariosService } from '../../services/dominios/usuarios.service';
import { VeiculosService } from '../../services/dominios/veiculos.service';
import { MensagemService } from '../../shared/mensagens/mensagem.service';

@Component({
  selector: 'app-ordens-servico',
  imports: [CommonModule, FormsModule],
  templateUrl: './ordens-servico.component.html',
  styleUrl: './ordens-servico.component.css'
})
export class OrdensServicoComponent implements OnInit {
  clientes: Cliente[] = [];
  usuarios: Usuario[] = [];
  veiculos: Veiculo[] = [];
  veiculosFiltrados: Veiculo[] = [];
  mecanicos: Mecanico[] = [];
  ordensServico: OrdemServico[] = [];
  errosFormulario: string[] = [];

  modoEdicao = false;
  idEditando: string | null = null;

  novaOrdem: Omit<OrdemServico, 'id'> = this.criarOrdemVazia();

  novoServicoHoras: number | null = null;
  novoServicoMinutos: number | null = null;

  novoServico: ServicoExecutado = {
    descricao: '',
    valor: null,
    tempoExecucaoHoras: null
  };

  novaPeca: PecaAplicada = {
    descricao: '',
    quantidade: null,
    valorUnitario: null
  };

  servicosTemp: ServicoExecutado[] = [];
  pecasTemp: PecaAplicada[] = [];

  constructor(
    private readonly clientesService: ClientesService,
    private readonly usuariosService: UsuariosService,
    private readonly veiculosService: VeiculosService,
    private readonly mecanicosService: MecanicosService,
    private readonly ordensServicoService: OrdensServicoService,
    private readonly mensagemService: MensagemService
  ) {}

  ngOnInit(): void {
    forkJoin({
      clientes: this.clientesService.listar(),
      usuarios: this.usuariosService.listar(),
      veiculos: this.veiculosService.listar(),
      mecanicos: this.mecanicosService.listar()
    }).subscribe({
      next: ({ clientes, usuarios, veiculos, mecanicos }) => {
        this.clientes = clientes.content ?? clientes;
        this.usuarios = usuarios.content ?? usuarios;
        this.veiculos = veiculos.content ?? veiculos;
        this.mecanicos = mecanicos.content ?? mecanicos;
        this.veiculosFiltrados = [...this.veiculos];
      },
      error: () => {
        this.mensagemService.erro('Falha ao carregar dados de apoio para ordens de serviço.');
      }
    });

    this.carregarOrdens();
  }

  onClienteChange(): void {
    this.novaOrdem.veiculoId = '';
    this.veiculosFiltrados = this.novaOrdem.clienteId
      ? this.veiculos.filter((v) => v.clienteId === this.novaOrdem.clienteId)
      : [...this.veiculos];
  }

  editar(ordem: OrdemServico): void {
    this.modoEdicao = true;
    this.idEditando = ordem.id;
    const { id: _, ...ordemSemId } = ordem;
    this.novaOrdem = {
      ...ordemSemId,
      dataAbertura: ordemSemId.dataAbertura
        ? new Date(ordemSemId.dataAbertura as any).toISOString().slice(0, 10)
        : new Date().toISOString().slice(0, 10)
    };
    this.servicosTemp = [...(ordem.servicosExecutados ?? [])];
    this.pecasTemp = [...(ordem.pecasAplicadas ?? [])];
  }

  cancelarEdicao(): void {
    this.modoEdicao = false;
    this.idEditando = null;
    this.novaOrdem = this.criarOrdemVazia();
    this.servicosTemp = [];
    this.pecasTemp = [];
    this.errosFormulario = [];
    this.veiculosFiltrados = [...this.veiculos];
  }

  excluir(ordem: OrdemServico): void {
    if (!confirm(`Tem certeza que deseja excluir a OS #${ordem.id}?`)) return;

    this.ordensServicoService.remover(ordem.id).subscribe({
      next: () => {
        this.mensagemService.sucesso('Ordem de serviço excluída com sucesso.');
        this.carregarOrdens();
      },
      error: () => {
        this.mensagemService.erro('Não foi possível excluir a ordem de serviço.');
      }
    });
  }

  adicionarServico(): void {
    const horas = this.novoServicoHoras ?? 0;
    const minutos = this.novoServicoMinutos ?? 0;
    const tempoDecimal = horas + minutos / 60;

    if (!this.novoServico.descricao.trim() || !this.novoServico.valor || this.novoServico.valor <= 0 || tempoDecimal <= 0) {
      this.mensagemService.aviso('Preencha descrição, valor e tempo do serviço antes de adicionar.');
      return;
    }

    this.servicosTemp = [...this.servicosTemp, { ...this.novoServico, tempoExecucaoHoras: tempoDecimal }];
    this.novoServico = { descricao: '', valor: null, tempoExecucaoHoras: null };
    this.novoServicoHoras = null;
    this.novoServicoMinutos = null;
  }

  removerServico(index: number): void {
    this.servicosTemp = this.servicosTemp.filter((_, i) => i !== index);
  }

  adicionarPeca(): void {
    if (!this.novaPeca.descricao.trim() || !this.novaPeca.quantidade || this.novaPeca.quantidade <= 0 || !this.novaPeca.valorUnitario || this.novaPeca.valorUnitario <= 0) {
      this.mensagemService.aviso('Preencha descrição, quantidade e valor unitário da peça antes de adicionar.');
      return;
    }

    this.pecasTemp = [...this.pecasTemp, { ...this.novaPeca }];
    this.novaPeca = {
      descricao: '',
      quantidade: null,
      valorUnitario: null
    };
  }

  removerPeca(index: number): void {
    this.pecasTemp = this.pecasTemp.filter((_, i) => i !== index);
  }

  salvarOrdemServico(form: NgForm): void {
    this.errosFormulario = this.validarFormulario();

    if (form.invalid || this.errosFormulario.length) {
      this.mensagemService.aviso('Revise os campos obrigatórios antes de cadastrar a ordem de serviço.');
      return;
    }

    const payload = {
      ...this.novaOrdem,
      servicosExecutados: [...this.servicosTemp],
      pecasAplicadas: [...this.pecasTemp]
    };

    const acao = this.modoEdicao && this.idEditando
      ? this.ordensServicoService.atualizar(this.idEditando, payload)
      : this.ordensServicoService.adicionar(payload);

    acao.subscribe({
      next: () => {
        this.mensagemService.sucesso(
          this.modoEdicao ? 'Ordem de serviço atualizada com sucesso.' : 'Ordem de serviço cadastrada com sucesso.'
        );
        this.modoEdicao = false;
        this.idEditando = null;
        form.resetForm({
          clienteId: '',
          veiculoId: '',
          usuarioResponsavelId: '',
          mecanicoResponsavelId: '',
          dataAbertura: new Date().toISOString().slice(0, 10),
          descricaoProblema: ''
        });
        this.novaOrdem = this.criarOrdemVazia();
        this.servicosTemp = [];
        this.pecasTemp = [];
        this.errosFormulario = [];
        this.carregarOrdens();
      },
      error: () => {
        this.mensagemService.erro('Não foi possível salvar a ordem de serviço no momento.');
      }
    });
  }

  nomeCliente(clienteId: string): string {
    return this.clientes.find((cliente) => cliente.id === clienteId)?.nome ?? 'Não informado';
  }

  nomeMecanico(mecanicoId: string): string {
    return this.mecanicos.find((mecanico) => mecanico.id === mecanicoId)?.nome ?? 'Não informado';
  }

  dadosVeiculo(veiculoId: string): string {
    const veiculo = this.veiculos.find((item) => item.id === veiculoId);
    return veiculo ? `${veiculo.placa} - ${veiculo.modelo}` : 'Não informado';
  }

  totalServicos(ordem: OrdemServico): number {
    return (ordem.servicosExecutados ?? []).reduce((acc, s) => acc + (s.valor ?? 0), 0);
  }

  totalPecas(ordem: OrdemServico): number {
    return (ordem.pecasAplicadas ?? []).reduce((acc, p) => acc + (p.quantidade ?? 0) * (p.valorUnitario ?? 0), 0);
  }

  totalGeral(ordem: OrdemServico): number {
    return this.totalServicos(ordem) + this.totalPecas(ordem);
  }

  private carregarOrdens(): void {
    this.ordensServicoService.listar().subscribe({
      next: (data) => {
        this.ordensServico = data.content ?? data;
      },
      error: () => {
        this.mensagemService.erro('Falha ao carregar ordens de serviço.');
      }
    });
  }

  private validarFormulario(): string[] {
    const erros: string[] = [];

    if (!this.novaOrdem.clienteId) {
      erros.push('Selecione um cliente.');
    }

    if (!this.novaOrdem.veiculoId) {
      erros.push('Selecione um veículo.');
    }

    if (!this.novaOrdem.usuarioResponsavelId) {
      erros.push('Selecione um usuário responsável.');
    }

    if (!this.novaOrdem.mecanicoResponsavelId) {
      erros.push('Selecione um mecânico responsável.');
    }

    if (!this.novaOrdem.dataAbertura) {
      erros.push('Informe a data de abertura.');
    }

    if (this.novaOrdem.descricaoProblema.trim().length < 10) {
      erros.push('Descreva o problema com ao menos 10 caracteres.');
    }

    if (!this.servicosTemp.length) {
      erros.push('Adicione ao menos um serviço executado.');
    }

    return erros;
  }

  formatarTempo(horas: number | null): string {
    if (!horas || horas <= 0) return '0min';
    const h = Math.floor(horas);
    const min = Math.round((horas - h) * 60);
    if (h === 0) return `${min}min`;
    if (min === 0) return `${h}h`;
    return `${h}h ${min}min`;
  }

  private criarOrdemVazia(): Omit<OrdemServico, 'id'> {
    return {
      clienteId: '',
      veiculoId: '',
      usuarioResponsavelId: '',
      mecanicoResponsavelId: '',
      dataAbertura: new Date().toISOString().slice(0, 10),
      status: 'aberta',
      descricaoProblema: '',
      servicosExecutados: [],
      pecasAplicadas: []
    };
  }
}
