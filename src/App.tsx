
/**
 * NAVEGAÇÃO PRINCIPAL DA APLICAÇÃO
 * Organiza os separadores, a autenticação e a administração.
 * A administração e o login utilizam rotas próprias.
 */

import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact
} from '@ionic/react';

import { IonReactRouter } from '@ionic/react-router';
import { ellipse, square, triangle } from 'ionicons/icons';
import { Route } from 'react-router-dom';

// Páginas iniciais.
import Tab1 from './pages/Tab1';
import Tab2 from './pages/Tab2';
import Tab3 from './pages/Tab3';

// Navegação conforme o perfil do utilizador.
import { PaginaInicialPorPerfil, LoginComRedirecionamento } from './components/NavegacaoPorPerfil';

// Páginas dos percursos.
import ListaPercursos from './pages/Percursos/ListaPercursos';
import CriarPercurso from './pages/Percursos/CriarPercurso';
import EditarPercurso from './pages/Percursos/EditarPercurso';
import DetalhesPercurso from './pages/Percursos/DetalhesPercurso';

// Páginas do perfil.
import Perfil from './pages/Perfil/Perfil';
import MeusPercursos from './pages/Perfil/MeusPercursos';

// Páginas da administração.
import PainelAdministracao from './pages/Administracao/PainelAdministracao';
import GerirPercursos from './pages/Administracao/GerirPercursos';

// Estilos principais do Ionic.
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

// Estilos auxiliares.
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';

// Modo escuro e tema da aplicação.
import '@ionic/react/css/palettes/dark.system.css';
import './theme/variables.css';

setupIonicReact();

/**
 * SEPARADORES DA APLICAÇÃO
 * Contém as páginas normais de navegação do utilizador.
 */
const Abas: React.FC = () => (
  <IonTabs>
    <IonRouterOutlet>

      {/* Página inicial — mapa de santuários. */}
      <Route path="tab1" element={<Tab1 />} />

      {/* Lista de percursos públicos. */}
      <Route path="tab2" element={<ListaPercursos />} />

      {/* Criação de percursos. */}
      <Route path="tab2/criar" element={<CriarPercurso />} />

      {/* Percursos criados pelo utilizador. */}
      <Route path="tab2/meus" element={<MeusPercursos />} />

      {/* Edição de percursos em rascunho. */}
      <Route
        path="tab2/editar/:id"
        element={<EditarPercurso />}
      />

      {/* Consulta dos detalhes de um percurso. */}
      <Route
        path="tab2/detalhes/:id"
        element={<DetalhesPercurso />}
      />

      {/* Página antiga dos percursos, mantida para testes. */}
      <Route path="tab2/testes" element={<Tab2 />} />

      {/* Perfil do utilizador. */}
      <Route path="tab3" element={<Perfil />} />

      {/* Página antiga, mantida para testes. */}
      <Route path="tab3/testes" element={<Tab3 />} />

    </IonRouterOutlet>

    {/* Barra de navegação inferior. */}
    <IonTabBar slot="bottom">

      <IonTabButton tab="tab1" href="/tab1">
        <IonIcon aria-hidden="true" icon={triangle} />
        <IonLabel>Tab 1</IonLabel>
      </IonTabButton>

      <IonTabButton tab="tab2" href="/tab2">
        <IonIcon aria-hidden="true" icon={ellipse} />
        <IonLabel>Tab 2</IonLabel>
      </IonTabButton>

      <IonTabButton tab="tab3" href="/tab3">
        <IonIcon aria-hidden="true" icon={square} />
        <IonLabel>Perfil</IonLabel>
      </IonTabButton>

    </IonTabBar>
  </IonTabs>
);

/**
 * APLICAÇÃO
 * Organiza a entrada, o login e as áreas de administração.
 */
const App: React.FC = () => (
  <IonApp>
    <IonReactRouter>
      <IonRouterOutlet>

        {/* Escolhe a página inicial conforme o perfil. */}
        <Route
          path="/"
          element={<PaginaInicialPorPerfil />}
        />

        {/* Login com redirecionamento automático conforme o perfil. */}
        <Route
          path="/login"
          element={<LoginComRedirecionamento />}
        />

        {/* Página principal da Administração. */}
        <Route
          path="/admin"
          element={<PainelAdministracao />}
        />

        {/* Gestão de percursos pelo administrador. */}
        <Route
          path="/admin/percursos"
          element={<GerirPercursos />}
        />

        {/* Restantes páginas da aplicação. */}
        <Route path="/*" element={<Abas />} />

      </IonRouterOutlet>
    </IonReactRouter>
  </IonApp>
);

export default App;
