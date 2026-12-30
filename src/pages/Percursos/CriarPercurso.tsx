
/**
 * PÁGINA — CRIAR PERCURSO
 * Permite ao peregrino criar um percurso em rascunho.
 * Utiliza os serviços para consultar santuários e guardar o percurso.
 */

import { useState } from 'react';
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
  useIonViewWillEnter
} from '@ionic/react';

import { obterSantuarios } from '../../services/santuarioService';
import { criarPercursoBD } from '../../services/percursoService';
import type { Santuario } from '../../types/santuario';

const CriarPercurso: React.FC = () => {

  // Dados introduzidos no formulário.
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [pontoPartida, setPontoPartida] = useState('');
  const [idsSantuarios, setIdsSantuarios] = useState<number[]>([]);

  // Dados e estados da página.
  const [santuarios, setSantuarios] = useState<Santuario[]>([]);
  const [aCriar, setACriar] = useState(false);
  const [mensagem, setMensagem] = useState('');

  // Obtém os santuários que podem ser selecionados.
  const carregarSantuarios = async () => {
    const { data, error } = await obterSantuarios();

    if (error) {
      setMensagem('Erro ao carregar santuários: ' + error.message);
    } else {
      setSantuarios(data ?? []);
    }
  };

  // Carrega os santuários quando a página é apresentada.
  useIonViewWillEnter(() => {
    void carregarSantuarios();
  });

  // Valida o formulário e cria o percurso através do serviço.
  const criarPercurso = async () => {

    if (!nome.trim() || !pontoPartida.trim()) {
      setMensagem('Preenche o nome e o ponto de partida.');
      return;
    }

    if (idsSantuarios.length === 0) {
      setMensagem('Seleciona pelo menos um santuário.');
      return;
    }

    setACriar(true);
    setMensagem('');

    try {
      // Envia os dados para o serviço que comunica com o Supabase.
      const resultado = await criarPercursoBD(
        nome,
        descricao,
        pontoPartida,
        idsSantuarios
      );

      if (resultado.erro) {
        setMensagem(resultado.erro);
        return;
      }

      // Limpa o formulário depois de guardar.
      setNome('');
      setDescricao('');
      setPontoPartida('');
      setIdsSantuarios([]);

      setMensagem('Percurso criado com sucesso como rascunho!');

    } catch {
      setMensagem('Não foi possível criar o percurso.');
    } finally {
      setACriar(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Criar percurso</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">

        <h2>Novo percurso</h2>

        <p>
          Preenche as informações do percurso.
          O percurso será guardado como rascunho.
        </p>

        {/* Nome do percurso */}
        <IonItem>
          <IonInput
            label="Nome do percurso"
            labelPlacement="stacked"
            placeholder="Introduz o nome"
            value={nome}
            onIonInput={(e) =>
              setNome(e.detail.value ?? '')
            }
          />
        </IonItem>

        {/* Ponto de partida */}
        <IonItem>
          <IonInput
            label="Ponto de partida"
            labelPlacement="stacked"
            placeholder="Introduz o local de partida"
            value={pontoPartida}
            onIonInput={(e) =>
              setPontoPartida(e.detail.value ?? '')
            }
          />
        </IonItem>

        {/* Descrição do percurso */}
        <IonItem>
          <IonTextarea
            label="Descrição"
            labelPlacement="stacked"
            placeholder="Descreve o percurso"
            autoGrow
            value={descricao}
            onIonInput={(e) =>
              setDescricao(e.detail.value ?? '')
            }
          />
        </IonItem>

        {/* Seleção de um ou vários santuários */}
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

        {/* Botão para guardar o percurso */}
        <IonButton
          expand="block"
          className="ion-margin-top"
          disabled={aCriar}
          onClick={criarPercurso}
        >
          {aCriar ? 'A guardar...' : 'Criar percurso'}
        </IonButton>

        {/* Volta à lista de percursos */}
        <IonButton
          expand="block"
          fill="outline"
          routerLink="/tab2"
        >
          Voltar aos percursos
        </IonButton>

        {/* Mensagens de erro ou sucesso */}
        {mensagem && <p>{mensagem}</p>}

      </IonContent>
    </IonPage>
  );
};

export default CriarPercurso;
