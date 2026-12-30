
/**
 * PÁGINA — GERIR PERCURSOS
 * Permite ao administrador consultar, aprovar e rejeitar percursos.
 * As permissões são verificadas no Supabase.
 */

import { useState } from 'react';

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonButton,
  IonTextarea,
  IonSpinner,
  IonAlert,
  useIonViewWillEnter
} from '@ionic/react';

import { supabase } from '../../lib/supabase';

import {
  obterPercursos,
  aprovarPercurso,
  rejeitarPercurso
} from '../../services/percursoService';

import type { Percurso } from '../../types/percurso';

const GerirPercursos: React.FC = () => {

  // Percursos que aguardam a decisão do administrador.
  const [pendentes, setPendentes] = useState<Percurso[]>([]);

  // Estados da página e das permissões.
  const [loading, setLoading] = useState(true);
  const [eAdministrador, setEAdministrador] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [aProcessar, setAProcessar] = useState(false);

  // Estados da aprovação e rejeição.
  const [idParaAprovar, setIdParaAprovar] = useState<number | null>(null);
  const [idParaRejeitar, setIdParaRejeitar] = useState<number | null>(null);
  const [motivoRejeicao, setMotivoRejeicao] = useState('');

  // Verifica o perfil do utilizador e carrega os percursos pendentes.
  const carregarPendentes = async () => {
    setLoading(true);
    setMensagem('');
    setEAdministrador(false);
    setPendentes([]);

    try {
      // Obtém o utilizador autenticado.
      const { data: { user }, error: erroAuth } =
        await supabase.auth.getUser();

      if (erroAuth || !user) {
        setMensagem('Tens de iniciar sessão.');
        return;
      }

      // Verifica se o utilizador é administrador e está ativo.
      const { data: perfil, error: erroPerfil } = await supabase
        .from('utilizador')
        .select('perfil, estado_conta')
        .eq('id_utilizador', user.id)
        .maybeSingle();

      if (erroPerfil) {
        setMensagem(
          'Erro ao verificar o perfil: ' + erroPerfil.message
        );
        return;
      }

      if (
        perfil?.perfil !== 'administrador' ||
        perfil?.estado_conta !== 'ativo'
      ) {
        setMensagem(
          'Esta página é exclusiva dos administradores.'
        );
        return;
      }

      setEAdministrador(true);

      // Consulta os percursos disponíveis ao administrador.
      const { data, error } = await obterPercursos();

      if (error) {
        setMensagem(
          'Erro ao carregar percursos: ' + error.message
        );
        return;
      }

      // Apresenta apenas os percursos pendentes de aprovação.
      const listaPendentes = (data ?? []).filter(
        (percurso) => percurso.estado === 'pendente'
      );

      setPendentes(listaPendentes as unknown as Percurso[]);

    } catch {
      setMensagem('Não foi possível carregar os percursos.');
    } finally {
      setLoading(false);
    }
  };

  // Atualiza a lista sempre que a página é apresentada.
  useIonViewWillEnter(() => {
    void carregarPendentes();
  });

  // Aprova um percurso através da função SQL do Supabase.
  const confirmarAprovacao = async (idPercurso: number) => {
    if (!eAdministrador || aProcessar) return;

    setAProcessar(true);
    setMensagem('');

    try {
      const { error } = await aprovarPercurso(idPercurso);

      if (error) {
        setMensagem('Erro ao aprovar: ' + error.message);
        return;
      }

      // Remove da lista o percurso que foi aprovado.
      setPendentes((atuais) =>
        atuais.filter((p) => p.id_percurso !== idPercurso)
      );

      setMensagem('Percurso aprovado com sucesso!');

    } catch {
      setMensagem('Não foi possível aprovar o percurso.');
    } finally {
      setAProcessar(false);
    }
  };

  // Abre o formulário para justificar a rejeição.
  const iniciarRejeicao = (idPercurso: number) => {
    setIdParaRejeitar(idPercurso);
    setMotivoRejeicao('');
    setMensagem('');
  };

  // Rejeita um percurso e guarda o motivo da rejeição.
  const confirmarRejeicao = async (idPercurso: number) => {
    if (!eAdministrador || aProcessar) return;

    if (!motivoRejeicao.trim()) {
      setMensagem('É obrigatório indicar o motivo da rejeição.');
      return;
    }

    setAProcessar(true);
    setMensagem('');

    try {
      const { error } = await rejeitarPercurso(
        idPercurso,
        motivoRejeicao
      );

      if (error) {
        setMensagem('Erro ao rejeitar: ' + error.message);
        return;
      }

      // Remove o percurso da lista de pendentes.
      setPendentes((atuais) =>
        atuais.filter((p) => p.id_percurso !== idPercurso)
      );

      setIdParaRejeitar(null);
      setMotivoRejeicao('');

      setMensagem('Percurso rejeitado com sucesso!');

    } catch {
      setMensagem('Não foi possível rejeitar o percurso.');
    } finally {
      setAProcessar(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Gerir percursos</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">

        <h2>Gerir percursos</h2>

        {/* Permite regressar ao painel de Administração. */}
        <IonButton
            fill="outline"
            routerLink="/admin"
            className="ion-margin-bottom"
             >
            Voltar ao painel de Administração
        </IonButton>

        <p>
          Consulta os percursos submetidos pelos peregrinos
          e decide se devem ser aprovados ou rejeitados.
        </p>

        {/* Mensagens de erro e sucesso. */}
        {mensagem && <p>{mensagem}</p>}

        {loading ? (
          <IonSpinner name="crescent" />
        ) : !eAdministrador ? (
          <p>Não tens acesso à gestão de percursos.</p>
        ) : (
          <>
            {/* LISTA DOS PERCURSOS PENDENTES */}

            <h3>Percursos pendentes</h3>

            <IonButton
              fill="outline"
              size="small"
              disabled={aProcessar}
              onClick={() => void carregarPendentes()}
            >
              Atualizar lista
            </IonButton>

            {pendentes.length === 0 ? (
              <p>Não existem percursos pendentes de aprovação.</p>
            ) : (
              pendentes.map((percurso) => (
                <IonCard key={percurso.id_percurso}>

                  <IonCardHeader>
                    <IonCardTitle>{percurso.nome}</IonCardTitle>
                  </IonCardHeader>

                  <IonCardContent>

                    {percurso.descricao && (
                      <p>{percurso.descricao}</p>
                    )}

                    <p>
                      <strong>Partida: </strong>
                      {percurso.ponto_partida || 'Por definir'}
                    </p>

                    <p>
                      <strong>Santuário(s): </strong>
                      {percurso.percurso_santuario
                        .map((associacao) =>
                          associacao.santuario?.nome
                        )
                        .filter(Boolean)
                        .join(', ') || 'Não definido'}
                    </p>

                    <p>
                      <strong>Etapas: </strong>
                      {percurso.etapa.length}
                    </p>

                    <p>
                      <strong>Estado: </strong>
                      {percurso.estado}
                    </p>

                    {/* Consulta dos detalhes antes da decisão. */}
                    <IonButton
                      size="small"
                      fill="outline"
                      routerLink={
                        `/tab2/detalhes/${percurso.id_percurso}`
                      }
                    >
                      Ver detalhes
                    </IonButton>

                    {/* Aprovação do percurso. */}
                    <IonButton
                      size="small"
                      color="success"
                      disabled={aProcessar}
                      onClick={() =>
                        setIdParaAprovar(percurso.id_percurso)
                      }
                    >
                      Aprovar
                    </IonButton>

                    {/* Rejeição do percurso. */}
                    <IonButton
                      size="small"
                      color="danger"
                      fill="outline"
                      disabled={aProcessar}
                      onClick={() =>
                        iniciarRejeicao(percurso.id_percurso)
                      }
                    >
                      Rejeitar
                    </IonButton>

                    {/* Motivo obrigatório para rejeitar. */}
                    {idParaRejeitar === percurso.id_percurso && (
                      <>
                        <IonTextarea
                          className="ion-margin-top"
                          label="Motivo da rejeição"
                          labelPlacement="stacked"
                          placeholder="Indica o motivo da rejeição"
                          autoGrow
                          value={motivoRejeicao}
                          onIonInput={(e) =>
                            setMotivoRejeicao(e.detail.value ?? '')
                          }
                        />

                        <IonButton
                          expand="block"
                          color="danger"
                          disabled={aProcessar}
                          onClick={() =>
                            void confirmarRejeicao(
                              percurso.id_percurso
                            )
                          }
                        >
                          Confirmar rejeição
                        </IonButton>

                        <IonButton
                          expand="block"
                          fill="clear"
                          disabled={aProcessar}
                          onClick={() => {
                            setIdParaRejeitar(null);
                            setMotivoRejeicao('');
                          }}
                        >
                          Cancelar
                        </IonButton>
                      </>
                    )}

                  </IonCardContent>
                </IonCard>
              ))
            )}
          </>
        )}

        {/* Regresso à lista pública de percursos. */}
        <IonButton
          expand="block"
          fill="outline"
          routerLink="/tab2"
          className="ion-margin-top"
        >
          Voltar aos percursos
        </IonButton>

      </IonContent>

      {/* Confirmação antes de aprovar um percurso. */}
      <IonAlert
        isOpen={idParaAprovar !== null}
        header="Aprovar percurso?"
        message={
          'O percurso ficará aprovado e disponível ' +
          'na lista pública.'
        }
        onDidDismiss={() => setIdParaAprovar(null)}
        buttons={[
          {
            text: 'Cancelar',
            role: 'cancel'
          },
          {
            text: 'Aprovar',
            handler: () => {
              if (idParaAprovar !== null) {
                void confirmarAprovacao(idParaAprovar);
              }
            }
          }
        ]}
      />

    </IonPage>
  );
};

export default GerirPercursos;
