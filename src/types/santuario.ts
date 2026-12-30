
/**
 * TIPOS DE DADOS — SANTUÁRIOS
 * Este ficheiro define a estrutura dos dados de um santuário utilizados pela aplicação.
 * Os nomes das propriedades correspondem aos campos existentes na base de dados Supabase.
 */

/**
 * Representa um santuário na aplicação.
 * Atualmente, a gestão de percursos utiliza apenas o identificador e o nome do santuário.
 */

export interface Santuario {
  id_santuario: number;     // Identificador único do santuário na base de dados.
  nome: string;     // Nome apresentado ao utilizador.
}
