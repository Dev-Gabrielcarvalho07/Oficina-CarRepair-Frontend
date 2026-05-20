export interface Veiculo {
  id?: string;
  clienteId: string;
  placa: string;
  modelo: string;
  marca: string;
  ano: number | null;
  quilometragem: number | null;
}
