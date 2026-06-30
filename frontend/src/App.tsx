import { useState, useEffect } from 'react';
import { useTickets } from './hooks/useTickets';
import { useAuth } from './hooks/useAuth';
import { TicketTable } from './components/TicketTable';
import { TicketForm } from './components/TicketForm';
import { SearchBar } from './components/SearchBar';
import { Filters } from './components/Filters';
import { Pagination } from './components/Pagination';
import { LoginForm } from './components/LoginForm';
import { TicketCard } from './components/TicketCard';
import type { Ticket } from './types';

export default function App() {
  const {
    tickets,
    total,
    totalPages,
    page,
    setPage,
    loading,
    actionLoading,
    error,
    setError,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    priorityFilter,
    setPriorityFilter,
    sortField,
    sortOrder,
    toggleSort,
    fetchTickets,
    createTicket,
    updateTicket,
    updateStatus,
    deleteTicket,
    getTicket,
  } = useTickets();

  const { user, loading: authLoading, error: authError, login, logout, setError: setAuthError } = useAuth();

  const [success, setSuccess] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showLoginForm, setShowLoginForm] = useState(false);

  useEffect(() => {
    if (success) {
      const t = setTimeout(() => setSuccess(null), 3000);
      return () => clearTimeout(t);
    }
  }, [success]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">Учёт заявок</h1>
        <div className="app__auth">
          {authLoading ? (
            <span className="app__auth-loading">...</span>
          ) : user ? (
            <>
              <span className="app__auth-user">{user.username}</span>
              <button className="btn btn--secondary" onClick={logout}>
                Выйти
              </button>
            </>
          ) : (
            <button className="btn btn--primary" onClick={() => setShowLoginForm(true)}>
              Войти
            </button>
          )}
        </div>
      </header>

      {error && (
        <div className="notification notification--error" onClick={() => setError(null)}>
          <span>{error}</span>
          <button className="notification__close" onClick={() => setError(null)}>
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="notification notification--success" onClick={() => setSuccess(null)}>
          <span>{success}</span>
          <button className="notification__close" onClick={() => setSuccess(null)}>
            ×
          </button>
        </div>
      )}

      <div className="app__toolbar">
        <SearchBar value={search} onChange={setSearch} />
        <Filters
          statusFilter={statusFilter}
          priorityFilter={priorityFilter}
          onStatusChange={setStatusFilter}
          onPriorityChange={setPriorityFilter}
        />
        <button className="btn btn--primary" onClick={() => setShowCreateForm(true)}>
          + Новая заявка
        </button>
      </div>

      {error ? null : loading ? (
        <div className="loader">
          <div className="loader__spinner" />
          <span>Загрузка...</span>
        </div>
      ) : (
        <>
          <TicketTable
            tickets={tickets}
            sortField={sortField}
            sortOrder={sortOrder}
            onSort={toggleSort}
            onOpen={setSelectedTicket}
            onDelete={async (id) => {
              const ok = await deleteTicket(id);
              if (ok) setSuccess('Заявка удалена');
              return ok;
            }}
            isAdmin={user?.is_admin ?? false}
            actionLoading={actionLoading}
          />
          <div className="app__footer-info">
            Всего заявок: {total}
          </div>
          <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      {showCreateForm && (
        <TicketForm
          onSubmit={async (payload) => {
            const ok = await createTicket(payload);
            if (ok) {
              setSuccess('Заявка создана');
              setShowCreateForm(false);
            }
            return ok;
          }}
          onClose={() => setShowCreateForm(false)}
        />
      )}

      {selectedTicket && (
        <TicketCard
          ticket={selectedTicket}
          isAdmin={user?.is_admin ?? false}
          onUpdateTicket={async (id, payload) => {
            const ok = await updateTicket(id, payload);
            if (ok) {
              setSuccess('Заявка обновлена');
              const updated = await getTicket(id);
              if (updated) setSelectedTicket(updated);
            }
            return ok;
          }}
          onUpdateStatus={async (id, status) => {
            const ok = await updateStatus(id, status);
            if (ok) {
              setSuccess('Статус обновлён');
              const updated = await getTicket(id);
              if (updated) setSelectedTicket(updated);
            }
            return ok;
          }}
          onDelete={async (id) => {
            const ok = await deleteTicket(id);
            if (ok) {
              setSuccess('Заявка удалена');
              setSelectedTicket(null);
            }
            return ok;
          }}
          onClose={() => setSelectedTicket(null)}
        />
      )}

      {showLoginForm && (
        <LoginForm
          onLogin={async (username, password) => {
            const ok = await login(username, password);
            if (ok) setError(null);
            return ok;
          }}
          onClose={() => {
            setShowLoginForm(false);
            setAuthError(null);
          }}
          error={authError}
        />
      )}
    </div>
  );
}
