
/**
 * SERVIÇOS — PERCURSOS
 * Contém as funções que comunicam com a tabela "percurso" do Supabase.
 */

import { supabase } from '../lib/supabase';

// Obtém os percursos, os santuários associados e as respetivas etapas.
export const obterPercursos = async () => {
  const { data, error } = await supabase
    .from('percurso')
    .select(`
      id_percurso,
      id_criador,
      nome,
      descricao,
      ponto_partida,
      estado,
      motivo_rejeicao,
      percurso_santuario (
        id_santuario,
        santuario (nome)
      ),
      etapa (
        id_etapa,
        numero_etapa,
        nome,
        ponto_inicio,
        ponto_fim,
        distancia,
        duracao_estimada,
        dificuldade
      )
    `)
    .order('id_percurso', { ascending: false });

  return { data, error };
};


// Cria um percurso em rascunho e associa os santuários selecionados.
export const criarPercursoBD = async (
  nome: string,
  descricao: string,
  pontoPartida: string,
  idsSantuarios: number[]
) => {
  // Identifica o utilizador que está autenticado.
  const { data: { user }, error: erroAuth } =
    await supabase.auth.getUser();

  if (erroAuth || !user) {
    return { erro: 'Tens de iniciar sessão.', percursoCriado: false };
  }

  // Insere o novo percurso na tabela "percurso".
  const { data: novoPercurso, error: erroPercurso } = await supabase
    .from('percurso')
    .insert({
      id_criador: user.id,
      nome: nome.trim(),
      descricao: descricao.trim() || null,
      ponto_partida: pontoPartida.trim(),
      estado: 'rascunho'
    })
    .select('id_percurso')
    .single();

  if (erroPercurso || !novoPercurso) {
    return {
      erro: 'Erro ao criar percurso: ' +
        (erroPercurso?.message ?? 'Erro desconhecido'),
      percursoCriado: false
    };
  }

  // Associa os santuários selecionados ao percurso criado.
  const associacoes = idsSantuarios.map((idSantuario) => ({
    id_percurso: novoPercurso.id_percurso,
    id_santuario: idSantuario
  }));

  const { error: erroAssociacao } = await supabase
    .from('percurso_santuario')
    .insert(associacoes);

  if (erroAssociacao) {
    return {
      erro: 'Percurso criado, mas houve um erro ao associar os santuários: ' +
        erroAssociacao.message,
      percursoCriado: true
    };
  }

  return { erro: null, percursoCriado: true };
};


// Atualiza as informações de um percurso que ainda está em rascunho.
export const atualizarPercurso = async (
  idPercurso: number,
  nome: string,
  descricao: string,
  pontoPartida: string
) => {
  const { data, error } = await supabase
    .from('percurso')
    .update({
      nome: nome.trim(),
      descricao: descricao.trim() || null,
      ponto_partida: pontoPartida.trim()
    })
    .eq('id_percurso', idPercurso)
    .eq('estado', 'rascunho')
    .select('id_percurso')
    .maybeSingle();

  return { data, error };
};


/**
 * Atualiza os santuários associados a um percurso.
 * Adiciona os novos e remove os que foram desselecionados.
 */
export const atualizarSantuariosPercurso = async (
  idPercurso: number,
  idsSantuarios: number[]
) => {
  // Consulta os santuários atualmente associados.
  const { data, error } = await supabase
    .from('percurso_santuario')
    .select('id_santuario')
    .eq('id_percurso', idPercurso);

  if (error) return error.message;

  const idsAtuais = (data ?? []).map(
    (associacao) => associacao.id_santuario
  );

  // Identifica quais os santuários a adicionar e remover.
  const adicionar = idsSantuarios.filter(
    (id) => !idsAtuais.includes(id)
  );

  const remover = idsAtuais.filter(
    (id) => !idsSantuarios.includes(id)
  );

  // Adiciona os novos santuários.
  if (adicionar.length > 0) {
    const { error: erroAdicionar } = await supabase
      .from('percurso_santuario')
      .insert(
        adicionar.map((id) => ({
          id_percurso: idPercurso,
          id_santuario: id
        }))
      );

    if (erroAdicionar) return erroAdicionar.message;
  }

  // Remove os santuários desselecionados.
  if (remover.length > 0) {
    const { data: removidos, error: erroRemover } = await supabase
      .from('percurso_santuario')
      .delete()
      .eq('id_percurso', idPercurso)
      .in('id_santuario', remover)
      .select('id_santuario');

    if (erroRemover) return erroRemover.message;

    if (removidos?.length !== remover.length) {
      return 'Não foi possível remover todos os santuários.';
    }
  }

  return null; // Sem erros.
};

// Submete um percurso para aprovação através da função SQL do Supabase.
// A função verifica se o percurso pertence ao utilizador e está completo.
export const submeterPercurso = async (idPercurso: number) => {
  return await supabase.rpc('submeter_percurso', {
    p_id_percurso: idPercurso
  });
};

// Elimina um percurso em rascunho.
// As permissões RLS verificam se pertence ao utilizador autenticado.
export const eliminarPercurso = async (idPercurso: number) => {
  return await supabase
    .from('percurso')
    .delete()
    .eq('id_percurso', idPercurso)
    .eq('estado', 'rascunho')
    .select('id_percurso')
    .maybeSingle();
};

// Aprova um percurso pendente através da função SQL do Supabase.
export const aprovarPercurso = async (idPercurso: number) => {
  return await supabase.rpc('aprovar_percurso', {
    p_id_percurso: idPercurso
  });
};

// Rejeita um percurso pendente e regista a justificação.
export const rejeitarPercurso = async (
  idPercurso: number,
  motivo: string
) => {
  return await supabase.rpc('rejeitar_percurso', {
    p_id_percurso: idPercurso,
    p_motivo_rejeicao: motivo.trim()
  });
};
