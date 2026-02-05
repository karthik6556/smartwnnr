import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { API_BASE_URL } from '../config';

@Injectable({ providedIn: 'root' })
export class SocketService {
  private socket: Socket | null = null;

  connect() {
    if (!this.socket) {
      this.socket = io(API_BASE_URL, {
        transports: ['websocket']
      });
    }
    return this.socket;
  }

  on<T>(event: string, handler: (payload: T) => void) {
    this.connect().on(event, handler);
  }

  disconnect() {
    this.socket?.disconnect();
    this.socket = null;
  }
}
