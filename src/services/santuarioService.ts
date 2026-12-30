
/**
 * SERVIÇOS — SANTUÁRIOS
 * Contém as funções que comunicam com a tabela "santuario" do Supabase.
 */

import { supabase } from '../lib/supabase';

// Consulta os santuários e ordena-os alfabeticamente pelo nome.
export const obterSantuarios = async () => {
  const { data, error } = await supabase
    .from('santuario')
    .select('id_santuario, nome')
    .order('nome');

  return { data, error };
};
