export interface Veiculo {
  id: string;
  clienteId: string;
  placa: string;
  modelo: string;
  marca: string;
  ano: number;
  quilometragem: number | null;
}
