
/**
 * NAVEGAÇÃO — PERFIS
 * Encaminha os utilizadores conforme o perfil.
 * Depois do login, abre a aplicação ou a Administração.
 */

import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';

import {
  IonPage,
  IonContent,
  IonSpinner
} from '@ionic/react';

import { supabase } from '../lib/supabase';
import Tab3 from '../pages/Tab3';

// Consulta o perfil e determina a página inicial.
const obterDestino = async (idUtilizador: string) => {
  const { data, error } = await supabase
    .from('utilizador')
    .select('perfil, estado_conta')
    .eq('id_utilizador', idUtilizador)
    .maybeSingle();

  if (error) {
    console.error('Erro ao consultar perfil:', error.message);
    return '/tab1';
  }

  // Os administradores ativos entram no painel.
  if (
    data?.perfil === 'administrador' &&
    data.estado_conta === 'ativo'
  ) {
    return '/admin';
  }

  // Os peregrinos entram na aplicação normal.
  return '/tab1';
};

// Determina o destino ao abrir a aplicação.
export const PaginaInicialPorPerfil: React.FC = () => {
  const [destino, setDestino] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;

    const verificarSessao = async () => {
      const { data: { user } } = await supabase.auth.getUser();

      const pagina = user
        ? await obterDestino(user.id)
        : '/login';

      if (ativo) {
        setDestino(pagina);
      }
    };

    void verificarSessao();

    return () => {
      ativo = false;
    };
  }, []);

  if (destino) {
    return <Navigate to={destino} replace />;
  }

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <IonSpinner name="crescent" />
      </IonContent>
    </IonPage>
  );
};

// Mostra o login e encaminha quando a sessão fica ativa.
export const LoginComRedirecionamento: React.FC = () => {
  const navigate = useNavigate();

  // undefined: a verificar; null: sem sessão; string: autenticado.
  const [idUtilizador, setIdUtilizador] =
    useState<string | null | undefined>(undefined);

  // Acompanha a autenticação enquanto estamos no login.
  useEffect(() => {
    let ativo = true;

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_evento, sessao) => {
        if (ativo) {
          setIdUtilizador(sessao?.user.id ?? null);
        }
      });

    return () => {
      ativo = false;
      subscription.unsubscribe();
    };
  }, []);

  // Quando existe uma sessão, consulta o perfil e redireciona.
  useEffect(() => {
    if (!idUtilizador) return;

    let ativo = true;

    const redirecionar = async () => {
      const destino = await obterDestino(idUtilizador);

      if (ativo) {
        navigate(destino, { replace: true });
      }
    };

    void redirecionar();

    return () => {
      ativo = false;
    };
  }, [idUtilizador, navigate]);

  // Mostra o carregamento enquanto verifica a sessão.
  if (idUtilizador !== null) {
    return (
      <IonPage>
        <IonContent className="ion-padding">
          <IonSpinner name="crescent" />
        </IonContent>
      </IonPage>
    );
  }

  // Sem sessão ativa, apresenta o login e registo existentes.
  return <Tab3 />;
};
