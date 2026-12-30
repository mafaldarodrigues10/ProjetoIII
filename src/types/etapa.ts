
/**
 * TIPOS DE DADOS — ETAPAS
 * Uma etapa representa uma divisão de um percurso.
 * Cada percurso pode ter várias etapas ordenadas.
 * Esta estrutura corresponde aos dados consultados na tabela "etapa" do Supabase.
 */

export interface Etapa {
  id_etapa: number;     // Identificador único da etapa.
  numero_etapa: number;     // Posição da etapa dentro do percurso.
  nome: string;       // Nome utilizado para identificar a etapa.
  ponto_inicio: string;       // Local onde a etapa começa.
  ponto_fim: string;          // Local onde a etapa termina.
  distancia: number | null;       // Distância estimada, em quilómetros, pode ser null se ainda não estiver definida.
  duracao_estimada: number | null;        // Duração estimada, em minutos, pode ser null se ainda não estiver definida.
  dificuldade: string | null;        // Grau de dificuldade da etapa.  
}
