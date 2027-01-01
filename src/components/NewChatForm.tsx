import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { createChat, clearError, resetConnection } from '../store/chatSlice.ts';
import type { AppDispatch, RootState } from '../store/store.ts';
import { isValidPhone, normalizePhone } from '../utils/phone.ts';
import { BackIcon, TelegramIcon } from './Icons.tsx';

export default function NewChatForm() {
  const dispatch = useDispatch<AppDispatch>();
  const { credentials, isConnecting, error } = useSelector((state: RootState) => state.chat);
  const [phone, setPhone] = useState('');
  const [validationError, setValidationError] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizePhone(phone);

    if (!isValidPhone(normalized)) {
      setValidationError('Введите номер в международном формате, например +7 999 123-45-67.');
      return;
    }

    setValidationError('');
    dispatch(clearError());
    dispatch(createChat({ phoneNumber: normalized }));
  }

  function handlePhoneChange(event: ChangeEvent<HTMLInputElement>) {
    setPhone(event.target.value);
    setValidationError('');
    dispatch(clearError());
  }

  return (
    <main className="new-chat-page">
      <section className="new-chat-card" aria-labelledby="new-chat-title">
        <button className="back-button" type="button" onClick={() => dispatch(resetConnection())}>
          <BackIcon /> Изменить подключение
        </button>

        <div className="new-chat-icon"><TelegramIcon size={34} /></div>
        <span className="eyebrow">НОВЫЙ ЧАТ</span>
        <h1 id="new-chat-title">Кому напишем?</h1>
        <p className="new-chat-lead">
          GREEN-API проверит номер и вернёт идентификатор чата для отправки сообщений.
        </p>

        <div className="instance-chip">Инстанс {credentials?.idInstance}</div>

        <form onSubmit={handleSubmit} noValidate>
          <label className="field">
            <span className="field-label">Номер получателя</span>
            <input
              value={phone}
              onChange={handlePhoneChange}
              type="tel"
              inputMode="tel"
              placeholder="+7 999 123-45-67"
              autoComplete="tel"
              required
            />
          </label>

          {(validationError || error) && (
            <p className="form-error" role="alert">{validationError || error}</p>
          )}

          <button className="primary-button" type="submit" disabled={isConnecting}>
            {isConnecting ? 'Проверяем номер…' : 'Создать чат'}
            {!isConnecting && <span aria-hidden="true">→</span>}
          </button>
        </form>

        <p className="new-chat-hint">
          Номер должен быть зарегистрирован в Telegram и не скрыт настройками приватности.
        </p>
      </section>
    </main>
  );
}
