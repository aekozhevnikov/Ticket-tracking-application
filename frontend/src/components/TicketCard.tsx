import { useState } from 'react';
import type { Ticket, TicketPriority } from '../types';

interface TicketCardProps {
  ticket: Ticket;
  isAdmin: boolean;
  onUpdateTicket: (id: string, payload: { title: string; description?: string; priority: TicketPriority }) => Promise<boolean>;
  onUpdateStatus: (id: string, status: 'new' | 'in_progress' | 'done') => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
  onClose: () => void;
}

const statusLabels: Record<string, string> = {
  new: 'Новая',
  in_progress: 'В работе',
  done: 'Завершена',
};

function availableStatuses(current: 'new' | 'in_progress' | 'done'): Array<'new' | 'in_progress' | 'done'> {
  if (current === 'done') return ['done'];
  if (current === 'in_progress') return ['new', 'in_progress', 'done'];
  return ['new', 'in_progress'];
}

export function TicketCard({
  ticket,
  isAdmin,
  onUpdateTicket,
  onUpdateStatus,
  onDelete,
  onClose,
}: TicketCardProps) {
  const [title, setTitle] = useState(ticket.title);
  const [description, setDescription] = useState(ticket.description ?? '');
  const [priority, setPriority] = useState<TicketPriority>(ticket.priority);
  const [status, setStatus] = useState<'new' | 'in_progress' | 'done'>(ticket.status);
  const [busy, setBusy] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const isDone = ticket.status === 'done';
  const available = availableStatuses(ticket.status);

  const handleDelete = () => {
    setConfirmingDelete(true);
  };

  const handleConfirmDelete = async () => {
    setBusy(true);
    await onDelete(ticket.id);
    setBusy(false);
    setConfirmingDelete(false);
  };

  const handleSave = async () => {
    setValidationError(null);
    if (title.trim().length < 3 || title.trim().length > 120) {
      setValidationError('Заголовок должен быть от 3 до 120 символов');
      return;
    }
    if (description.length > 1000) {
      setValidationError('Описание не может превышать 1000 символов');
      return;
    }
    setBusy(true);
    const ok = await onUpdateTicket(ticket.id, {
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      ...(status !== ticket.status ? { status } : {}),
    });
    setBusy(false);
    if (ok) onClose();
  };

  const handleReset = () => {
    setTitle(ticket.title);
    setDescription(ticket.description ?? '');
    setPriority(ticket.priority);
    setStatus(ticket.status);
    setValidationError(null);
  };

  const hasChanges =
    title !== ticket.title ||
    description !== (ticket.description ?? '') ||
    priority !== ticket.priority ||
    status !== ticket.status;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal--card" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2 className="modal__title">Заявка</h2>
          <button className="modal__close" onClick={onClose}>×</button>
        </div>

        {validationError && <div className="form-error">{validationError}</div>}

        <div className="ticket-form">
          <label className="form-field">
            <span className="form-field__label">Заголовок <span className="required">*</span></span>
            <input
              className="form-field__input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
            />
          </label>
          <label className="form-field">
            <span className="form-field__label">Описание</span>
            <textarea
              className="form-field__input form-field__textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={1000}
              rows={5}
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
          {available.length > 0 && (
            <label className="form-field">
              <span className="form-field__label">Статус</span>
              <select
                className="form-field__input"
                value={status}
                disabled={isDone}
                onChange={(e) => setStatus(e.target.value as 'new' | 'in_progress' | 'done')}
              >
                {available.map((s) => (
                  <option key={s} value={s}>{statusLabels[s]}</option>
                ))}
              </select>
            </label>
          )}
        </div>

        <div className="modal__actions">
          {isAdmin && !isDone && !confirmingDelete && (
            <button className="btn btn--danger" disabled={busy} onClick={handleDelete}>
              Удалить
            </button>
          )}
          {confirmingDelete && (
            <>
              <span className="form-error" style={{ margin: 'auto 0' }}>Удалить заявку?</span>
              <button className="btn btn--danger" disabled={busy} onClick={handleConfirmDelete}>
                {busy ? '...' : 'Да'}
              </button>
              <button className="btn btn--secondary" disabled={busy} onClick={() => setConfirmingDelete(false)}>
                Нет
              </button>
            </>
          )}
          <div className="modal__actions-spacer" />
          <button className="btn btn--secondary" onClick={handleReset} disabled={busy || !hasChanges}>
            Сбросить
          </button>
          <button className="btn btn--primary" disabled={busy || !hasChanges} onClick={handleSave}>
            {busy ? 'Сохраняем...' : 'Сохранить'}
          </button>
        </div>
      </div>
    </div>
  );
}
