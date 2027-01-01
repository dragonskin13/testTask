export interface Credentials {
  apiUrl: string;
  idInstance: string;
  apiTokenInstance: string;
}

export interface Chat {
  chatId: string;
  phoneNumber: string;
  username?: string;
}

export type MessageDirection = 'outgoing' | 'incoming';
export type MessageStatus = 'queued' | 'sent' | 'failed';

export interface ChatMessage {
  id: string;
  direction: MessageDirection;
  text: string;
  timestamp: number;
  status: MessageStatus | null;
  remoteId: string;
  senderName?: string;
  statusError?: string;
}

export interface IncomingMessagePayload {
  remoteId: string;
  text: string;
  timestamp: number;
  senderName: string;
}

export interface ChatState {
  credentials: Credentials | null;
  chat: Chat | null;
  messages: ChatMessage[];
  isConnecting: boolean;
  isSending: boolean;
  error: string | null;
  pollingError: string | null;
}
