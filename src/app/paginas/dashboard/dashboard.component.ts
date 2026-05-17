import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';

import { ClientesService } from '../../services/dominios/clientes.service';
import { MecanicosService } from '../../services/dominios/mecanicos.service';
import { OrdensServicoService } from '../../services/dominios/ordens-servico.service';
import { VeiculosService } from '../../services/dominios/veiculos.service';
import { MensagemService } from '../../shared/mensagens/mensagem.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  totalClientes = 0;
  totalVeiculos = 0;
  totalMecanicos = 0;
  totalOrdensServico = 0;

  constructor(
    private readonly clientesService: ClientesService,
    private readonly veiculosService: VeiculosService,
    private readonly mecanicosService: MecanicosService,
    private readonly ordensServicoService: OrdensServicoService,
    private readonly mensagemService: MensagemService
  ) {}

  ngOnInit(): void {
    forkJoin({
      clientes: this.clientesService.listar(),
      veiculos: this.veiculosService.listar(),
      mecanicos: this.mecanicosService.listar(),
      ordens: this.ordensServicoService.listar()
    }).subscribe({
      next: ({ clientes, veiculos, mecanicos, ordens }) => {
        this.totalClientes = clientes.totalElements ?? clientes.content?.length ?? 0;
        this.totalVeiculos = veiculos.totalElements ?? veiculos.content?.length ?? 0;
        this.totalMecanicos = mecanicos.totalElements ?? mecanicos.content?.length ?? 0;
        this.totalOrdensServico = ordens.totalElements ?? ordens.content?.length ?? 0;
      },
      error: () => {
        this.mensagemService.erro('Não foi possível carregar os indicadores do dashboard.');
      }
    });
  }
}
