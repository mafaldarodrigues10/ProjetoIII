
/**
 * TIPOS DE DADOS — PERCURSOS
 * Define a estrutura dos percursos consultados e apresentados na aplicação.
 * Um percurso pode estar associado a vários santuários e conter várias etapas.
 */

import type { Etapa } from './etapa';

// Representa a associação entre as entidades PercursoSantuario e Santuario.
export interface PercursoSantuario {
  id_santuario: number; // Identificador do santuário associado.
  santuario: {
    nome: string;
  } | null;
}

// Representa um percurso apresentado na aplicação.
export interface Percurso {
  id_percurso: number; // Identificador único do percurso.
  id_criador: string; // Identificador do criador.
  nome: string; // Nome do percurso.
  descricao: string | null; // Descrição do percurso.
  ponto_partida: string | null; // Local onde o percurso começa.
  estado: string; // rascunho, pendente, aprovado ou rejeitado.
  percurso_santuario: PercursoSantuario[]; // Santuários associados.
  etapa: Etapa[]; // Etapas do percurso.
  motivo_rejeicao: string | null; // Justificação da rejeição, quando existir.

}
