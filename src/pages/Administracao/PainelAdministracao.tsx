
/**
 * PÁGINA — PAINEL DE ADMINISTRAÇÃO
 * Apresenta as funcionalidades disponíveis ao administrador.
 * Confirma o perfil do utilizador antes de mostrar o painel.
 */

import { useState } from 'react';

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonSpinner,
  useIonViewWillEnter
} from '@ionic/react';

import { supabase } from '../../lib/supabase';

const PainelAdministracao: React.FC = () => {

  // Estados da página e da verificação de permissões.
  const [loading, setLoading] = useState(true);
  const [eAdministrador, setEAdministrador] = useState(false);
  const [mensagem, setMensagem] = useState('');

  // Confirma se o utilizador tem acesso à Administração.
  const verificarAdministrador = async () => {
    setLoading(true);
    setEAdministrador(false);
    setMensagem('');

    try {
      // Obtém o utilizador autenticado.
      const { data: { user }, error: erroAuth } =
        await supabase.auth.getUser();

      if (erroAuth || !user) {
        setMensagem('Tens de iniciar sessão.');
        return;
      }

      // Consulta o perfil na base de dados.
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

      // Apenas administradores ativos podem aceder ao painel.
      if (
        perfil?.perfil !== 'administrador' ||
        perfil.estado_conta !== 'ativo'
      ) {
        setMensagem(
          'Esta página é exclusiva dos administradores.'
        );
        return;
      }

      setEAdministrador(true);

    } catch {
      setMensagem('Não foi possível verificar as permissões.');
    } finally {
      setLoading(false);
    }
  };

  // Verifica o acesso sempre que a página é apresentada.
  useIonViewWillEnter(() => {
    void verificarAdministrador();
  });

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Administração</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">

        {loading ? (
          <IonSpinner name="crescent" />
        ) : !eAdministrador ? (
          <>
            <p>{mensagem}</p>

            <IonButton routerLink="/tab1" fill="outline">
              Voltar à aplicação
            </IonButton>
          </>
        ) : (
          <>
            <h2>Painel de Administração</h2>

            <p>
              Escolhe a área da aplicação que pretendes gerir.
            </p>

            {/* GESTÃO DOS PERCURSOS */}

            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Gerir percursos</IonCardTitle>
              </IonCardHeader>

              <IonCardContent>
                <p>
                  Consultar os percursos submetidos,
                  aprovar ou rejeitar propostas.
                </p>

                <IonButton
                  expand="block"
                  routerLink="/admin/percursos"
                  className="ion-margin-top"
                >
                  Gerir percursos
                </IonButton>
              </IonCardContent>
            </IonCard>

            {/* FUTURAS FUNCIONALIDADES */}

            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Gerir santuários</IonCardTitle>
              </IonCardHeader>

              <IonCardContent>
                Funcionalidade a desenvolver.
              </IonCardContent>
            </IonCard>

            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Gerir utilizadores</IonCardTitle>
              </IonCardHeader>

              <IonCardContent>
                Funcionalidade a desenvolver.
              </IonCardContent>
            </IonCard>

            <IonCard>
              <IonCardHeader>
                <IonCardTitle>Gerir entidades parceiras</IonCardTitle>
              </IonCardHeader>

              <IonCardContent>
                Funcionalidade a desenvolver.
              </IonCardContent>
            </IonCard>

            {/* ACESSO À APLICAÇÃO NORMAL */}

            <IonButton
              expand="block"
              fill="outline"
              routerLink="/tab1"
              className="ion-margin-top"
            >
              Ir para a aplicação
            </IonButton>
          </>
        )}

      </IonContent>
    </IonPage>
  );
};

export default PainelAdministracao;
