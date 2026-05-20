import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

import { somenteDigitos, validarTelefoneBasico } from '../../core/validacoes/campos.util';
import { Mecanico } from '../../modelos/mecanico';
import { MecanicosService } from '../../services/dominios/mecanicos.service';
import { MensagemService } from '../../shared/mensagens/mensagem.service';
import { TelefonePipe } from '../../shared/pipes/telefone.pipe';

@Component({
  selector: 'app-mecanicos',
  imports: [CommonModule, FormsModule, TelefonePipe],
  templateUrl: './mecanicos.component.html',
  styleUrl: './mecanicos.component.css'
})
export class MecanicosComponent implements OnInit {
  mecanicos: Mecanico[] = [];
  errosFormulario: string[] = [];

  modoEdicao = false;
  idEditando: string | null = null;

  novoMecanico: Omit<Mecanico, 'id'> = {
    nome: '',
    especialidade: '',
    telefone: ''
  };

  constructor(
    private readonly mecanicosService: MecanicosService,
    private readonly mensagemService: MensagemService
  ) {}

  ngOnInit(): void {
    this.carregarMecanicos();
  }

  editar(mecanico: Mecanico): void {
    this.modoEdicao = true;
    this.idEditando = mecanico.id;
    this.novoMecanico = {
      nome: mecanico.nome,
      especialidade: mecanico.especialidade,
      telefone: mecanico.telefone
    };
  }

  cancelarEdicao(): void {
    this.modoEdicao = false;
    this.idEditando = null;
    this.novoMecanico = { nome: '', especialidade: '', telefone: '' };
    this.errosFormulario = [];
  }

  excluir(mecanico: Mecanico): void {
    if (!confirm(`Tem certeza que deseja excluir ${mecanico.nome}?`)) return;

    this.mecanicosService.remover(mecanico.id).subscribe({
      next: () => {
        this.mensagemService.sucesso('Mecânico excluído com sucesso.');
        this.carregarMecanicos();
      },
      error: () => {
        this.mensagemService.erro('Não foi possível excluir o mecânico.');
      }
    });
  }

  salvarMecanico(form: NgForm): void {
    this.errosFormulario = this.validarFormulario();

    if (form.invalid || this.errosFormulario.length) {
      this.mensagemService.aviso('Revise os campos obrigatórios antes de salvar o mecânico.');
      return;
    }

    const mecanicoParaSalvar: Omit<Mecanico, 'id'> = {
      ...this.novoMecanico,
      telefone: somenteDigitos(this.novoMecanico.telefone)
    };

    const acao = this.modoEdicao && this.idEditando
      ? this.mecanicosService.atualizar(this.idEditando, mecanicoParaSalvar)
      : this.mecanicosService.adicionar(mecanicoParaSalvar);

    acao.subscribe({
      next: () => {
        this.mensagemService.sucesso(
          this.modoEdicao ? 'Mecânico atualizado com sucesso.' : 'Mecânico salvo com sucesso.'
        );
        this.modoEdicao = false;
        this.idEditando = null;
        form.resetForm({ nome: '', especialidade: '', telefone: '' });
        this.novoMecanico = { nome: '', especialidade: '', telefone: '' };
        this.errosFormulario = [];
        this.carregarMecanicos();
      },
      error: () => {
        this.mensagemService.erro('Não foi possível salvar o mecânico no momento.');
      }
    });
  }

  private carregarMecanicos(): void {
    this.mecanicosService.listar().subscribe({
      next: (data) => {
        this.mecanicos = data.content ?? data;
      },
      error: () => {
        this.mensagemService.erro('Falha ao carregar mecânicos.');
      }
    });
  }

  private validarFormulario(): string[] {
    const erros: string[] = [];

    if (!this.novoMecanico.nome.trim()) {
      erros.push('Informe o nome do mecânico.');
    }

    if (!this.novoMecanico.especialidade.trim()) {
      erros.push('Informe a especialidade do mecânico.');
    }

    if (!validarTelefoneBasico(this.novoMecanico.telefone)) {
      erros.push('Informe um telefone válido com DDD.');
    }

    return erros;
  }
}
