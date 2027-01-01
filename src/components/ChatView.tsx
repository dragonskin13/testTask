import { useEffect, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { clearError, resetConnection, sendTextMessage } from '../store/chatSlice.ts';
import type { AppDispatch, RootState } from '../store/store.ts';
import type { ChatMessage } from '../types.ts';
import { useNotifications } from '../hooks/useNotifications.ts';
import { formatPhone } from '../utils/phone.ts';
import { formatTime } from '../utils/format.ts';
import NewChatForm from './NewChatForm.tsx';
import { AlertIcon, CheckIcon, SendIcon, TelegramIcon } from './Icons.tsx';

const MAX_MESSAGE_LENGTH = 4096;

function statusLabel(message: ChatMessage): string {
  if (message.status === 'queued') return 'В очереди';
  if (message.status === 'sent') return 'Отправлено';
  if (message.status === 'failed') return 'Ошибка отправки';
  return '';
}

export default function ChatView() {
  const dispatch = useDispatch<AppDispatch>();
  const {
    credentials,
    chat,
    messages,
    isSending,
    error,
    pollingError,
  } = useSelector((state: RootState) => state.chat);
  const [text, setText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useNotifications(credentials, chat);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  if (!chat) {
    return <NewChatForm />;
  }

  function send() {
    if (!text.trim() || isSending) {
      return;
    }

    dispatch(sendTextMessage(text));
    setText('');
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    send();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === 'Enter'
      && !event.shiftKey
      && !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      send();
    }
  }

  return (
    <main className="chat-page">
      <section className="chat-card" aria-label="Чат Telegram">
        <header className="chat-header">
          <div className="chat-identity">
            <span className="chat-avatar"><TelegramIcon size={25} /></span>
            <div>
              <h1>{formatPhone(chat.phoneNumber)}</h1>
              <p>
                {chat.username ? `${chat.username} · ` : ''}
                chatId: {chat.chatId}
              </p>
            </div>
          </div>
          <div className="chat-header-actions">
            <span className="connection-status"><i /> GREEN-API</span>
            <button
              className="secondary-button header-button"
              type="button"
              onClick={() => dispatch(resetConnection())}
            >
              Сменить аккаунт
            </button>
          </div>
        </header>

        <div className="chat-messages" aria-live="polite">
          {messages.length === 0 ? (
            <div className="empty-chat">
              <span className="empty-icon"><TelegramIcon size={30} /></span>
              <h2>Здесь появятся сообщения</h2>
              <p>Отправьте первое сообщение или ответьте получателю в Telegram.</p>
              <span className="polling-hint">Ответы получаем автоматически</span>
            </div>
          ) : (
            <div className="message-list">
              {messages.map((message) => (
                <article
                  className={`message ${message.direction === 'outgoing' ? 'message-outgoing' : 'message-incoming'}`}
                  key={message.id}
                >
                  {message.direction === 'incoming' && message.senderName && (
                    <span className="message-sender">{message.senderName}</span>
                  )}
                  <div className="message-bubble">
                    <p>{message.text}</p>
                    <div className="message-meta">
                      <time dateTime={new Date(message.timestamp).toISOString()}>
                        {formatTime(message.timestamp)}
                      </time>
                      {message.direction === 'outgoing' && (
                        <span className={`message-status status-${message.status}`} title={message.statusError || ''}>
                          {message.status === 'sent' && <CheckIcon size={13} />}
                          {statusLabel(message)}
                        </span>
                      )}
                    </div>
                  </div>
                </article>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {(error || pollingError) && (
          <div className="chat-alert" role="alert">
            <AlertIcon />
            <span>{error || pollingError}</span>
            <button type="button" onClick={() => dispatch(clearError())} aria-label="Закрыть ошибку">×</button>
          </div>
        )}

        <form className="composer" onSubmit={handleSubmit}>
          <div className="composer-field">
            <textarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Напишите сообщение…"
              rows={2}
              maxLength={MAX_MESSAGE_LENGTH}
              aria-label="Текст сообщения"
              disabled={isSending}
            />
            <span className="character-count">{text.length}/{MAX_MESSAGE_LENGTH}</span>
          </div>
          <button
            className="send-button"
            type="submit"
            disabled={!text.trim() || isSending}
            aria-label="Отправить сообщение"
          >
            <SendIcon />
            <span>{isSending ? 'Отправка…' : 'Отправить'}</span>
          </button>
        </form>
        <p className="composer-hint">Enter — отправить · Shift + Enter — новая строка</p>
      </section>
    </main>
  );
}
