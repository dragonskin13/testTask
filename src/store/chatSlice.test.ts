import { describe, expect, it } from 'vitest';
import reducer, {
  credentialsSaved,
  messageQueued,
  messageReceived,
  messageSent,
  resetConnection,
} from './chatSlice.ts';

const credentials = {
  apiUrl: 'https://api.green-api.com',
  idInstance: '12345',
  apiTokenInstance: 'test-token',
};

describe('chat slice', () => {
  it('stores credentials and resets the chat', () => {
    const state = reducer(undefined, credentialsSaved(credentials));
    expect(state.credentials).toEqual(credentials);
    expect(state.chat).toBeNull();
  });

  it('adds an outgoing message and marks it as sent', () => {
    let state = reducer(undefined, messageQueued({
      id: 'local-1',
      text: 'Привет',
      timestamp: 1000,
    }));
    state = reducer(state, messageSent({ tempId: 'local-1', remoteId: 'remote-1' }));

    expect(state.messages[0]).toMatchObject({
      direction: 'outgoing',
      status: 'sent',
      remoteId: 'remote-1',
    });
  });

  it('adds an incoming text message', () => {
    const state = reducer(undefined, messageReceived({
      remoteId: 'incoming-1',
      text: 'Ответ',
      timestamp: 2000,
      senderName: 'Получатель',
    }));

    expect(state.messages[0]).toMatchObject({
      direction: 'incoming',
      text: 'Ответ',
      remoteId: 'incoming-1',
    });
  });

  it('clears the connection', () => {
    let state = reducer(undefined, credentialsSaved(credentials));
    state = reducer(state, resetConnection());
    expect(state.credentials).toBeNull();
    expect(state.messages).toHaveLength(0);
  });
});
