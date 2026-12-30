
import { useEffect, useRef } from 'react';
import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar
} from '@ionic/react';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { supabase } from '../lib/supabase';

const Tab1: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    const map = L.map(mapRef.current).setView([39.6, -8.0], 7);

    L.tileLayer(
      'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }
    ).addTo(map);

    const marcadores = L.layerGroup().addTo(map);

    const carregarSantuarios = async () => {
      const { data, error } = await supabase
        .from('santuario')
        .select('nome, latitude, longitude');

      if (error) {
        console.error('Erro ao carregar santuários:', error.message);
        return;
      }

      marcadores.clearLayers();

      data?.forEach((santuario) => {
        if (
          santuario.latitude == null ||
          santuario.longitude == null
        ) return;

        L.circleMarker(
          [santuario.latitude, santuario.longitude],
          {
            radius: 9,
            color: '#155e75',
            fillColor: '#14b8a6',
            fillOpacity: 1
          }
        )
          .addTo(marcadores)
          .bindPopup(santuario.nome);
      });

      console.log('Santuários carregados:', data);
    };

    carregarSantuarios();

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        if (session) {
          carregarSantuarios();
        } else {
          marcadores.clearLayers();
        }
      });

    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 300);

    return () => {
      clearTimeout(timer);
      subscription.unsubscribe();
      map.remove();
    };
  }, []);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Mapa de Santuários</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent scrollY={false}>
        <div
          ref={mapRef}
          style={{ width: '100%', height: '100%' }}
        />
      </IonContent>
    </IonPage>
  );
};

export default Tab1;
