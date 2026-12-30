
import { useEffect, useState } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonItem,
  IonInput,
  IonButton,
  IonText
} from '@ionic/react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

const Tab3: React.FC = () => {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [session, setSession] = useState<Session | null>(null);
  const [criarConta, setCriarConta] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, newSession) => {
        setSession(newSession);
      });

    return () => subscription.unsubscribe();
  }, []);

  const iniciarSessao = async () => {
    setLoading(true);
    setMensagem('');

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (error) {
        setMensagem('Erro: ' + error.message);
      } else {
        setMensagem('Sessão iniciada com sucesso!');
        setPassword('');
      }
    } catch {
      setMensagem('Não foi possível estabelecer ligação.');
    } finally {
      setLoading(false);
    }
  };

  const registar = async () => {
    if (!nome.trim() || !email.trim() || password.length < 6) {
      setMensagem('Preenche os campos e usa uma palavra-passe com pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);
    setMensagem('');

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            nome: nome.trim()
          }
        }
      });

      if (error) {
        setMensagem('Erro: ' + error.message);
      } else {
        setPassword('');

        if (data.session) {
          setMensagem('Conta criada com sucesso!');
        } else {
          setCriarConta(false);
          setMensagem(
            'Pedido de registo recebido! Verifica o teu email para confirmar a conta, caso seja necessário.'
          );
        }
      }
    } catch {
      setMensagem('Não foi possível estabelecer ligação.');
    } finally {
      setLoading(false);
    }
  };

  const terminarSessao = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMensagem('Erro: ' + error.message);
    } else {
      setMensagem('');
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
        {session ? (
          <>
            <h2>Bem-vindo!</h2>
            <p>{session.user.email}</p>

            <IonButton expand="block" onClick={terminarSessao}>
              Terminar sessão
            </IonButton>
          </>
        ) : (
          <>
            <h2>
              {criarConta ? 'Criar conta' : 'Iniciar sessão'}
            </h2>

            {criarConta && (
              <IonItem>
                <IonInput
                  label="Nome completo"
                  labelPlacement="stacked"
                  value={nome}
                  onIonInput={(e) => setNome(e.detail.value ?? '')}
                />
              </IonItem>
            )}

            <IonItem>
              <IonInput
                label="Email"
                labelPlacement="stacked"
                type="email"
                value={email}
                onIonInput={(e) => setEmail(e.detail.value ?? '')}
              />
            </IonItem>

            <IonItem>
              <IonInput
                label="Palavra-passe"
                labelPlacement="stacked"
                type="password"
                value={password}
                onIonInput={(e) => setPassword(e.detail.value ?? '')}
              />
            </IonItem>

            <IonButton
              expand="block"
              className="ion-margin-top"
              onClick={criarConta ? registar : iniciarSessao}
              disabled={loading || !email || !password}
            >
              {loading
                ? 'A processar...'
                : criarConta
                  ? 'Criar conta'
                  : 'Entrar'}
            </IonButton>

            <IonButton
              expand="block"
              fill="clear"
              onClick={() => {
                setCriarConta(!criarConta);
                setMensagem('');
                setPassword('');
              }}
            >
              {criarConta
                ? 'Já tens conta? Iniciar sessão'
                : 'Ainda não tens conta? Criar conta'}
            </IonButton>
          </>
        )}

        {mensagem && (
          <IonText>
            <p>{mensagem}</p>
          </IonText>
        )}
      </IonContent>
    </IonPage>
  );
};

export default Tab3;
