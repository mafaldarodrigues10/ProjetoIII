
/**
 * SERVIÇOS — ETAPAS
 * Contém as funções que comunicam com a tabela "etapa" do Supabase.
 * Permite consultar, criar, editar e eliminar etapas de um percurso.
 */

import { supabase } from '../lib/supabase';
import type { Etapa } from '../types/etapa';

// Dados necessários para criar ou atualizar uma etapa.
type DadosEtapa = Omit<Etapa, 'id_etapa' | 'numero_etapa'>;

// Obtém as etapas de um percurso, ordenadas pelo número.
export const obterEtapasPercurso = async (idPercurso: number) => {
  return await supabase
    .from('etapa')
    .select(`
      id_etapa,
      numero_etapa,
      nome,
      ponto_inicio,
      ponto_fim,
      distancia,
      duracao_estimada,
      dificuldade
    `)
    .eq('id_percurso', idPercurso)
    .order('numero_etapa', { ascending: true });
};

// Cria uma etapa e associa-a ao percurso.
export const criarEtapa = async (
  idPercurso: number,
  numeroEtapa: number,
  dados: DadosEtapa
) => {
  return await supabase
    .from('etapa')
    .insert({
      id_percurso: idPercurso,
      numero_etapa: numeroEtapa,
      ...dados
    })
    .select('id_etapa')
    .maybeSingle();
};

// Atualiza os dados de uma etapa existente.
export const atualizarEtapa = async (
  idPercurso: number,
  idEtapa: number,
  dados: DadosEtapa
) => {
  return await supabase
    .from('etapa')
    .update(dados)
    .eq('id_percurso', idPercurso)
    .eq('id_etapa', idEtapa)
    .select('id_etapa')
    .maybeSingle();
};

// Elimina uma etapa de um determinado percurso.
export const eliminarEtapa = async (
  idPercurso: number,
  idEtapa: number
) => {
  return await supabase
    .from('etapa')
    .delete()
    .eq('id_percurso', idPercurso)
    .eq('id_etapa', idEtapa)
    .select('id_etapa')
    .maybeSingle();
};
