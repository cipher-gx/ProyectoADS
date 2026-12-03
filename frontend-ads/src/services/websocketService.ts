import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const WS_URL = 'http://localhost:8080/ws';

export function crearClienteWebSocket(
  topico: string,
  onMensaje: (payload: any) => void
): Client {
  const client = new Client({
    webSocketFactory: () => new SockJS(WS_URL),
    reconnectDelay: 5000,
    onConnect: () => {
      client.subscribe(topico, (message) => {
        try {
          onMensaje(JSON.parse(message.body));
        } catch {
          onMensaje(message.body);
        }
      });
    },
  });

  client.activate();
  return client;
}