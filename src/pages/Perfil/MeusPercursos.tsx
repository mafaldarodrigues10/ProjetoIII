
/**
 * PÁGINA — OS MEUS PERCURSOS
 * Apresenta os percursos criados pelo utilizador autenticado.
 * Permite consultar, editar e eliminar percursos em rascunho.
 */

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
  IonButton,
  IonSpinner,
  IonAlert,
  useIonViewWillEnter
} from '@ionic/react';

import { supabase } from '../../lib/supabase';

import {
  obterPercursos,
  eliminarPercurso
} from '../../services/percursoService';

import type { Percurso } from '../../types/percurso';

const MeusPercursos: React.FC = () => {

  // Percursos do utilizador e estados da página.
  const [percursos, setPercursos] = useState<Percurso[]>([]);
  const [loading, setLoading] = useState(true);
  const [mensagem, setMensagem] = useState('');

  // Estados utilizados na eliminação de percursos.
  const [idParaEliminar, setIdParaEliminar] = useState<number | null>(null);
  const [aEliminar, setAEliminar] = useState(false);
  const [mensagemEliminacao, setMensagemEliminacao] = useState('');

  // Consulta os percursos pertencentes ao utilizador autenticado.
  const carregarMeusPercursos = async () => {
    setLoading(true);
    setMensagem('');
    setMensagemEliminacao('');

    try {
      // Obtém o utilizador que iniciou sessão.
      const { data: { user }, error: erroAuth } =
        await supabase.auth.getUser();

      if (erroAuth || !user) {
        setPercursos([]);
        setMensagem('Inicia sessão para consultar os teus percursos.');
        return;
      }

      // Obtém os percursos através do serviço.
      const { data, error } = await obterPercursos();

      if (error) {
        setMensagem('Erro ao carregar percursos: ' + error.message);
        return;
      }

      // Mostra apenas os percursos criados pelo utilizador atual.
      const meusPercursos = (data ?? []).filter(
        (percurso) => percurso.id_criador === user.id
      );

      setPercursos(meusPercursos as unknown as Percurso[]);

    } catch {
      setMensagem('Não foi possível carregar os teus percursos.');
    } finally {
      setLoading(false);
    }
  };

  // Atualiza a lista sempre que a página é apresentada.
  useIonViewWillEnter(() => {
    void carregarMeusPercursos();
  });

  // Elimina um percurso em rascunho após confirmação.
  const confirmarEliminacao = async (idPercurso: number) => {
    if (aEliminar) return;

    // Confirma que o percurso existe na lista e está em rascunho.
    const percurso = percursos.find(
      (p) => p.id_percurso === idPercurso
    );

    if (!percurso || percurso.estado !== 'rascunho') {
      setMensagemEliminacao(
        'Este percurso não está disponível para eliminação.'
      );
      return;
    }

    setAEliminar(true);
    setMensagemEliminacao('');

    try {
      // Pede ao serviço para eliminar o percurso no Supabase.
      const { data, error } = await eliminarPercurso(idPercurso);

      if (error || !data) {
        setMensagemEliminacao(
          'Não foi possível eliminar o percurso: ' +
          (error?.message ?? 'Verifica as permissões.')
        );
        return;
      }

      // Remove da lista o percurso que foi eliminado.
      setPercursos((atuais) =>
        atuais.filter((p) => p.id_percurso !== idPercurso)
      );

      setMensagemEliminacao('Percurso eliminado com sucesso!');

    } catch {
      setMensagemEliminacao('Ocorreu um erro ao eliminar o percurso.');
    } finally {
      setAEliminar(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Os meus percursos</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">

        <h2>Os meus percursos</h2>

        <p>Consulta os percursos que criaste e o estado de cada um.</p>

        {/* Acesso à criação de um novo percurso. */}
        <IonButton
          expand="block"
          routerLink="/tab2/criar"
        >
          Criar novo percurso
        </IonButton>

        {/* LISTA DOS PERCURSOS DO UTILIZADOR */}

        {loading ? (
          <IonSpinner name="crescent" />
        ) : mensagem ? (
          <p>{mensagem}</p>
        ) : percursos.length === 0 ? (
          <p>Ainda não criaste nenhum percurso.</p>
        ) : (
          <IonList>
            {percursos.map((percurso) => (
              <IonItem key={percurso.id_percurso}>
                <IonLabel className="ion-text-wrap">

                  {/* Informações gerais do percurso. */}
                  <h2>{percurso.nome}</h2>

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
                      .map((associacao) => associacao.santuario?.nome)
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


                    {/* Mostra a justificação quando o percurso foi rejeitado. */}
                    {percurso.estado === 'rejeitado' && percurso.motivo_rejeicao && (
                  <p>
                    <strong>Motivo da rejeição: </strong>
                    {percurso.motivo_rejeicao}
                  </p>
                    )}


                  {/* Permite consultar qualquer percurso do utilizador. */}
                  <IonButton
                    size="small"
                    fill="outline"
                    routerLink={`/tab2/detalhes/${percurso.id_percurso}`}
                  >
                    Ver detalhes
                  </IonButton>

                  {/* Permite editar apenas percursos em rascunho. */}
                  {percurso.estado === 'rascunho' && (
                    <IonButton
                      size="small"
                      fill="outline"
                      routerLink={`/tab2/editar/${percurso.id_percurso}`}
                    >
                      Editar percurso
                    </IonButton>
                  )}

                  {/* Permite eliminar apenas percursos em rascunho. */}
                  {percurso.estado === 'rascunho' && (
                    <IonButton
                      size="small"
                      fill="clear"
                      color="danger"
                      disabled={aEliminar}
                      onClick={() =>
                        setIdParaEliminar(percurso.id_percurso)
                      }
                    >
                      Eliminar percurso
                    </IonButton>
                  )}

                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        )}

        {/* Resultado da eliminação do percurso. */}
        {mensagemEliminacao && (
          <p>{mensagemEliminacao}</p>
        )}

        {/* Volta à lista pública de percursos. */}
        <IonButton
          expand="block"
          fill="outline"
          routerLink="/tab2"
          className="ion-margin-top"
        >
          Voltar aos percursos
        </IonButton>

      </IonContent>

      {/* CONFIRMAÇÃO ANTES DE ELIMINAR UM PERCURSO */}

      <IonAlert
        isOpen={idParaEliminar !== null}
        header="Eliminar percurso?"
        message={
          'O percurso, as etapas e as associações aos santuários ' +
          'serão eliminados definitivamente. ' +
          'Esta ação não pode ser anulada.'
        }
        onDidDismiss={() => setIdParaEliminar(null)}
        buttons={[
          {
            text: 'Cancelar',
            role: 'cancel'
          },
          {
            text: 'Eliminar',
            role: 'destructive',
            handler: () => {
              if (idParaEliminar !== null) {
                void confirmarEliminacao(idParaEliminar);
              }
            }
          }
        ]}
      />

    </IonPage>
  );
};

export default MeusPercursos;
