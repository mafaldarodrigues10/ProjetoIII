
import { useState } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonSpinner,
  IonAlert,
  useIonViewWillEnter
} from '@ionic/react';
import { supabase } from '../lib/supabase';
import type { Santuario } from '../types/santuario';
import type { Etapa } from '../types/etapa';
import type { Percurso } from '../types/percurso';
import { obterSantuarios } from '../services/santuarioService';
import { obterPercursos, criarPercursoBD } from '../services/percursoService';




type EtapaSelecionada = {
  id_etapa: number;
  id_percurso: number;
};

const validarValoresEtapa = (
  distanciaTexto: string,
  duracaoTexto: string
) => {
  const distancia = distanciaTexto.trim() === ''
    ? null
    : Number(distanciaTexto.replace(',', '.'));

  const duracao = duracaoTexto.trim() === ''
    ? null
    : Number(duracaoTexto);

  if (
    distancia !== null &&
    (!Number.isFinite(distancia) || distancia < 0)
  ) {
    return {
      distancia,
      duracao,
      erro: 'A distância deve ser um número não negativo.'
    };
  }

  if (
    duracao !== null &&
    (!Number.isInteger(duracao) || duracao < 0)
  ) {
    return {
      distancia,
      duracao,
      erro: 'A duração deve ser um número inteiro de minutos.'
    };
  }

  return { distancia, duracao, erro: null };
};

const Tab2: React.FC = () => {
  const [percursos, setPercursos] = useState<Percurso[]>([]);
  const [santuarios, setSantuarios] = useState<Santuario[]>([]);
  const [meuId, setMeuId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [mensagem, setMensagem] = useState('');

  // CRIAR PERCURSO
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [pontoPartida, setPontoPartida] = useState('');
  const [idsSantuarios, setIdsSantuarios] = useState<number[]>([]);
  const [aCriar, setACriar] = useState(false);
  const [mensagemCriacao, setMensagemCriacao] = useState('');

  // EDITAR PERCURSO
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [nomeEdicao, setNomeEdicao] = useState('');
  const [descricaoEdicao, setDescricaoEdicao] = useState('');
  const [partidaEdicao, setPartidaEdicao] = useState('');
  const [idsSantuariosEdicao, setIdsSantuariosEdicao] =
    useState<number[]>([]);
  const [aGuardarEdicao, setAGuardarEdicao] = useState(false);
  const [mensagemEdicao, setMensagemEdicao] = useState('');

  // CRIAR ETAPA
  const [etapasPercursoId, setEtapasPercursoId] =
    useState<number | null>(null);

  const [nomeEtapa, setNomeEtapa] = useState('');
  const [inicioEtapa, setInicioEtapa] = useState('');
  const [fimEtapa, setFimEtapa] = useState('');
  const [distanciaEtapa, setDistanciaEtapa] = useState('');
  const [duracaoEtapa, setDuracaoEtapa] = useState('');
  const [dificuldadeEtapa, setDificuldadeEtapa] = useState('');
  const [aCriarEtapa, setACriarEtapa] = useState(false);
  const [mensagemEtapa, setMensagemEtapa] = useState('');

  // EDITAR ETAPA
  const [etapaEmEdicao, setEtapaEmEdicao] =
    useState<EtapaSelecionada | null>(null);

  const [nomeEtapaEdicao, setNomeEtapaEdicao] = useState('');
  const [inicioEtapaEdicao, setInicioEtapaEdicao] = useState('');
  const [fimEtapaEdicao, setFimEtapaEdicao] = useState('');
  const [distanciaEtapaEdicao, setDistanciaEtapaEdicao] =
    useState('');
  const [duracaoEtapaEdicao, setDuracaoEtapaEdicao] =
    useState('');
  const [dificuldadeEtapaEdicao, setDificuldadeEtapaEdicao] =
    useState('');

  const [aGuardarEtapa, setAGuardarEtapa] = useState(false);
  const [mensagemEdicaoEtapa, setMensagemEdicaoEtapa] =
    useState('');

  // ELIMINAR ETAPA
  const [etapaParaEliminar, setEtapaParaEliminar] =
    useState<EtapaSelecionada | null>(null);

  const [aEliminarEtapa, setAEliminarEtapa] = useState(false);
  const [mensagemAcaoEtapa, setMensagemAcaoEtapa] = useState('');

  // SUBMETER PERCURSO
  const [percursoParaSubmeter, setPercursoParaSubmeter] =
    useState<number | null>(null);

  const [aSubmeterId, setASubmeterId] = useState<number | null>(null);
  const [mensagemSubmissao, setMensagemSubmissao] = useState('');

  
  // Carrega os santuários disponíveis através do serviço.
  const carregarSantuarios = async () => {
    const { data, error } = await obterSantuarios();

    if (error) {
      setMensagemCriacao(
        'Erro ao carregar santuários: ' + error.message
      );
    } else {
      setSantuarios(data ?? []);
    }
  };


  // CARREGAR PERCURSOS
  const carregarPercursos = async () => {
    setLoading(true);
    setMensagem('');

    try {
      const { data: { session } } =
        await supabase.auth.getSession();

      if (!session) {
        setMeuId(null);
        setPercursos([]);
        setMensagem(
          'Inicia sessão no Perfil para consultar percursos.'
        );
        return;
      }

      setMeuId(session.user.id);

      
    // Obtém os percursos através do serviço.
    const { data, error } = await obterPercursos();


      if (error) {
        setMensagem('Erro: ' + error.message);
      } else {
        setPercursos((data ?? []) as unknown as Percurso[]);
      }
    } catch {
      setMensagem('Não foi possível carregar os percursos.');
    } finally {
      setLoading(false);
    }
  };

  useIonViewWillEnter(() => {
    void carregarPercursos();
    void carregarSantuarios();
  });

  // VERIFICAR PERMISSÕES
  const podeEditar = (idPercurso: number) =>
    percursos.some(
      (p) =>
        p.id_percurso === idPercurso &&
        p.id_criador === meuId &&
        p.estado === 'rascunho'
    );

  // CRIAR PERCURSO
  // Valida o formulário e pede ao serviço para criar o percurso.
  const criarPercurso = async () => {
    if (!nome.trim() || !pontoPartida.trim()) {
      setMensagemCriacao('Preenche o nome e o ponto de partida.');
      return;
    }

    if (idsSantuarios.length === 0) {
      setMensagemCriacao('Seleciona pelo menos um santuário.');
      return;
    }

    setACriar(true);
    setMensagemCriacao('');

    try {
      // Envia os dados para o serviço responsável pelo Supabase.
      const resultado = await criarPercursoBD(
        nome,
        descricao,
        pontoPartida,
        idsSantuarios
      );

      if (resultado.erro) {
        setMensagemCriacao(resultado.erro);

        if (resultado.percursoCriado) {
          await carregarPercursos();
        }

        return;
      }

      // Limpa os campos depois de criar o percurso.
      setNome('');
      setDescricao('');
      setPontoPartida('');
      setIdsSantuarios([]);

      await carregarPercursos();
      setMensagemCriacao('Percurso criado com sucesso como rascunho!');

    } catch {
      setMensagemCriacao('Não foi possível criar o percurso.');
    } finally {
      setACriar(false);
    }
  };


  // INICIAR EDIÇÃO DE PERCURSO
  const iniciarEdicao = (percurso: Percurso) => {
    if (!podeEditar(percurso.id_percurso)) return;

    setEditandoId(percurso.id_percurso);
    setNomeEdicao(percurso.nome);
    setDescricaoEdicao(percurso.descricao ?? '');
    setPartidaEdicao(percurso.ponto_partida ?? '');

    setIdsSantuariosEdicao(
      percurso.percurso_santuario.map(
        (r) => r.id_santuario
      )
    );

    setMensagemEdicao('');
  };

  const cancelarEdicao = () => {
    setEditandoId(null);
    setIdsSantuariosEdicao([]);
    setMensagemEdicao('');
  };

  // GUARDAR EDIÇÃO DE PERCURSO
  const guardarEdicao = async () => {
    if (editandoId === null || !meuId) return;

    if (!nomeEdicao.trim() || !partidaEdicao.trim()) {
      setMensagemEdicao(
        'Preenche o nome e o ponto de partida.'
      );
      return;
    }

    if (idsSantuariosEdicao.length === 0) {
      setMensagemEdicao(
        'Seleciona pelo menos um santuário.'
      );
      return;
    }

    setAGuardarEdicao(true);
    setMensagemEdicao('');

    try {
      const percursoAtual = percursos.find(
        (p) => p.id_percurso === editandoId
      );

      if (!percursoAtual || !podeEditar(editandoId)) {
        setMensagemEdicao(
          'Não tens permissão para editar este percurso.'
        );
        return;
      }

      const idsAtuais =
        percursoAtual.percurso_santuario.map(
          (r) => r.id_santuario
        );

      const adicionar = idsSantuariosEdicao.filter(
        (id) => !idsAtuais.includes(id)
      );

      const remover = idsAtuais.filter(
        (id) => !idsSantuariosEdicao.includes(id)
      );

      if (adicionar.length > 0) {
        const { error } = await supabase
          .from('percurso_santuario')
          .insert(
            adicionar.map((id) => ({
              id_percurso: editandoId,
              id_santuario: id
            }))
          );

        if (error) {
          setMensagemEdicao(
            'Erro ao adicionar santuários: ' +
            error.message
          );
          await carregarPercursos();
          return;
        }
      }

      if (remover.length > 0) {
        const { data, error } = await supabase
          .from('percurso_santuario')
          .delete()
          .eq('id_percurso', editandoId)
          .in('id_santuario', remover)
          .select('id_santuario');

        if (error || data?.length !== remover.length) {
          setMensagemEdicao(
            'Não foi possível remover todos os santuários. ' +
            'Algumas alterações podem ter sido guardadas.'
          );
          await carregarPercursos();
          return;
        }
      }

      const { data, error } = await supabase
        .from('percurso')
        .update({
          nome: nomeEdicao.trim(),
          descricao: descricaoEdicao.trim() || null,
          ponto_partida: partidaEdicao.trim()
        })
        .eq('id_percurso', editandoId)
        .eq('id_criador', meuId)
        .eq('estado', 'rascunho')
        .select('id_percurso')
        .maybeSingle();

      if (error || !data) {
        setMensagemEdicao(
          'Não foi possível atualizar o percurso. ' +
          'As alterações aos santuários podem ter sido guardadas.'
        );
        await carregarPercursos();
        return;
      }

      setEditandoId(null);
      setIdsSantuariosEdicao([]);

      await carregarPercursos();

      setMensagemEdicao(
        'Alterações guardadas com sucesso!'
      );
    } catch {
      setMensagemEdicao(
        'Ocorreu um erro ao guardar as alterações.'
      );
      await carregarPercursos();
    } finally {
      setAGuardarEdicao(false);
    }
  };

  // ABRIR NOVA ETAPA
  const abrirNovaEtapa = (percurso: Percurso) => {
    if (!podeEditar(percurso.id_percurso)) return;

    setEtapaEmEdicao(null);
    setEtapasPercursoId(percurso.id_percurso);

    setNomeEtapa('');
    setInicioEtapa('');
    setFimEtapa('');
    setDistanciaEtapa('');
    setDuracaoEtapa('');
    setDificuldadeEtapa('');
    setMensagemEtapa('');
    setMensagemAcaoEtapa('');
  };

  const fecharNovaEtapa = () => {
    setEtapasPercursoId(null);
    setMensagemEtapa('');
  };

  // CRIAR ETAPA
  const criarEtapa = async () => {
    if (etapasPercursoId === null || !meuId) return;

    if (
      !nomeEtapa.trim() ||
      !inicioEtapa.trim() ||
      !fimEtapa.trim()
    ) {
      setMensagemEtapa(
        'Preenche o nome, o ponto de início e o ponto de fim.'
      );
      return;
    }

    const valores = validarValoresEtapa(
      distanciaEtapa,
      duracaoEtapa
    );

    if (valores.erro) {
      setMensagemEtapa(valores.erro);
      return;
    }

    setACriarEtapa(true);
    setMensagemEtapa('');

    try {
      const percursoAtual = percursos.find(
        (p) => p.id_percurso === etapasPercursoId
      );

      if (
        !percursoAtual ||
        !podeEditar(etapasPercursoId)
      ) {
        setMensagemEtapa(
          'Não tens permissão para adicionar etapas.'
        );
        return;
      }

      const numeros = percursoAtual.etapa.map(
        (e) => e.numero_etapa
      );

      const proximoNumero =
        Math.max(0, ...numeros) + 1;

      const { error } = await supabase
        .from('etapa')
        .insert({
          id_percurso: etapasPercursoId,
          numero_etapa: proximoNumero,
          nome: nomeEtapa.trim(),
          ponto_inicio: inicioEtapa.trim(),
          ponto_fim: fimEtapa.trim(),
          distancia: valores.distancia,
          duracao_estimada: valores.duracao,
          dificuldade: dificuldadeEtapa || null
        });

      if (error) {
        setMensagemEtapa(
          'Erro ao criar etapa: ' + error.message
        );
        return;
      }

      setNomeEtapa('');
      setInicioEtapa('');
      setFimEtapa('');
      setDistanciaEtapa('');
      setDuracaoEtapa('');
      setDificuldadeEtapa('');

      await carregarPercursos();

      setMensagemEtapa('Etapa criada com sucesso!');
    } catch {
      setMensagemEtapa(
        'Não foi possível criar a etapa.'
      );
    } finally {
      setACriarEtapa(false);
    }
  };

  // INICIAR EDIÇÃO DE ETAPA
  const iniciarEdicaoEtapa = (
    etapa: Etapa,
    percurso: Percurso
  ) => {
    if (!podeEditar(percurso.id_percurso)) return;

    setEtapasPercursoId(null);

    setEtapaEmEdicao({
      id_etapa: etapa.id_etapa,
      id_percurso: percurso.id_percurso
    });

    setNomeEtapaEdicao(etapa.nome);
    setInicioEtapaEdicao(etapa.ponto_inicio);
    setFimEtapaEdicao(etapa.ponto_fim);

    setDistanciaEtapaEdicao(
      etapa.distancia === null
        ? ''
        : String(etapa.distancia)
    );

    setDuracaoEtapaEdicao(
      etapa.duracao_estimada === null
        ? ''
        : String(etapa.duracao_estimada)
    );

    setDificuldadeEtapaEdicao(
      etapa.dificuldade ?? ''
    );

    setMensagemEdicaoEtapa('');
    setMensagemAcaoEtapa('');
  };

  const cancelarEdicaoEtapa = () => {
    setEtapaEmEdicao(null);
    setMensagemEdicaoEtapa('');
  };

  // GUARDAR EDIÇÃO DE ETAPA
  const guardarEdicaoEtapa = async () => {
    if (!etapaEmEdicao || !meuId) return;

    if (
      !nomeEtapaEdicao.trim() ||
      !inicioEtapaEdicao.trim() ||
      !fimEtapaEdicao.trim()
    ) {
      setMensagemEdicaoEtapa(
        'Preenche o nome, o ponto de início e o ponto de fim.'
      );
      return;
    }

    const valores = validarValoresEtapa(
      distanciaEtapaEdicao,
      duracaoEtapaEdicao
    );

    if (valores.erro) {
      setMensagemEdicaoEtapa(valores.erro);
      return;
    }

    if (!podeEditar(etapaEmEdicao.id_percurso)) {
      setMensagemEdicaoEtapa(
        'Não tens permissão para editar esta etapa.'
      );
      return;
    }

    setAGuardarEtapa(true);
    setMensagemEdicaoEtapa('');

    try {
      const { data, error } = await supabase
        .from('etapa')
        .update({
          nome: nomeEtapaEdicao.trim(),
          ponto_inicio: inicioEtapaEdicao.trim(),
          ponto_fim: fimEtapaEdicao.trim(),
          distancia: valores.distancia,
          duracao_estimada: valores.duracao,
          dificuldade: dificuldadeEtapaEdicao || null
        })
        .eq('id_etapa', etapaEmEdicao.id_etapa)
        .eq('id_percurso', etapaEmEdicao.id_percurso)
        .select('id_etapa')
        .maybeSingle();

      if (error) {
        setMensagemEdicaoEtapa(
          'Erro ao editar a etapa: ' + error.message
        );
        return;
      }

      if (!data) {
        setMensagemEdicaoEtapa(
          'A etapa não foi atualizada. Verifica as permissões.'
        );
        return;
      }

      setEtapaEmEdicao(null);

      await carregarPercursos();

      setMensagemAcaoEtapa(
        'Etapa editada com sucesso!'
      );
    } catch {
      setMensagemEdicaoEtapa(
        'Não foi possível editar a etapa.'
      );
    } finally {
      setAGuardarEtapa(false);
    }
  };

  // ELIMINAR ETAPA
  const eliminarEtapa = async () => {
    if (!etapaParaEliminar || aEliminarEtapa) return;

    const alvo = etapaParaEliminar;

    setEtapaParaEliminar(null);
    setMensagemAcaoEtapa('');

    if (!podeEditar(alvo.id_percurso)) {
      setMensagemAcaoEtapa(
        'Não tens permissão para eliminar esta etapa.'
      );
      return;
    }

    setAEliminarEtapa(true);

    try {
      const { data, error } = await supabase
        .from('etapa')
        .delete()
        .eq('id_etapa', alvo.id_etapa)
        .eq('id_percurso', alvo.id_percurso)
        .select('id_etapa');

      if (error) {
        setMensagemAcaoEtapa(
          'Erro ao eliminar a etapa: ' +
          error.message
        );
        return;
      }

      if (data?.length !== 1) {
        setMensagemAcaoEtapa(
          'A etapa não foi eliminada. Verifica as permissões.'
        );
        return;
      }

      if (etapaEmEdicao?.id_etapa === alvo.id_etapa) {
        setEtapaEmEdicao(null);
      }

      await carregarPercursos();

      setMensagemAcaoEtapa(
        'Etapa eliminada com sucesso!'
      );
    } catch {
      setMensagemAcaoEtapa(
        'Não foi possível eliminar a etapa.'
      );
    } finally {
      setAEliminarEtapa(false);
    }
  };

  // SUBMETER PERCURSO PARA APROVAÇÃO
  const submeterPercurso = async () => {
    const id = percursoParaSubmeter;

    setPercursoParaSubmeter(null);

    if (id === null || aSubmeterId !== null) return;

    if (!podeEditar(id)) {
      setMensagemSubmissao(
        'Este percurso não pode ser submetido.'
      );
      return;
    }

    setASubmeterId(id);
    setMensagemSubmissao('');

    try {
      const { error } = await supabase.rpc(
        'submeter_percurso',
        {
          p_id_percurso: id
        }
      );

      if (error) {
        setMensagemSubmissao(
          'Erro ao submeter: ' + error.message
        );
        return;
      }

      // Depois de submetido, deixa de ser editável
      if (editandoId === id) {
        setEditandoId(null);
      }

      if (etapasPercursoId === id) {
        setEtapasPercursoId(null);
      }

      if (etapaEmEdicao?.id_percurso === id) {
        setEtapaEmEdicao(null);
      }

      await carregarPercursos();

      setMensagemSubmissao(
        'Percurso submetido para aprovação!'
      );
    } catch {
      setMensagemSubmissao(
        'Não foi possível submeter o percurso.'
      );
    } finally {
      setASubmeterId(null);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Percursos</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <h2>Percursos de peregrinação</h2>

        {loading ? (
          <IonSpinner name="crescent" />
        ) : mensagem ? (
          <p>{mensagem}</p>
        ) : percursos.length === 0 ? (
          <p>Não existem percursos disponíveis.</p>
        ) : (
          <IonList>
            {percursos.map((percurso) => (
              <IonItem key={percurso.id_percurso}>
                <IonLabel className="ion-text-wrap">
                  <h2>{percurso.nome}</h2>

                  <p>{percurso.descricao}</p>

                  <p>
                    <strong>Partida: </strong>
                    {percurso.ponto_partida || 'Por definir'}
                  </p>

                  <p>
                    <strong>Santuário(s): </strong>
                    {percurso.percurso_santuario
                      .map((r) => r.santuario?.nome)
                      .filter(Boolean)
                      .join(', ') || 'Não associado'}
                  </p>

                  <p>
                    <strong>Estado: </strong>
                    {percurso.estado}
                  </p>

                  <h3>Etapas</h3>

                  {percurso.etapa.length === 0 ? (
                    <p>Ainda não existem etapas.</p>
                  ) : (
                    [...percurso.etapa]
                      .sort(
                        (a, b) =>
                          a.numero_etapa - b.numero_etapa
                      )
                      .map((etapa) => (
                        <div
                          key={etapa.id_etapa}
                          className="ion-margin-bottom"
                        >
                          <p>
                            <strong>
                              {etapa.numero_etapa}. {etapa.nome}
                            </strong>
                          </p>

                          <p>
                            {etapa.ponto_inicio}
                            {' → '}
                            {etapa.ponto_fim}
                          </p>

                          {etapa.distancia !== null && (
                            <p>
                              Distância: {etapa.distancia} km
                            </p>
                          )}

                          {etapa.duracao_estimada !== null && (
                            <p>
                              Duração estimada:{' '}
                              {etapa.duracao_estimada} min
                            </p>
                          )}

                          {etapa.dificuldade && (
                            <p>
                              Dificuldade: {etapa.dificuldade}
                            </p>
                          )}

                          {podeEditar(percurso.id_percurso) && (
                            <>
                              <IonButton
                                size="small"
                                fill="outline"
                                onClick={() =>
                                  iniciarEdicaoEtapa(
                                    etapa,
                                    percurso
                                  )
                                }
                              >
                                Editar etapa
                              </IonButton>

                              <IonButton
                                size="small"
                                fill="clear"
                                color="danger"
                                disabled={aEliminarEtapa}
                                onClick={() =>
                                  setEtapaParaEliminar({
                                    id_etapa: etapa.id_etapa,
                                    id_percurso:
                                      percurso.id_percurso
                                  })
                                }
                              >
                                Eliminar etapa
                              </IonButton>
                            </>
                          )}
                        </div>
                      ))
                  )}

                  {podeEditar(percurso.id_percurso) && (
                    <>
                      <IonButton
                        size="small"
                        fill="outline"
                        className="ion-margin-top"
                        onClick={() =>
                          iniciarEdicao(percurso)
                        }
                      >
                        Editar percurso
                      </IonButton>

                      <IonButton
                        size="small"
                        fill="outline"
                        className="ion-margin-top"
                        onClick={() =>
                          abrirNovaEtapa(percurso)
                        }
                      >
                        Adicionar etapa
                      </IonButton>

                      <IonButton
                        size="small"
                        className="ion-margin-top"
                        disabled={aSubmeterId !== null}
                        onClick={() =>
                          setPercursoParaSubmeter(
                            percurso.id_percurso
                          )
                        }
                      >
                        {aSubmeterId === percurso.id_percurso
                          ? 'A submeter...'
                          : 'Submeter para aprovação'}
                      </IonButton>
                    </>
                  )}
                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        )}

        {mensagemEdicao && <p>{mensagemEdicao}</p>}
        {mensagemAcaoEtapa && <p>{mensagemAcaoEtapa}</p>}
        {mensagemSubmissao && <p>{mensagemSubmissao}</p>}

        {/* EDITAR PERCURSO */}
        {editandoId !== null && (
          <>
            <h2 className="ion-margin-top">
              Editar percurso #{editandoId}
            </h2>

            <IonItem>
              <IonInput
                label="Nome do percurso"
                labelPlacement="stacked"
                value={nomeEdicao}
                onIonInput={(e) =>
                  setNomeEdicao(e.detail.value ?? '')
                }
              />
            </IonItem>

            <IonItem>
              <IonInput
                label="Ponto de partida"
                labelPlacement="stacked"
                value={partidaEdicao}
                onIonInput={(e) =>
                  setPartidaEdicao(e.detail.value ?? '')
                }
              />
            </IonItem>

            <IonItem>
              <IonTextarea
                label="Descrição"
                labelPlacement="stacked"
                autoGrow
                value={descricaoEdicao}
                onIonInput={(e) =>
                  setDescricaoEdicao(e.detail.value ?? '')
                }
              />
            </IonItem>

            <IonItem>
              <IonSelect
                label="Santuário(s) de destino"
                labelPlacement="stacked"
                placeholder="Selecionar santuários"
                multiple={true}
                value={idsSantuariosEdicao}
                onIonChange={(e) =>
                  setIdsSantuariosEdicao(
                    e.detail.value as number[]
                  )
                }
              >
                {santuarios.map((santuario) => (
                  <IonSelectOption
                    key={santuario.id_santuario}
                    value={santuario.id_santuario}
                  >
                    {santuario.nome}
                  </IonSelectOption>
                ))}
              </IonSelect>
            </IonItem>

            <IonButton
              expand="block"
              className="ion-margin-top"
              disabled={aGuardarEdicao}
              onClick={guardarEdicao}
            >
              {aGuardarEdicao
                ? 'A guardar...'
                : 'Guardar alterações'}
            </IonButton>

            <IonButton
              expand="block"
              fill="clear"
              disabled={aGuardarEdicao}
              onClick={cancelarEdicao}
            >
              Cancelar
            </IonButton>
          </>
        )}

        {/* ADICIONAR ETAPA */}
        {etapasPercursoId !== null && (
          <>
            <h2 className="ion-margin-top">
              Adicionar etapa ao percurso #{etapasPercursoId}
            </h2>

            <IonItem>
              <IonInput
                label="Nome da etapa"
                labelPlacement="stacked"
                value={nomeEtapa}
                onIonInput={(e) =>
                  setNomeEtapa(e.detail.value ?? '')
                }
              />
            </IonItem>

            <IonItem>
              <IonInput
                label="Ponto de início"
                labelPlacement="stacked"
                value={inicioEtapa}
                onIonInput={(e) =>
                  setInicioEtapa(e.detail.value ?? '')
                }
              />
            </IonItem>

            <IonItem>
              <IonInput
                label="Ponto de fim"
                labelPlacement="stacked"
                value={fimEtapa}
                onIonInput={(e) =>
                  setFimEtapa(e.detail.value ?? '')
                }
              />
            </IonItem>

            <IonItem>
              <IonInput
                label="Distância (km) — opcional"
                labelPlacement="stacked"
                type="text"
                value={distanciaEtapa}
                onIonInput={(e) =>
                  setDistanciaEtapa(e.detail.value ?? '')
                }
              />
            </IonItem>

            <IonItem>
              <IonInput
                label="Duração estimada (min) — opcional"
                labelPlacement="stacked"
                type="number"
                value={duracaoEtapa}
                onIonInput={(e) =>
                  setDuracaoEtapa(e.detail.value ?? '')
                }
              />
            </IonItem>

            <IonItem>
              <IonSelect
                label="Dificuldade — opcional"
                labelPlacement="stacked"
                placeholder="Selecionar dificuldade"
                value={dificuldadeEtapa}
                onIonChange={(e) =>
                  setDificuldadeEtapa(e.detail.value)
                }
              >
                <IonSelectOption value="Fácil">
                  Fácil
                </IonSelectOption>
                <IonSelectOption value="Moderada">
                  Moderada
                </IonSelectOption>
                <IonSelectOption value="Difícil">
                  Difícil
                </IonSelectOption>
              </IonSelect>
            </IonItem>

            <IonButton
              expand="block"
              className="ion-margin-top"
              disabled={aCriarEtapa}
              onClick={criarEtapa}
            >
              {aCriarEtapa
                ? 'A guardar...'
                : 'Guardar etapa'}
            </IonButton>

            <IonButton
              expand="block"
              fill="clear"
              disabled={aCriarEtapa}
              onClick={fecharNovaEtapa}
            >
              Fechar
            </IonButton>

            {mensagemEtapa && <p>{mensagemEtapa}</p>}
          </>
        )}

        {/* EDITAR ETAPA */}
        {etapaEmEdicao !== null && (
          <>
            <h2 className="ion-margin-top">
              Editar etapa #{etapaEmEdicao.id_etapa}
            </h2>

            <IonItem>
              <IonInput
                label="Nome da etapa"
                labelPlacement="stacked"
                value={nomeEtapaEdicao}
                onIonInput={(e) =>
                  setNomeEtapaEdicao(e.detail.value ?? '')
                }
              />
            </IonItem>

            <IonItem>
              <IonInput
                label="Ponto de início"
                labelPlacement="stacked"
                value={inicioEtapaEdicao}
                onIonInput={(e) =>
                  setInicioEtapaEdicao(e.detail.value ?? '')
                }
              />
            </IonItem>

            <IonItem>
              <IonInput
                label="Ponto de fim"
                labelPlacement="stacked"
                value={fimEtapaEdicao}
                onIonInput={(e) =>
                  setFimEtapaEdicao(e.detail.value ?? '')
                }
              />
            </IonItem>

            <IonItem>
              <IonInput
                label="Distância (km) — opcional"
                labelPlacement="stacked"
                type="text"
                value={distanciaEtapaEdicao}
                onIonInput={(e) =>
                  setDistanciaEtapaEdicao(e.detail.value ?? '')
                }
              />
            </IonItem>

            <IonItem>
              <IonInput
                label="Duração estimada (min) — opcional"
                labelPlacement="stacked"
                type="number"
                value={duracaoEtapaEdicao}
                onIonInput={(e) =>
                  setDuracaoEtapaEdicao(e.detail.value ?? '')
                }
              />
            </IonItem>

            <IonItem>
              <IonSelect
                label="Dificuldade — opcional"
                labelPlacement="stacked"
                placeholder="Selecionar dificuldade"
                value={dificuldadeEtapaEdicao}
                onIonChange={(e) =>
                  setDificuldadeEtapaEdicao(e.detail.value)
                }
              >
                <IonSelectOption value="Fácil">
                  Fácil
                </IonSelectOption>
                <IonSelectOption value="Moderada">
                  Moderada
                </IonSelectOption>
                <IonSelectOption value="Difícil">
                  Difícil
                </IonSelectOption>
              </IonSelect>
            </IonItem>

            <IonButton
              expand="block"
              className="ion-margin-top"
              disabled={aGuardarEtapa}
              onClick={guardarEdicaoEtapa}
            >
              {aGuardarEtapa
                ? 'A guardar...'
                : 'Guardar alterações da etapa'}
            </IonButton>

            <IonButton
              expand="block"
              fill="clear"
              disabled={aGuardarEtapa}
              onClick={cancelarEdicaoEtapa}
            >
              Cancelar
            </IonButton>

            {mensagemEdicaoEtapa && (
              <p>{mensagemEdicaoEtapa}</p>
            )}
          </>
        )}

        {/* CRIAR PERCURSO */}
        <h2 className="ion-margin-top">
          Criar novo percurso
        </h2>

        <IonItem>
          <IonInput
            label="Nome do percurso"
            labelPlacement="stacked"
            value={nome}
            onIonInput={(e) =>
              setNome(e.detail.value ?? '')
            }
          />
        </IonItem>

        <IonItem>
          <IonInput
            label="Ponto de partida"
            labelPlacement="stacked"
            value={pontoPartida}
            onIonInput={(e) =>
              setPontoPartida(e.detail.value ?? '')
            }
          />
        </IonItem>

        <IonItem>
          <IonTextarea
            label="Descrição"
            labelPlacement="stacked"
            autoGrow
            value={descricao}
            onIonInput={(e) =>
              setDescricao(e.detail.value ?? '')
            }
          />
        </IonItem>

        <IonItem>
          <IonSelect
            label="Santuário(s) de destino"
            labelPlacement="stacked"
            placeholder="Selecionar santuários"
            multiple={true}
            value={idsSantuarios}
            onIonChange={(e) =>
              setIdsSantuarios(
                e.detail.value as number[]
              )
            }
          >
            {santuarios.map((santuario) => (
              <IonSelectOption
                key={santuario.id_santuario}
                value={santuario.id_santuario}
              >
                {santuario.nome}
              </IonSelectOption>
            ))}
          </IonSelect>
        </IonItem>

        <IonButton
          expand="block"
          className="ion-margin-top"
          onClick={criarPercurso}
          disabled={
            aCriar ||
            !nome.trim() ||
            !pontoPartida.trim() ||
            idsSantuarios.length === 0
          }
        >
          {aCriar
            ? 'A guardar...'
            : 'Criar percurso'}
        </IonButton>

        {mensagemCriacao && (
          <p>{mensagemCriacao}</p>
        )}
      </IonContent>

      {/* CONFIRMAR SUBMISSÃO */}
      <IonAlert
        isOpen={percursoParaSubmeter !== null}
        header="Submeter percurso para aprovação?"
        message={
          'Depois de submeter, não poderás editar o percurso ' +
          'enquanto estiver pendente. O percurso precisa de ' +
          'pelo menos um santuário e uma etapa.'
        }
        onDidDismiss={() =>
          setPercursoParaSubmeter(null)
        }
        buttons={[
          {
            text: 'Cancelar',
            role: 'cancel'
          },
          {
            text: 'Submeter',
            handler: () => {
              void submeterPercurso();
            }
          }
        ]}
      />

      {/* CONFIRMAR ELIMINAÇÃO DE ETAPA */}
      <IonAlert
        isOpen={etapaParaEliminar !== null}
        header="Eliminar etapa?"
        message="Esta ação não pode ser anulada."
        onDidDismiss={() =>
          setEtapaParaEliminar(null)
        }
        buttons={[
          {
            text: 'Cancelar',
            role: 'cancel'
          },
          {
            text: 'Eliminar',
            role: 'destructive',
            handler: () => {
              void eliminarEtapa();
            }
          }
        ]}
      />
    </IonPage>
  );
};

export default Tab2;
