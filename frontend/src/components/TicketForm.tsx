import { useState } from 'react';
import type { TicketPriority } from '../types';

interface TicketFormProps {
  onSubmit: (payload: { title: string; description?: string; priority: TicketPriority }) => Promise<boolean>;
  onClose: () => void;
}

export function TicketForm({ onSubmit, onClose }: TicketFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority>('normal');
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (title.trim().length < 3 || title.trim().length > 120) {
      setValidationError('Заголовок должен быть от 3 до 120 символов');
      return;
    }
    if (description.length > 1000) {
      setValidationError('Описание не может превышать 1000 символов');
      return;
    }

    setSubmitting(true);
    const success = await onSubmit({
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
    });
    setSubmitting(false);
    if (success) {
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal__title">Новая заявка</h2>
        <form onSubmit={handleSubmit} className="ticket-form">
          {validationError && <div className="form-error">{validationError}</div>}
          <label className="form-field">
            <span className="form-field__label">
              Заголовок <span className="required">*</span>
            </span>
            <input
              type="text"
              className="form-field__input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Введите заголовок (3–120 символов)"
              maxLength={120}
              autoFocus
            />
          </label>
          <label className="form-field">
            <span className="form-field__label">Описание</span>
            <textarea
              className="form-field__input form-field__textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Введите описание (до 1000 символов)"
              maxLength={1000}
              rows={4}
            />
          </label>
          <label className="form-field">
            <span className="form-field__label">Приоритет</span>
            <select
              className="form-field__input"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TicketPriority)}
            >
              <option value="low">Низкий</option>
              <option value="normal">Обычный</option>
              <option value="high">Высокий</option>
            </select>
          </label>
          <div className="modal__actions">
            <button type="button" className="btn btn--secondary" onClick={onClose}>
              Отмена
            </button>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting ? 'Создаём...' : 'Создать'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
