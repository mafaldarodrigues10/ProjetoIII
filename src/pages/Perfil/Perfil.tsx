
/**
 * PÁGINA — PERFIL
 * Apresenta as informações do utilizador autenticado.
 * Permite aceder à Administração e terminar sessão.
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonSpinner,
  useIonViewWillEnter
} from '@ionic/react';

import { supabase } from '../../lib/supabase';

const Perfil: React.FC = () => {

  // Permite navegar entre as páginas.
  const navigate = useNavigate();

  // Informações do utilizador.
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [perfil, setPerfil] = useState('');
  const [eAdministrador, setEAdministrador] = useState(false);

  // Estados da página.
  const [loading, setLoading] = useState(true);
  const [mensagem, setMensagem] = useState('');
  const [aTerminarSessao, setATerminarSessao] = useState(false);

  // Consulta as informações do perfil autenticado.
  const carregarPerfil = async () => {
    setLoading(true);
    setMensagem('');
    setEAdministrador(false);
    setNome('');
    setEmail('');
    setPerfil('');

    try {
      // Obtém o utilizador autenticado.
      const { data: { user }, error: erroAuth } =
        await supabase.auth.getUser();

      if (erroAuth || !user) {
        setMensagem('Tens de iniciar sessão para consultar o perfil.');
        return;
      }

      // Consulta o perfil guardado na base de dados.
      const { data, error } = await supabase
        .from('utilizador')
        .select('nome, perfil, estado_conta')
        .eq('id_utilizador', user.id)
        .maybeSingle();

      if (error || !data) {
        setMensagem(
          'Não foi possível carregar o perfil: ' +
          (error?.message ?? 'Perfil não encontrado.')
        );
        return;
      }

      // Atualiza as informações apresentadas.
      setNome(data.nome ?? '');
      setEmail(user.email ?? '');
      setPerfil(data.perfil);

      // Só apresenta a Administração aos administradores ativos.
      setEAdministrador(
        data.perfil === 'administrador' &&
        data.estado_conta === 'ativo'
      );

    } catch {
      setMensagem('Ocorreu um erro ao carregar o perfil.');
    } finally {
      setLoading(false);
    }
  };

  // Atualiza os dados sempre que a página é apresentada.
  useIonViewWillEnter(() => {
    void carregarPerfil();
  });

  // Termina a sessão e regressa à entrada da aplicação.
  const terminarSessao = async () => {
    if (aTerminarSessao) return;

    setATerminarSessao(true);
    setMensagem('');

    try {
      // Termina a sessão no Supabase.
      const { error } = await supabase.auth.signOut();

      if (error) {
        setMensagem('Erro ao terminar sessão: ' + error.message);
        return;
      }

      // Limpa os dados apresentados no perfil.
      setNome('');
      setEmail('');
      setPerfil('');
      setEAdministrador(false);

      // Regressa à entrada da aplicação.
      navigate('/', { replace: true });

    } catch {
      setMensagem('Não foi possível terminar sessão.');
    } finally {
      setATerminarSessao(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Perfil</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">

        <h2>O meu perfil</h2>

        {loading ? (
          <IonSpinner name="crescent" />
        ) : mensagem ? (
          <p>{mensagem}</p>
        ) : (
          <>
            {/* DADOS DO UTILIZADOR */}

            <p>
              <strong>Nome: </strong>
              {nome}
            </p>

            <p>
              <strong>Email: </strong>
              {email}
            </p>

            <p>
              <strong>Perfil: </strong>
              {perfil}
            </p>

            {/* ACESSO AOS PERCURSOS DO UTILIZADOR */}

            <IonButton
              expand="block"
              fill="outline"
              routerLink="/tab2/meus"
            >
              Os meus percursos
            </IonButton>

            {/* ÁREA EXCLUSIVA DOS ADMINISTRADORES */}

            {eAdministrador && (
              <>
                <h3 className="ion-margin-top">
                  Administração
                </h3>

                <p>
                  Acede à gestão dos conteúdos da aplicação.
                </p>

                <IonButton
                  expand="block"
                  routerLink="/admin"
                >
                  Abrir painel de Administração
                </IonButton>
              </>
            )}

            {/* TERMINAR SESSÃO */}

            <IonButton
              expand="block"
              color="danger"
              fill="outline"
              className="ion-margin-top"
              disabled={aTerminarSessao}
              onClick={terminarSessao}
            >
              {aTerminarSessao
                ? 'A terminar sessão...'
                : 'Terminar sessão'}
            </IonButton>

          </>
        )}

      </IonContent>
    </IonPage>
  );
};

export default Perfil;
