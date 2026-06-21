import { OnModuleInit } from '@nestjs/common';
import { WebSocketGateway, WebSocketServer, SubscribeMessage, MessageBody, ConnectedSocket } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';
import { loadEnv } from '@enterprise/config';

@WebSocketGateway({ cors: true, namespace: '/realtime' })
export class NotificationsGateway implements OnModuleInit {
  @WebSocketServer() server!: Server;

  async onModuleInit() {
    const env = loadEnv();
    if (env.REDIS_URL) {
      const pubClient = createClient({ url: env.REDIS_URL });
      const subClient = pubClient.duplicate();
      await Promise.all([pubClient.connect(), subClient.connect()]);
      this.server.adapter(createAdapter(pubClient, subClient));
    }
  }

  @SubscribeMessage('rooms.join')
  joinRooms(@ConnectedSocket() socket: Socket, @MessageBody() body: { rooms?: string[] }) {
    for (const room of body.rooms ?? []) socket.join(room);
    return { joined: body.rooms ?? [] };
  }

  emitToRoom(room: string, event: string, payload: unknown) {
    this.server.to(room).emit(event, payload);
  }
}
