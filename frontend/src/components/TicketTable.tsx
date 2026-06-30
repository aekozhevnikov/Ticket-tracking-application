import { useState } from 'react';
import type { Ticket, SortField, SortOrder } from '../types';
import { StatusBadge, PriorityBadge } from './StatusBadge';

interface TicketTableProps {
  tickets: Ticket[];
  sortField: SortField;
  sortOrder: SortOrder;
  onSort: (field: SortField) => void;
  onOpen: (ticket: Ticket) => void;
  onDelete: (id: string) => Promise<boolean>;
  isAdmin: boolean;
  actionLoading: boolean;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function SortIndicator({ field, sortField, sortOrder }: { field: SortField; sortField: SortField; sortOrder: SortOrder }) {
  if (sortField !== field) return <span className="sort-indicator">⇅</span>;
  return <span className="sort-indicator sort-indicator--active">{sortOrder === 'asc' ? '↑' : '↓'}</span>;
}

export function TicketTable({
  tickets,
  sortField,
  sortOrder,
  onSort,
  onOpen,
  onDelete,
  isAdmin,
  actionLoading,
}: TicketTableProps) {
  const [confirmTicket, setConfirmTicket] = useState<Ticket | null>(null);

  if (tickets.length === 0) {
    return <div className="empty-state">Заявки не найдены</div>;
  }

  return (
    <>
      <div className="table-wrapper">
        <table className="ticket-table">
          <thead>
            <tr>
              <th className="ticket-table__th">Заголовок</th>
              <th className="ticket-table__th">Статус</th>
              <th
                className="ticket-table__th ticket-table__th--sortable"
                onClick={() => onSort('priority')}
              >
                Приоритет <SortIndicator field="priority" sortField={sortField} sortOrder={sortOrder} />
              </th>
              <th
                className="ticket-table__th ticket-table__th--sortable"
                onClick={() => onSort('created_at')}
              >
                Дата создания <SortIndicator field="created_at" sortField={sortField} sortOrder={sortOrder} />
              </th>
              <th className="ticket-table__th">Действия</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => {
              return (
                <tr key={ticket.id} className="ticket-table__row">
                  <td className="ticket-table__td">
                    <div className="ticket-table__title">{ticket.title}</div>
                    {ticket.description && (
                      <div className="ticket-table__desc">{ticket.description}</div>
                    )}
                  </td>
                  <td className="ticket-table__td">
                    <StatusBadge status={ticket.status} />
                  </td>
                  <td className="ticket-table__td">
                    <PriorityBadge priority={ticket.priority} />
                  </td>
                  <td className="ticket-table__td ticket-table__td--date">
                    {formatDate(ticket.created_at)}
                  </td>
                  <td className="ticket-table__td ticket-table__td--actions">
                    <button
                      className="btn btn--small btn--primary"
                      onClick={() => onOpen(ticket)}
                    >
                      Открыть
                    </button>
                    {isAdmin && ticket.status !== 'done' && (
                      <button
                        className="btn btn--small btn--danger"
                        disabled={actionLoading}
                        onClick={() => setConfirmTicket(ticket)}
                      >
                        Удалить
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {confirmTicket && (
        <div className="modal-overlay" onClick={() => setConfirmTicket(null)}>
          <div className="modal modal--confirm" onClick={(e) => e.stopPropagation()}>
            <div className="modal__header">
              <h2 className="modal__title">Удалить заявку?</h2>
              <button className="modal__close" onClick={() => setConfirmTicket(null)}>×</button>
            </div>
            <div className="ticket-card">
              <div className="ticket-card__field">
                <span className="ticket-card__label">Заголовок:</span>
                <span className="ticket-card__value">{confirmTicket.title}</span>
              </div>
            </div>
            <div className="modal__actions">
              <button
                className="btn btn--secondary"
                onClick={() => setConfirmTicket(null)}
              >
                Отмена
              </button>
              <button
                className="btn btn--danger"
                disabled={actionLoading}
                onClick={() => onDelete(confirmTicket.id)}
              >
                {actionLoading ? 'Удаляем...' : 'Удалить'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
