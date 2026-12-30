
/**
 * PÁGINA — DETALHES DO PERCURSO
 * Apresenta as informações, os santuários e as etapas de um percurso.
 * Permite consultar os dados sem os alterar.
 */

import { useState } from 'react';
import { useParams } from 'react-router-dom';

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

const DetalhesPercurso: React.FC = () => {
  // Identificador do percurso recebido através do endereço.
  const { id } = useParams<{ id: string }>();
  const idPercurso = Number(id);

  // Dados apresentados na página.
  const [percurso, setPercurso] = useState<Percurso | null>(null);
  const [meuId, setMeuId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [mensagem, setMensagem] = useState('');

  // Obtém as informações do percurso selecionado.
  const carregarPercurso = async () => {
    setLoading(true);
    setMensagem('');
    setPercurso(null);

    try {
      // Confirma que o identificador é válido.
      if (!Number.isInteger(idPercurso) || idPercurso <= 0) {
        setMensagem('Identificador do percurso inválido.');
        return;
      }

      // Identifica o utilizador autenticado.
      const { data: { user }, error: erroAuth } =
        await supabase.auth.getUser();

      if (erroAuth || !user) {
        setMensagem('Inicia sessão para consultar o percurso.');
        return;
      }

      setMeuId(user.id);

      // Consulta os percursos através do serviço.
      const { data, error } = await obterPercursos();

      if (error) {
        setMensagem('Erro ao carregar percurso: ' + error.message);
        return;
      }

      // Procura o percurso correspondente ao identificador.
      const encontrado = (data ?? []).find(
        (item) => item.id_percurso === idPercurso
      );

      if (!encontrado) {
        setMensagem('Percurso não encontrado ou sem acesso.');
        return;
      }

      setPercurso(encontrado as unknown as Percurso);

    } catch {
      setMensagem('Não foi possível carregar o percurso.');
    } finally {
      setLoading(false);
    }
  };

  // Atualiza os dados sempre que a página é apresentada.
  useIonViewWillEnter(() => {
    void carregarPercurso();
  });

  // Verifica se o utilizador pode editar o percurso.
  const podeEditar =
    percurso !== null &&
    percurso.id_criador === meuId &&
    percurso.estado === 'rascunho';

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Detalhes do percurso</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">

        {loading ? (
          <IonSpinner name="crescent" />
        ) : !percurso ? (
          <p>{mensagem}</p>
        ) : (
          <>
            {/* INFORMAÇÕES GERAIS */}

            <h2>{percurso.nome}</h2>

            {percurso.descricao && (
              <p>{percurso.descricao}</p>
            )}

            <p>
              <strong>Ponto de partida: </strong>
              {percurso.ponto_partida || 'Por definir'}
            </p>

            <p>
              <strong>Estado: </strong>
              {percurso.estado}
            </p>
            
              {/* Apresenta o motivo da rejeição ao criador. */}
              {percurso.estado === 'rejeitado' && percurso.motivo_rejeicao && (
            <p>
                <strong>Motivo da rejeição: </strong>
                {percurso.motivo_rejeicao}
            </p>
              )}

            {/* SANTUÁRIOS ASSOCIADOS */}

            <h3>Santuários</h3>

            {percurso.percurso_santuario.length === 0 ? (
              <p>Este percurso ainda não tem santuários associados.</p>
            ) : (
              <IonList>
                {percurso.percurso_santuario.map((associacao) => (
                  <IonItem key={associacao.id_santuario}>
                    <IonLabel>
                      {associacao.santuario?.nome || 'Santuário'}
                    </IonLabel>
                  </IonItem>
                ))}
              </IonList>
            )}

            {/* ETAPAS DO PERCURSO */}

            <h3 className="ion-margin-top">Etapas</h3>

            {percurso.etapa.length === 0 ? (
              <p>Este percurso ainda não tem etapas.</p>
            ) : (
              <IonList>
                {[...percurso.etapa]
                  .sort(
                    (a, b) => a.numero_etapa - b.numero_etapa
                  )
                  .map((etapa) => (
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
                          <p>
                            Distância: {etapa.distancia} km
                          </p>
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
                      </IonLabel>
                    </IonItem>
                  ))}
              </IonList>
            )}

            {/* ACESSO À EDIÇÃO, QUANDO PERMITIDO */}

            {podeEditar && (
              <IonButton
                expand="block"
                routerLink={`/tab2/editar/${percurso.id_percurso}`}
                className="ion-margin-top"
              >
                Editar percurso
              </IonButton>
            )}
          </>
        )}

        {/* BOTÕES DE NAVEGAÇÃO */}

        <IonButton
          expand="block"
          fill="outline"
          routerLink="/tab2/meus"
          className="ion-margin-top"
        >
          Os meus percursos
        </IonButton>

        <IonButton
          expand="block"
          fill="clear"
          routerLink="/tab2"
        >
          Voltar à lista de percursos
        </IonButton>

      </IonContent>
    </IonPage>
  );
};

export default DetalhesPercurso;
