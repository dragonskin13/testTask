import type { Credentials } from '../types.ts';

const DEFAULT_TIMEOUT = 5;

interface ApiData {
  status?: boolean;
  reason?: string;
  error?: string;
  message?: string;
  data?: { reason?: string };
}

export interface CheckAccountResponse extends ApiData {
  exist?: boolean;
  chatId?: string;
  phoneNumber?: number;
  username?: string;
}

export interface SendMessageResponse extends ApiData {
  idMessage?: string;
}

export interface IncomingNotification {
  typeWebhook?: string;
  timestamp?: number;
  idMessage?: string;
  senderData?: {
    chatId?: string;
    sender?: string;
    senderName?: string;
    chatName?: string;
  };
  messageData?: {
    typeMessage?: string;
    textMessageData?: { textMessage?: string };
  };
}

export interface ReceiveNotificationResponse {
  receiptId?: number;
  body?: IncomingNotification;
}

export interface DeleteNotificationResponse {
  result?: boolean;
  reason?: string;
}

interface RequestOptions {
  body?: Record<string, unknown>;
  query?: Record<string, string>;
  signal?: AbortSignal;
  httpMethod?: string;
  suffix?: string;
}

function buildEndpoint(
  credentials: Credentials | null | undefined,
  method: string,
): string {
  const apiUrl = String(credentials?.apiUrl ?? '').trim().replace(/\/+$/, '');
  const idInstance = String(credentials?.idInstance ?? '').trim();
  const apiTokenInstance = String(credentials?.apiTokenInstance ?? '').trim();

  if (!apiUrl || !idInstance || !apiTokenInstance) {
    throw new Error('Заполните apiUrl, idInstance и apiTokenInstance.');
  }

  return `${apiUrl}/waInstance${encodeURIComponent(idInstance)}/${method}/${encodeURIComponent(apiTokenInstance)}`;
}

function getErrorReason(data: ApiData | null, status: number): string {
  const reason = data?.reason || data?.data?.reason || data?.error || data?.message;
  return reason || `GREEN-API вернул ошибку HTTP ${status}.`;
}

async function request<T>(
  credentials: Credentials | null | undefined,
  method: string,
  options: RequestOptions = {},
): Promise<T> {
  const {
    body,
    query,
    signal,
    httpMethod = body ? 'POST' : 'GET',
    suffix = '',
  } = options;

  const search = query ? `?${new URLSearchParams(query).toString()}` : '';
  const url = `${buildEndpoint(credentials, method)}${suffix}${search}`;

  const response = await fetch(url, {
    method: httpMethod,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
    signal,
  });

  const text = await response.text();
  let data: ApiData | null = null;

  if (text) {
    try {
      data = JSON.parse(text) as ApiData;
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    throw new Error(getErrorReason(data, response.status));
  }

  if (data?.status === false) {
    throw new Error(getErrorReason(data, response.status));
  }

  return data as T;
}

export function checkAccount(
  credentials: Credentials | null | undefined,
  phoneNumber: string,
): Promise<CheckAccountResponse> {
  return request<CheckAccountResponse>(credentials, 'checkAccount', {
    body: { phoneNumber: Number(phoneNumber) },
  });
}

export function sendTextMessage(
  credentials: Credentials | null | undefined,
  chatId: string,
  message: string,
): Promise<SendMessageResponse> {
  return request<SendMessageResponse>(credentials, 'sendMessage', {
    body: { chatId, message },
  });
}

export function receiveNotification(
  credentials: Credentials | null | undefined,
  options: Pick<RequestOptions, 'signal'> = {},
): Promise<ReceiveNotificationResponse> {
  return request<ReceiveNotificationResponse>(credentials, 'receiveNotification', {
    ...options,
    query: { receiveTimeout: String(DEFAULT_TIMEOUT) },
  });
}

export function deleteNotification(
  credentials: Credentials | null | undefined,
  receiptId: number,
  options: Pick<RequestOptions, 'signal'> = {},
): Promise<DeleteNotificationResponse> {
  return request<DeleteNotificationResponse>(credentials, 'deleteNotification', {
    ...options,
    httpMethod: 'DELETE',
    suffix: `/${receiptId}`,
  });
}
