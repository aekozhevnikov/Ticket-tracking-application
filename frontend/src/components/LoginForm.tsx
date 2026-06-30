import { useState } from 'react';

interface LoginFormProps {
  onLogin: (username: string, password: string) => Promise<boolean>;
  onClose: () => void;
  error: string | null;
}

export function LoginForm({ onLogin, onClose, error }: LoginFormProps) {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const success = await onLogin(username, password);
    setSubmitting(false);
    if (success) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal__title">Вход</h2>
        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="form-error">{error}</div>}
          <label className="form-field">
            <span className="form-field__label">Логин</span>
            <input
              type="text"
              className="form-field__input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoFocus
            />
          </label>
          <label className="form-field">
            <span className="form-field__label">Пароль</span>
            <input
              type="password"
              className="form-field__input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <div className="modal__actions">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting ? 'Входим...' : 'Войти'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
