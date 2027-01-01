import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import {
  checkAccount,
  sendTextMessage as sendMessageRequest,
} from '../services/greenApi.ts';
import type { SendMessageResponse } from '../services/greenApi.ts';
import type {
  Chat,
  ChatState,
  Credentials,
  IncomingMessagePayload,
} from '../types.ts';

interface ChatRootState {
  chat: ChatState;
}

function errorMessage(error: unknown): string {
  if (error instanceof TypeError) {
    return 'Не удалось связаться с GREEN-API. Проверьте соединение и настройки CORS.';
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Неизвестная ошибка GREEN-API.';
}

export const createChat = createAsyncThunk<
  Chat,
  { phoneNumber: string },
  { state: ChatRootState; rejectValue: string }
>(
  'chat/createChat',
  async ({ phoneNumber }, { getState, rejectWithValue }) => {
    const credentials = getState().chat.credentials;

    try {
      const result = await checkAccount(credentials, phoneNumber);

      if (!result?.exist || !result?.chatId) {
        return rejectWithValue(
          'Telegram-аккаунт по этому номеру не найден или номер скрыт настройками приватности.',
        );
      }

      return {
        chatId: String(result.chatId),
        phoneNumber: String(result.phoneNumber || phoneNumber),
        username: result.username || '',
      };
    } catch (error) {
      return rejectWithValue(errorMessage(error));
    }
  },
);

export const sendTextMessage = createAsyncThunk<
  SendMessageResponse,
  string,
  { state: ChatRootState; rejectValue: string }
>(
  'chat/sendTextMessage',
  async (text, { getState, dispatch, rejectWithValue }) => {
    const { credentials, chat } = getState().chat;
    const tempId = `local-${Date.now()}-${Math.random().toString(16).slice(2)}`;

    if (!credentials || !chat?.chatId) {
      return rejectWithValue('Сначала подключитесь к GREEN-API и создайте чат.');
    }

    dispatch({
      type: 'chat/messageQueued',
      payload: { id: tempId, text, timestamp: Date.now() },
    });

    try {
      const result = await sendMessageRequest(credentials, chat.chatId, text);
      dispatch({
        type: 'chat/messageSent',
        payload: { tempId, remoteId: result?.idMessage || '' },
      });
      return result;
    } catch (error) {
      const message = errorMessage(error);
      dispatch({
        type: 'chat/messageFailed',
        payload: { tempId, error: message },
      });
      return rejectWithValue(message);
    }
  },
);

const initialState: ChatState = {
  credentials: null,
  chat: null,
  messages: [],
  isConnecting: false,
  isSending: false,
  error: null,
  pollingError: null,
};

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    credentialsSaved(state, action: PayloadAction<Credentials>) {
      state.credentials = action.payload;
      state.chat = null;
      state.messages = [];
      state.error = null;
      state.pollingError = null;
    },
    resetConnection(state) {
      state.credentials = null;
      state.chat = null;
      state.messages = [];
      state.isConnecting = false;
      state.isSending = false;
      state.error = null;
      state.pollingError = null;
    },
    messageQueued(
      state,
      action: PayloadAction<{ id: string; text: string; timestamp: number }>,
    ) {
      state.messages.push({
        id: action.payload.id,
        direction: 'outgoing',
        text: action.payload.text,
        timestamp: action.payload.timestamp,
        status: 'queued',
        remoteId: '',
      });
    },
    messageSent(
      state,
      action: PayloadAction<{ tempId: string; remoteId: string }>,
    ) {
      const message = state.messages.find((item) => item.id === action.payload.tempId);
      if (message) {
        message.status = 'sent';
        message.remoteId = action.payload.remoteId;
      }
    },
    messageFailed(
      state,
      action: PayloadAction<{ tempId: string; error: string }>,
    ) {
      const message = state.messages.find((item) => item.id === action.payload.tempId);
      if (message) {
        message.status = 'failed';
        message.statusError = action.payload.error;
      }
    },
    messageReceived(state, action: PayloadAction<IncomingMessagePayload>) {
      const payload = action.payload;
      const exists = payload.remoteId && state.messages.some(
        (item) => item.direction === 'incoming' && item.remoteId === payload.remoteId,
      );

      if (!exists) {
        const uniqueId = payload.remoteId || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
        state.messages.push({
          id: `incoming-${uniqueId}`,
          direction: 'incoming',
          text: payload.text,
          timestamp: payload.timestamp,
          senderName: payload.senderName,
          remoteId: payload.remoteId,
          status: null,
        });
      }
    },
    pollingError(state, action: PayloadAction<string | null>) {
      state.pollingError = action.payload;
    },
    clearError(state) {
      state.error = null;
      state.pollingError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createChat.pending, (state) => {
        state.isConnecting = true;
        state.error = null;
      })
      .addCase(createChat.fulfilled, (state, action) => {
        state.isConnecting = false;
        state.chat = action.payload;
        state.error = null;
      })
      .addCase(createChat.rejected, (state, action) => {
        state.isConnecting = false;
        state.error = action.payload || 'Не удалось создать чат.';
      })
      .addCase(sendTextMessage.pending, (state) => {
        state.isSending = true;
        state.error = null;
      })
      .addCase(sendTextMessage.fulfilled, (state) => {
        state.isSending = false;
      })
      .addCase(sendTextMessage.rejected, (state, action) => {
        state.isSending = false;
        state.error = action.payload || 'Не удалось отправить сообщение.';
      });
  },
});

export const {
  credentialsSaved,
  resetConnection,
  messageQueued,
  messageSent,
  messageFailed,
  messageReceived,
  pollingError,
  clearError,
} = chatSlice.actions;

export default chatSlice.reducer;
