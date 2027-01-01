import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import {
  deleteNotification,
  receiveNotification,
} from '../services/greenApi.ts';
import type { IncomingNotification } from '../services/greenApi.ts';
import { messageReceived, pollingError } from '../store/chatSlice.ts';
import type { AppDispatch } from '../store/store.ts';
import type { Chat, Credentials, IncomingMessagePayload } from '../types.ts';

function incomingTextForChat(
  body: IncomingNotification | undefined,
  currentChatId: string,
): IncomingMessagePayload | null {
  if (body?.typeWebhook !== 'incomingMessageReceived') {
    return null;
  }

  if (body?.messageData?.typeMessage !== 'textMessage') {
    return null;
  }

  const chatId = String(body?.senderData?.chatId ?? body?.senderData?.sender ?? '');
  if (chatId !== String(currentChatId)) {
    return null;
  }

  const text = body?.messageData?.textMessageData?.textMessage;
  if (!text) {
    return null;
  }

  return {
    remoteId: String(body.idMessage || ''),
    text,
    timestamp: body.timestamp ? body.timestamp * 1000 : Date.now(),
    senderName: body.senderData?.senderName || body.senderData?.chatName || 'Получатель',
  };
}

export function useNotifications(
  credentials: Credentials | null,
  chat: Chat | null,
): void {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (!credentials || !chat?.chatId) {
      return undefined;
    }

    const currentChatId = chat.chatId;
    let active = true;
    let controller: AbortController | null = null;

    const wait = (milliseconds: number): Promise<void> =>
      new Promise((resolve) => setTimeout(resolve, milliseconds));

    async function poll(): Promise<void> {
      while (active) {
        controller = new AbortController();

        try {
          const notification = await receiveNotification(credentials, {
            signal: controller.signal,
          });

          if (!active) {
            break;
          }

          if (notification?.receiptId != null && notification?.body) {
            const message = incomingTextForChat(notification.body, currentChatId);

            if (message) {
              dispatch(messageReceived(message));
            }

            await deleteNotification(credentials, notification.receiptId, {
              signal: controller.signal,
            });
          }

          if (active) {
            dispatch(pollingError(null));
          }
        } catch (error) {
          const isAbort = error instanceof Error && error.name === 'AbortError';
          if (!active || isAbort) {
            continue;
          }

          const message = error instanceof Error ? error.message : 'Ошибка получения уведомлений.';
          dispatch(pollingError(message));
          await wait(2000);
        }
      }
    }

    void poll();

    return () => {
      active = false;
      controller?.abort();
    };
  }, [credentials, chat?.chatId, dispatch]);
}
