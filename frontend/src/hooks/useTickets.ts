import { useState, useEffect, useCallback, useRef } from 'react';
import { ticketsApi } from '../api/tickets';
import type { Ticket, TicketStatus, TicketPriority, SortField, SortOrder, FetchTicketsParams } from '../types';

const PAGE_SIZE = 20;

export function useTickets() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce the search term
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [search]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [statusFilter, priorityFilter, debouncedSearch]);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params: FetchTicketsParams = {
        page,
        page_size: PAGE_SIZE,
        search: debouncedSearch || undefined,
        status: statusFilter !== 'all' ? (statusFilter as TicketStatus) : undefined,
        priority: priorityFilter !== 'all' ? (priorityFilter as TicketPriority) : undefined,
        sort_by: sortField,
        sort_order: sortOrder,
      };
      const result = await ticketsApi.list(params);
      setTickets(result.items);
      setTotal(result.total);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Ошибка загрузки заявок';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, statusFilter, priorityFilter, sortField, sortOrder]);

  const toggleSort = useCallback(
    (field: SortField) => {
      if (sortField === field) {
        setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortField(field);
        setSortOrder('asc');
      }
      setPage(1);
    },
    [sortField]
  );

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const createTicket = useCallback(
    async (payload: { title: string; description?: string; priority: string }) => {
      setError(null);
      setActionLoading(true);
      try {
        await ticketsApi.create(payload as { title: string; description?: string; priority: 'low' | 'normal' | 'high' });
        await fetchTickets();
        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Ошибка создания заявки';
        setError(message);
        return false;
      } finally {
        setActionLoading(false);
      }
    },
    [fetchTickets]
  );

  const updateStatus = useCallback(
    async (id: string, newStatus: 'new' | 'in_progress' | 'done') => {
      setError(null);
      setActionLoading(true);
      try {
        await ticketsApi.updateStatus(id, newStatus);
        await fetchTickets();
        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Ошибка обновления статуса';
        setError(message);
        return false;
      } finally {
        setActionLoading(false);
      }
    },
    [fetchTickets]
  );

  const updateTicket = useCallback(
    async (id: string, payload: { title: string; description?: string; priority: string }) => {
      setError(null);
      setActionLoading(true);
      try {
        await ticketsApi.updateTicket(id, payload as { title: string; description?: string; priority: 'low' | 'normal' | 'high' });
        await fetchTickets();
        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Ошибка обновления заявки';
        setError(message);
        return false;
      } finally {
        setActionLoading(false);
      }
    },
    [fetchTickets]
  );

  const getTicket = useCallback(async (id: string): Promise<Ticket | null> => {
    try {
      return await ticketsApi.getById(id);
    } catch {
      return null;
    }
  }, []);

  const deleteTicket = useCallback(
    async (id: string) => {
      setError(null);
      setActionLoading(true);
      try {
        await ticketsApi.delete(id);
        await fetchTickets();
        return true;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Ошибка удаления заявки';
        setError(message);
        return false;
      } finally {
        setActionLoading(false);
      }
    },
    [fetchTickets]
  );

  return {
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
  };
}
