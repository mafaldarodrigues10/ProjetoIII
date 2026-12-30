
/**
 * PÁGINA — EDITAR PERCURSO
 * Permite editar as informações, os santuários e as etapas de um percurso.
 * O criador pode editar o percurso enquanto estiver em rascunho.
 * Também pode submeter o percurso para aprovação do administrador.
 */

import { useState } from 'react';
import { useParams } from 'react-router-dom';

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonItem,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
  IonButton,
  IonSpinner,
  IonList,
  IonLabel,
  IonAlert,
  useIonViewWillEnter
} from '@ionic/react';

import { supabase } from '../../lib/supabase';

import {
  obterPercursos,
  atualizarPercurso,
  atualizarSantuariosPercurso,
  submeterPercurso
} from '../../services/percursoService';

import { obterSantuarios } from '../../services/santuarioService';

import {
  obterEtapasPercurso,
  criarEtapa,
  atualizarEtapa,
  eliminarEtapa
} from '../../services/etapaService';

import type { Santuario } from '../../types/santuario';
import type { Etapa } from '../../types/etapa';

const EditarPercurso: React.FC = () => {
  // Identificador do percurso recebido através do endereço da página.
  const { id } = useParams<{ id: string }>();
  const idPercurso = Number(id);

  // Informações gerais do percurso.
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [pontoPartida, setPontoPartida] = useState('');

  // Santuários disponíveis e associados ao percurso.
  const [santuarios, setSantuarios] = useState<Santuario[]>([]);
  const [idsSantuarios, setIdsSantuarios] = useState<number[]>([]);

  // Estados da edição do percurso.
  const [loading, setLoading] = useState(true);
  const [podeEditar, setPodeEditar] = useState(false);
  const [aGuardar, setAGuardar] = useState(false);
  const [mensagem, setMensagem] = useState('');

  // Etapas pertencentes ao percurso.
  const [etapas, setEtapas] = useState<Etapa[]>([]);

  // Formulário de criação e edição de etapas.
  const [mostrarFormularioEtapa, setMostrarFormularioEtapa] =
    useState(false);

  const [idEtapaEmEdicao, setIdEtapaEmEdicao] =
    useState<number | null>(null);

  const [nomeEtapa, setNomeEtapa] = useState('');
  const [inicioEtapa, setInicioEtapa] = useState('');
  const [fimEtapa, setFimEtapa] = useState('');
  const [distanciaEtapa, setDistanciaEtapa] = useState('');
  const [duracaoEtapa, setDuracaoEtapa] = useState('');
  const [dificuldadeEtapa, setDificuldadeEtapa] = useState('');

  // Estados das operações sobre as etapas.
  const [aGuardarEtapa, setAGuardarEtapa] = useState(false);
  const [aEliminarEtapa, setAEliminarEtapa] = useState(false);
  const [etapaParaEliminar, setEtapaParaEliminar] =
    useState<number | null>(null);

  const [mensagemEtapa, setMensagemEtapa] = useState('');

  // Estados da submissão para aprovação.
  const [confirmarSubmissao, setConfirmarSubmissao] = useState(false);
  const [aSubmeter, setASubmeter] = useState(false);

  // Consulta as etapas atualizadas na base de dados.
  const carregarEtapas = async () => {
    const { data, error } = await obterEtapasPercurso(idPercurso);

    if (error) {
      setMensagemEtapa('Erro ao carregar etapas: ' + error.message);
      return false;
    }

    setEtapas(data ?? []);
    return true;
  };

  // Carrega o percurso e verifica as permissões do utilizador.
  const carregarPercurso = async () => {
    setLoading(true);
    setMensagem('');
    setMensagemEtapa('');
    setPodeEditar(false);

    try {
      const { data: { user }, error: erroAuth } =
        await supabase.auth.getUser();

      if (erroAuth || !user) {
        setMensagem('Tens de iniciar sessão.');
        return;
      }

      // Procura o percurso através do serviço.
      const { data, error } = await obterPercursos();

      if (error) {
        setMensagem('Erro ao carregar percurso: ' + error.message);
        return;
      }

      const percurso = (data ?? []).find(
        (p) => p.id_percurso === idPercurso
      );

      if (!percurso) {
        setMensagem('Percurso não encontrado.');
        return;
      }

      // A edição só é permitida ao criador enquanto for rascunho.
      if (
        percurso.id_criador !== user.id ||
        percurso.estado !== 'rascunho'
      ) {
        setMensagem('Este percurso não está disponível para edição.');
        return;
      }

      // Obtém os santuários disponíveis.
      const { data: listaSantuarios, error: erroSantuarios } =
        await obterSantuarios();

      if (erroSantuarios) {
        setMensagem(
          'Erro ao carregar santuários: ' + erroSantuarios.message
        );
        return;
      }

      setSantuarios(listaSantuarios ?? []);

      // Preenche o formulário com os dados guardados.
      setNome(percurso.nome);
      setDescricao(percurso.descricao ?? '');
      setPontoPartida(percurso.ponto_partida ?? '');

      setIdsSantuarios(
        percurso.percurso_santuario.map(
          (associacao) => associacao.id_santuario
        )
      );

      // Obtém as etapas associadas ao percurso.
      const etapasCarregadas = await carregarEtapas();

      if (!etapasCarregadas) {
        setMensagem('Não foi possível carregar as etapas.');
        return;
      }

      setPodeEditar(true);

    } catch {
      setMensagem('Não foi possível carregar o percurso.');
    } finally {
      setLoading(false);
    }
  };

  // Atualiza os dados quando a página é apresentada.
  useIonViewWillEnter(() => {
    void carregarPercurso();
  });

  // Guarda as informações gerais e os santuários do percurso.
  const guardarAlteracoes = async () => {
    if (!podeEditar || aGuardar || aSubmeter) return;

    if (!nome.trim() || !pontoPartida.trim()) {
      setMensagem('Preenche o nome e o ponto de partida.');
      return;
    }

    if (idsSantuarios.length === 0) {
      setMensagem('Seleciona pelo menos um santuário.');
      return;
    }

    setAGuardar(true);
    setMensagem('');

    try {
      // Atualiza as informações gerais.
      const { data, error } = await atualizarPercurso(
        idPercurso,
        nome,
        descricao,
        pontoPartida
      );

      if (error || !data) {
        setMensagem(
          'Não foi possível atualizar o percurso: ' +
          (error?.message ?? 'Verifica as permissões.')
        );
        return;
      }

      // Atualiza os santuários associados.
      const erroSantuarios = await atualizarSantuariosPercurso(
        idPercurso,
        idsSantuarios
      );

      if (erroSantuarios) {
        setMensagem(
          'As informações gerais foram guardadas, mas houve um erro ' +
          'nos santuários: ' + erroSantuarios
        );
        return;
      }

      setMensagem('Percurso atualizado com sucesso!');

    } catch {
      setMensagem('Ocorreu um erro ao guardar as alterações.');
    } finally {
      setAGuardar(false);
    }
  };

  // Limpa os campos utilizados na criação ou edição de etapas.
  const limparFormularioEtapa = () => {
    setIdEtapaEmEdicao(null);
    setNomeEtapa('');
    setInicioEtapa('');
    setFimEtapa('');
    setDistanciaEtapa('');
    setDuracaoEtapa('');
    setDificuldadeEtapa('');
  };

  // Abre o formulário para adicionar uma etapa nova.
  const adicionarNovaEtapa = () => {
    limparFormularioEtapa();
    setMensagemEtapa('');
    setMostrarFormularioEtapa(true);
  };

  // Abre o formulário com os dados de uma etapa existente.
  const editarEtapa = (etapa: Etapa) => {
    setIdEtapaEmEdicao(etapa.id_etapa);
    setNomeEtapa(etapa.nome);
    setInicioEtapa(etapa.ponto_inicio);
    setFimEtapa(etapa.ponto_fim);

    setDistanciaEtapa(
      etapa.distancia === null ? '' : String(etapa.distancia)
    );

    setDuracaoEtapa(
      etapa.duracao_estimada === null
        ? ''
        : String(etapa.duracao_estimada)
    );

    setDificuldadeEtapa(etapa.dificuldade ?? '');
    setMensagemEtapa('');
    setMostrarFormularioEtapa(true);
  };

  // Cancela a criação ou edição de uma etapa.
  const cancelarFormularioEtapa = () => {
    limparFormularioEtapa();
    setMostrarFormularioEtapa(false);
  };

  // Valida e guarda uma etapa nova ou existente.
  const guardarEtapa = async () => {
    if (!podeEditar || aGuardarEtapa || aSubmeter) return;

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

    // Converte a distância e a duração para valores numéricos.
    const distancia = distanciaEtapa.trim()
      ? Number(distanciaEtapa.replace(',', '.'))
      : null;

    const duracao = duracaoEtapa.trim()
      ? Number(duracaoEtapa)
      : null;

    if (
      distancia !== null &&
      (!Number.isFinite(distancia) || distancia < 0)
    ) {
      setMensagemEtapa('Introduz uma distância válida.');
      return;
    }

    if (
      duracao !== null &&
      (!Number.isInteger(duracao) || duracao < 0)
    ) {
      setMensagemEtapa(
        'A duração deve ser um número inteiro de minutos.'
      );
      return;
    }

    setAGuardarEtapa(true);
    setMensagemEtapa('');

    // Dados comuns à criação e à edição.
    const dadosEtapa = {
      nome: nomeEtapa.trim(),
      ponto_inicio: inicioEtapa.trim(),
      ponto_fim: fimEtapa.trim(),
      distancia,
      duracao_estimada: duracao,
      dificuldade: dificuldadeEtapa || null
    };

    try {
      let resultado;

      if (idEtapaEmEdicao === null) {
        // Calcula o próximo número de etapa disponível.
        const proximoNumero =
          Math.max(0, ...etapas.map((e) => e.numero_etapa)) + 1;

        resultado = await criarEtapa(
          idPercurso,
          proximoNumero,
          dadosEtapa
        );

      } else {
        // Atualiza uma etapa que já existe.
        resultado = await atualizarEtapa(
          idPercurso,
          idEtapaEmEdicao,
          dadosEtapa
        );
      }

      if (resultado.error || !resultado.data) {
        setMensagemEtapa(
          'Não foi possível guardar a etapa: ' +
          (resultado.error?.message ?? 'Verifica as permissões.')
        );
        return;
      }

      const atualizou = await carregarEtapas();

      if (!atualizou) return;

      cancelarFormularioEtapa();
      setMensagemEtapa('Etapa guardada com sucesso!');

    } catch {
      setMensagemEtapa('Ocorreu um erro ao guardar a etapa.');
    } finally {
      setAGuardarEtapa(false);
    }
  };

  // Elimina a etapa depois da confirmação do utilizador.
  const confirmarEliminarEtapa = async (idEtapa: number) => {
    if (!podeEditar || aEliminarEtapa || aSubmeter) return;

    setAEliminarEtapa(true);
    setMensagemEtapa('');

    try {
      const { data, error } = await eliminarEtapa(
        idPercurso,
        idEtapa
      );

      if (error || !data) {
        setMensagemEtapa(
          'Não foi possível eliminar a etapa: ' +
          (error?.message ?? 'Verifica as permissões.')
        );
        return;
      }

      if (idEtapaEmEdicao === idEtapa) {
        cancelarFormularioEtapa();
      }

      const atualizou = await carregarEtapas();

      if (!atualizou) return;

      setMensagemEtapa('Etapa eliminada com sucesso!');

    } catch {
      setMensagemEtapa('Ocorreu um erro ao eliminar a etapa.');
    } finally {
      setAEliminarEtapa(false);
    }
  };

  // Submete o percurso para análise do administrador.
  const enviarPercursoParaAprovacao = async () => {
    if (
      !podeEditar ||
      aSubmeter ||
      aGuardar ||
      aGuardarEtapa ||
      aEliminarEtapa
    ) return;

    setASubmeter(true);
    setMensagem('');

    try {
      // A função SQL confirma as permissões e os requisitos.
      const { error } = await submeterPercurso(idPercurso);

      if (error) {
        setMensagem('Erro ao submeter percurso: ' + error.message);
        return;
      }

      // Após a submissão, o peregrino deixa de poder editar.
      setPodeEditar(false);
      setMensagem(
        'Percurso submetido para aprovação! ' +
        'O estado passou para pendente.'
      );

    } catch {
      setMensagem('Não foi possível submeter o percurso.');
    } finally {
      setASubmeter(false);
    }
  };

  // Verifica se o percurso pode ser apresentado para submissão.
  const prepararSubmissao = () => {
    setMensagem('');

    if (etapas.length === 0) {
      setMensagem(
        'Adiciona pelo menos uma etapa antes de submeter o percurso.'
      );
      return;
    }

    if (idsSantuarios.length === 0) {
      setMensagem(
        'Seleciona pelo menos um santuário antes de submeter.'
      );
      return;
    }

    // Abre a confirmação para evitar submissões acidentais.
    setConfirmarSubmissao(true);
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Editar percurso</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <h2>Editar percurso</h2>

        {loading ? (
          <IonSpinner name="crescent" />
        ) : !podeEditar ? (
          <p>{mensagem}</p>
        ) : (
          <>
            {/* INFORMAÇÕES GERAIS DO PERCURSO */}

            <h3>Informações gerais</h3>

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
                  setIdsSantuarios(e.detail.value as number[])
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
              disabled={aGuardar || aSubmeter}
              onClick={guardarAlteracoes}
            >
              {aGuardar
                ? 'A guardar...'
                : 'Guardar alterações do percurso'}
            </IonButton>

            {mensagem && <p>{mensagem}</p>}

            {/* LISTA DAS ETAPAS */}

            <h3 className="ion-margin-top">Etapas do percurso</h3>

            {etapas.length === 0 ? (
              <p>Este percurso ainda não tem etapas.</p>
            ) : (
              <IonList>
                {etapas.map((etapa) => (
                  <IonItem key={etapa.id_etapa}>
                    <IonLabel className="ion-text-wrap">
                      <h2>
                        {etapa.numero_etapa}. {etapa.nome}
                      </h2>

                      <p>
                        {etapa.ponto_inicio}
                        {' → '}
                        {etapa.ponto_fim}
                      </p>

                      {etapa.distancia !== null && (
                        <p>Distância: {etapa.distancia} km</p>
                      )}

                      {etapa.duracao_estimada !== null && (
                        <p>
                          Duração: {etapa.duracao_estimada} min
                        </p>
                      )}

                      {etapa.dificuldade && (
                        <p>
                          Dificuldade: {etapa.dificuldade}
                        </p>
                      )}

                      <IonButton
                        size="small"
                        fill="outline"
                        disabled={aSubmeter}
                        onClick={() => editarEtapa(etapa)}
                      >
                        Editar etapa
                      </IonButton>

                      <IonButton
                        size="small"
                        fill="clear"
                        color="danger"
                        disabled={aEliminarEtapa || aSubmeter}
                        onClick={() =>
                          setEtapaParaEliminar(etapa.id_etapa)
                        }
                      >
                        Eliminar etapa
                      </IonButton>
                    </IonLabel>
                  </IonItem>
                ))}
              </IonList>
            )}

            {!mostrarFormularioEtapa && (
              <IonButton
                expand="block"
                fill="outline"
                className="ion-margin-top"
                disabled={aSubmeter}
                onClick={adicionarNovaEtapa}
              >
                Adicionar etapa
              </IonButton>
            )}

            {/* FORMULÁRIO PARA CRIAR OU EDITAR ETAPAS */}

            {mostrarFormularioEtapa && (
              <>
                <h3 className="ion-margin-top">
                  {idEtapaEmEdicao === null
                    ? 'Adicionar etapa'
                    : 'Editar etapa'}
                </h3>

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
                    label="Duração (min) — opcional"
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
                  disabled={aGuardarEtapa || aSubmeter}
                  onClick={guardarEtapa}
                >
                  {aGuardarEtapa
                    ? 'A guardar...'
                    : 'Guardar etapa'}
                </IonButton>

                <IonButton
                  expand="block"
                  fill="clear"
                  disabled={aGuardarEtapa}
                  onClick={cancelarFormularioEtapa}
                >
                  Cancelar
                </IonButton>
              </>
            )}

            {mensagemEtapa && <p>{mensagemEtapa}</p>}

            {/* SUBMISSÃO PARA APROVAÇÃO */}

            <h3 className="ion-margin-top">
              Submeter percurso
            </h3>

            <p>
              Quando terminares de preparar o percurso,
              podes enviá-lo para análise do administrador.
            </p>

            <IonButton
              expand="block"
              color="success"
              disabled={
                aSubmeter ||
                aGuardar ||
                aGuardarEtapa ||
                aEliminarEtapa ||
                mostrarFormularioEtapa
              }
              onClick={prepararSubmissao}
            >
              {aSubmeter
                ? 'A submeter...'
                : 'Submeter para aprovação'}
            </IonButton>
          </>
        )}

        {/* Regresso à lista dos percursos do utilizador. */}
        <IonButton
          expand="block"
          fill="outline"
          routerLink="/tab2/meus"
          className="ion-margin-top"
        >
          Voltar aos meus percursos
        </IonButton>
      </IonContent>

      {/* Confirmação antes de submeter o percurso. */}
      <IonAlert
        isOpen={confirmarSubmissao}
        header="Submeter percurso?"
        message={
          'Depois da submissão, o percurso ficará pendente ' +
          'e não poderá ser editado até ser analisado.'
        }
        onDidDismiss={() => setConfirmarSubmissao(false)}
        buttons={[
          {
            text: 'Cancelar',
            role: 'cancel'
          },
          {
            text: 'Submeter',
            handler: () => {
              void enviarPercursoParaAprovacao();
            }
          }
        ]}
      />

      {/* Confirmação antes de eliminar uma etapa. */}
      <IonAlert
        isOpen={etapaParaEliminar !== null}
        header="Eliminar etapa?"
        message="Esta ação não pode ser anulada."
        onDidDismiss={() => setEtapaParaEliminar(null)}
        buttons={[
          {
            text: 'Cancelar',
            role: 'cancel'
          },
          {
            text: 'Eliminar',
            role: 'destructive',
            handler: () => {
              if (etapaParaEliminar !== null) {
                void confirmarEliminarEtapa(etapaParaEliminar);
              }
            }
          }
        ]}
      />
    </IonPage>
  );
};

export default EditarPercurso;
