
/**
 * PÁGINA — LISTA DE PERCURSOS
 * Apresenta os percursos aprovados e disponíveis para os peregrinos.
 * Os dados são obtidos através do percursoService.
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
  useIonViewWillEnter
} from '@ionic/react';

import { supabase } from '../../lib/supabase';
import { obterPercursos } from '../../services/percursoService';
import type { Percurso } from '../../types/percurso';

const ListaPercursos: React.FC = () => {

  // Dados apresentados na página.
  const [percursos, setPercursos] = useState<Percurso[]>([]);
  const [loading, setLoading] = useState(true);
  const [mensagem, setMensagem] = useState('');

  // Consulta os percursos aprovados através do serviço.
  const carregarPercursos = async () => {
    setLoading(true);
    setMensagem('');

    try {
      // Confirma que existe um utilizador autenticado.
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        setPercursos([]);
        setMensagem('Inicia sessão para consultar os percursos.');
        return;
      }

      // Obtém os percursos disponíveis na base de dados.
      const { data, error } = await obterPercursos();

      if (error) {
        setMensagem('Erro ao carregar percursos: ' + error.message);
        return;
      }

      // Na lista pública aparecem apenas percursos aprovados.
      const aprovados = (data ?? []).filter(
        (percurso) => percurso.estado === 'aprovado'
      );

      setPercursos(aprovados as unknown as Percurso[]);

    } catch {
      setMensagem('Não foi possível carregar os percursos.');
    } finally {
      setLoading(false);
    }
  };

  // Atualiza os dados sempre que a página é apresentada.
  useIonViewWillEnter(() => {
    void carregarPercursos();
  });

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Percursos</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">

        <h2>Explorar percursos</h2>
        <p>Consulta os caminhos disponíveis para peregrinação.</p>

        {/* Abre o formulário de criação de percursos. */}
        <IonButton
        expand="block"
        routerLink="/tab2/criar"
        className="ion-margin-bottom"
        >
        Criar novo percurso
        </IonButton>

        {/* Abre a lista dos percursos criados pelo utilizador. */}
        <IonButton
        expand="block"
        fill="outline"
        routerLink="/tab2/meus"
        className="ion-margin-bottom"
        >
        Os meus percursos
        </IonButton>


        {loading ? (
          <IonSpinner name="crescent" />
        ) : mensagem ? (
          <p>{mensagem}</p>
        ) : percursos.length === 0 ? (
          <p>Ainda não existem percursos aprovados.</p>
        ) : (
          <IonList>
            {percursos.map((percurso) => (
              <IonItem key={percurso.id_percurso}>
                <IonLabel className="ion-text-wrap">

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

                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        )}

      </IonContent>
    </IonPage>
  );
};

export default ListaPercursos;
