import { useEffect, useRef, useState, type FormEvent } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Navigation, Plus, Trash2, Star, Search, CheckCircle2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { AppLayout } from '../components/AppLayout';
import { direccionesService } from '../services/restauranteService';
import type { DireccionResponse } from '../types/restaurante.types';

// Ajusta estas coordenadas a las mismas que usa tu backend para validar los 5 km
const RESTAURANTE_COORDS = { lat: 19.5045, lng: -99.1469 };
const RADIO_MAX_KM = 5;

function calcularDistanciaKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export default function DireccionesPage() {
  const [direcciones, setDirecciones] = useState<DireccionResponse[]>([]);
  const [direccionTexto, setDireccionTexto] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [latitud, setLatitud] = useState(RESTAURANTE_COORDS.lat);
  const [longitud, setLongitud] = useState(RESTAURANTE_COORDS.lng);
  const [esPrincipal, setEsPrincipal] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [buscandoMapa, setBuscandoMapa] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const distanciaEstimada = calcularDistanciaKm(
    RESTAURANTE_COORDS.lat,
    RESTAURANTE_COORDS.lng,
    latitud,
    longitud
  );
  const dentroDeCobertura = distanciaEstimada <= RADIO_MAX_KM;

  const cargar = async () => {
    try {
      const { data } = await direccionesService.listar();
      setDirecciones(data);
    } catch {
      toast.error('No se pudieron cargar tus direcciones.');
    }
  };

  // Geocodificación inversa: convierte (lat, lng) en texto de calle usando Nominatim (gratis)
  const obtenerTextoDesdeCoordenadas = async (lat: number, lng: number) => {
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=es`
      );
      const data = await resp.json();
      if (data?.display_name) {
        setDireccionTexto(data.display_name);
      }
    } catch {
      // Si Nominatim no responde, el usuario puede escribir su dirección manualmente
    }
  };

  const moverPin = (lat: number, lng: number, autocompletarTexto: boolean) => {
    setLatitud(Number(lat.toFixed(6)));
    setLongitud(Number(lng.toFixed(6)));
    markerRef.current?.setLatLng([lat, lng]);
    mapRef.current?.panTo([lat, lng]);
    if (autocompletarTexto) {
      obtenerTextoDesdeCoordenadas(lat, lng);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  // Inicialización del mapa Leaflet
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current).setView(
      [RESTAURANTE_COORDS.lat, RESTAURANTE_COORDS.lng],
      13
    );

    // Mapa estilo Carto Voyager (mucho más limpio que el OpenStreetMap clásico)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO',
      maxZoom: 19,
    }).addTo(map);

    // Círculo de cobertura de 5 km
    L.circle([RESTAURANTE_COORDS.lat, RESTAURANTE_COORDS.lng], {
      radius: RADIO_MAX_KM * 1000,
      color: '#ea580c',
      fillColor: '#fb923c',
      fillOpacity: 0.1,
      weight: 2,
      dashArray: '6 6',
    }).addTo(map);

    // Pin personalizado en HTML (evita bugs de imágenes rotas en Vite y se ve moderno)
    const pinCliente = L.divIcon({
      className: '',
      html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:#ea580c;border:3px solid #fff;transform:rotate(-45deg);box-shadow:0 4px 12px rgba(0,0,0,0.35);"></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 28],
    });

    const marker = L.marker([RESTAURANTE_COORDS.lat, RESTAURANTE_COORDS.lng], {
      draggable: true,
      icon: pinCliente,
    }).addTo(map);

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      moverPin(pos.lat, pos.lng, true);
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      moverPin(e.latlng.lat, e.latlng.lng, true);
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  // Geocodificación directa: busca una dirección escrita y mueve el mapa
  const handleBuscarEnMapa = async () => {
    if (!busqueda.trim()) return;
    setBuscandoMapa(true);
    try {
      const resp = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          busqueda
        )}&limit=1&accept-language=es`
      );
      const resultados = await resp.json();
      if (resultados.length === 0) {
        toast.warning('No se encontró esa dirección. Intenta incluir colonia o ciudad.');
        return;
      }
      const { lat, lon, display_name } = resultados[0];
      const latNum = Number(lat);
      const lngNum = Number(lon);
      moverPin(latNum, lngNum, false);
      mapRef.current?.setView([latNum, lngNum], 15);
      setDireccionTexto(display_name);
      toast.success('Ubicación encontrada en el mapa.');
    } catch {
      toast.error('Error al buscar en el mapa.');
    } finally {
      setBuscandoMapa(false);
    }
  };

  const detectarUbicacion = () => {
    if (!navigator.geolocation) {
      toast.error('Tu navegador no soporta geolocalización.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        moverPin(pos.coords.latitude, pos.coords.longitude, true);
        mapRef.current?.setView([pos.coords.latitude, pos.coords.longitude], 15);
        toast.success('Pin movido a tu ubicación actual.');
      },
      () => toast.error('No se obtuvo permiso de ubicación.')
    );
  };

  const handleAgregar = async (e: FormEvent) => {
    e.preventDefault();
    if (!direccionTexto.trim()) {
      toast.warning('Escribe o selecciona una dirección en el mapa.');
      return;
    }
    setGuardando(true);
    try {
      await direccionesService.agregar({
        direccionTexto,
        latitud,
        longitud,
        esPrincipal,
      });
      toast.success('Dirección guardada correctamente.');
      setDireccionTexto('');
      setBusqueda('');
      setEsPrincipal(false);
      cargar();
    } catch (err: any) {
      toast.error(err.response?.data?.mensaje || 'No se pudo guardar (verifica el radio de cobertura).');
    } finally {
      setGuardando(false);
    }
  };

  const handleEliminar = async (id: string) => {
    try {
      await direccionesService.eliminar(id);
      toast.success('Dirección eliminada.');
      cargar();
    } catch {
      toast.error('Error al eliminar la dirección.');
    }
  };

  return (
    <AppLayout
      titulo="Mis Direcciones"
      subtitulo="Selecciona tu ubicación en el mapa o búscala por calle (cobertura de 5 km)"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Selector con Mapa Interactivo */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-stone-200/80 shadow-sm p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-stone-900">Ubicar en el Mapa</h2>
            <button
              type="button"
              onClick={detectarUbicacion}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5 text-orange-600" /> Usar mi ubicación
            </button>
          </div>

          {/* Buscador de direcciones */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar calle, colonia o referencia (ej. Lindavista, CDMX)..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleBuscarEnMapa())}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:bg-white focus:outline-none focus:border-orange-600"
              />
            </div>
            <button
              type="button"
              disabled={buscandoMapa}
              onClick={handleBuscarEnMapa}
              className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {buscandoMapa ? 'Buscando...' : 'Buscar'}
            </button>
          </div>

          {/* Contenedor del Mapa */}
          <div className="relative rounded-2xl overflow-hidden border border-stone-200 z-0">
            <div ref={mapContainerRef} className="w-full h-80" />
          </div>

          {/* Indicador de distancia y cobertura */}
          <div
            className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold border ${
              dentroDeCobertura
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            <span className="inline-flex items-center gap-1.5">
              {dentroDeCobertura ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-red-600" />
              )}
              {dentroDeCobertura
                ? 'Dentro de zona de reparto'
                : 'Fuera del radio máximo de 5 km'}
            </span>
            <span>{distanciaEstimada.toFixed(2)} km</span>
          </div>

          {/* Formulario limpio (sin inputs feos de lat/lng) */}
          <form onSubmit={handleAgregar} className="space-y-4 pt-1">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Dirección detectada (puedes editar referencias o número interior)
              </label>
              <input
                type="text"
                placeholder="Da clic en el mapa o escribe tu dirección..."
                value={direccionTexto}
                onChange={(e) => setDireccionTexto(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-sm focus:bg-white focus:outline-none focus:border-orange-600"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-sm text-stone-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={esPrincipal}
                  onChange={(e) => setEsPrincipal(e.target.checked)}
                  className="w-4 h-4 accent-orange-600 rounded"
                />
                Establecer como dirección principal
              </label>

              <button
                type="submit"
                disabled={guardando}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-semibold text-sm flex items-center gap-2 shadow-md shadow-orange-600/20 cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-4 h-4" />
                {guardando ? 'Guardando...' : 'Guardar Dirección'}
              </button>
            </div>
          </form>
        </section>

        {/* Lista de direcciones guardadas */}
        <section className="lg:col-span-5 space-y-4">
          <h2 className="font-serif text-xl font-bold text-stone-900">
            Direcciones Guardadas ({direcciones.length})
          </h2>

          {direcciones.length === 0 ? (
            <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-sm text-stone-500">
              Aún no tienes direcciones guardadas. Da clic en el mapa para registrar la primera.
            </div>
          ) : (
            direcciones.map((dir) => (
              <article
                key={dir.id}
                className="bg-white rounded-2xl border border-stone-200/80 shadow-sm p-5 flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="w-9 h-9 rounded-xl bg-orange-50 text-orange-700 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  {dir.esPrincipal && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" /> Principal
                    </span>
                  )}
                </div>

                <div>
                  <p className="font-semibold text-stone-900 text-sm leading-snug">
                    {dir.direccionTexto}
                  </p>
                  <p className="text-xs text-stone-500 mt-1.5">
                    Distancia registrada: <strong>{dir.distanciaKm} km</strong>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleEliminar(dir.id)}
                  className="w-full py-2 rounded-xl bg-red-50 hover:bg-red-600 text-red-700 hover:text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Eliminar
                </button>
              </article>
            ))
          )}
        </section>
      </div>
    </AppLayout>
  );
}