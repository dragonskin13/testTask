import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useDispatch } from 'react-redux';
import { credentialsSaved } from '../store/chatSlice.ts';
import type { Credentials } from '../types.ts';
import { TelegramIcon, EyeIcon } from './Icons.tsx';

const initialForm: Credentials = {
  apiUrl: 'https://api.green-api.com',
  idInstance: '',
  apiTokenInstance: '',
};

export default function ConnectionForm() {
  const dispatch = useDispatch();
  const [form, setForm] = useState<Credentials>(initialForm);
  const [showToken, setShowToken] = useState(false);
  const [validationError, setValidationError] = useState('');

  function updateField(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setValidationError('');
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const apiUrl = form.apiUrl.trim().replace(/\/+$/, '');
    const idInstance = form.idInstance.trim();
    const apiTokenInstance = form.apiTokenInstance.trim();

    try {
      const url = new URL(apiUrl);
      if (!['https:', 'http:'].includes(url.protocol)) {
        throw new Error();
      }
    } catch {
      setValidationError('Укажите корректный apiUrl, например https://api.green-api.com.');
      return;
    }

    if (!/^\d+$/.test(idInstance)) {
      setValidationError('idInstance должен содержать только цифры.');
      return;
    }

    if (!apiTokenInstance) {
      setValidationError('Введите apiTokenInstance.');
      return;
    }

    dispatch(credentialsSaved({ apiUrl, idInstance, apiTokenInstance }));
  }

  return (
    <main className="connection-page">
      <section className="connection-card" aria-labelledby="connection-title">
        <div className="connection-intro">
          <div className="brand-row">
            <span className="brand-mark"><TelegramIcon size={30} /></span>
            <span className="brand-name">Telegram · GREEN-API</span>
          </div>
          <h1 id="connection-title">Простой чат<br />для ваших сообщений</h1>
          <p className="intro-lead">
            Отправляйте текст и видьте ответы получателя без лишних настроек интерфейса.
          </p>
          <ol className="intro-steps">
            <li><span>01</span> Подключите инстанс GREEN-API</li>
            <li><span>02</span> Укажите номер получателя</li>
            <li><span>03</span> Пишите и получайте ответы</li>
          </ol>
          <a className="docs-link" href="https://green-api.com/telegram/docs/" target="_blank" rel="noreferrer">
            Документация Telegram API ↗
          </a>
        </div>

        <form className="connection-form" onSubmit={handleSubmit} noValidate>
          <div className="form-heading">
            <span className="eyebrow">НАЧНИТЕ РАБОТУ</span>
            <h2>Подключение к аккаунту</h2>
            <p>Данные берутся из личного кабинета GREEN-API.</p>
          </div>

          <label className="field">
            <span className="field-label">API URL</span>
            <input
              name="apiUrl"
              value={form.apiUrl}
              onChange={updateField}
              type="url"
              placeholder="https://api.green-api.com"
              autoComplete="off"
              required
            />
          </label>

          <label className="field">
            <span className="field-label">ID инстанса</span>
            <input
              name="idInstance"
              value={form.idInstance}
              onChange={updateField}
              inputMode="numeric"
              placeholder="Например, 41002287129"
              autoComplete="off"
              required
            />
          </label>

          <label className="field">
            <span className="field-label">Токен инстанса</span>
            <div className="password-field">
              <input
                name="apiTokenInstance"
                value={form.apiTokenInstance}
                onChange={updateField}
                type={showToken ? 'text' : 'password'}
                placeholder="apiTokenInstance"
                autoComplete="new-password"
                required
              />
              <button
                className="password-toggle"
                type="button"
                onClick={() => setShowToken((current) => !current)}
                aria-label={showToken ? 'Скрыть токен' : 'Показать токен'}
                title={showToken ? 'Скрыть токен' : 'Показать токен'}
              >
                <EyeIcon hidden={!showToken} />
              </button>
            </div>
          </label>

          {validationError && <p className="form-error" role="alert">{validationError}</p>}

          <button className="primary-button" type="submit">
            Продолжить <span aria-hidden="true">→</span>
          </button>
          <p className="security-note">Токен не сохраняется и не попадает в репозиторий.</p>
        </form>
      </section>
    </main>
  );
}
