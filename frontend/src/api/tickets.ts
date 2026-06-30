import type {
  Ticket,
  TicketListResponse,
  CreateTicketPayload,
  TicketStatus,
  TicketPriority,
  AuthUser,
  SortField,
  SortOrder,
} from '../types';

const BASE_URL = '/api';

let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    credentials: 'include',
  });

  if (!response.ok) {
    let message = `Ошибка ${response.status}`;
    try {
      const body = await response.json();
      if (body.detail) {
        message = typeof body.detail === 'string' ? body.detail : JSON.stringify(body.detail);
      }
    } catch {
      // ignore JSON parse errors
    }
    if (response.status === 401 && onUnauthorized) {
      onUnauthorized();
    }
    const error = new Error(message) as Error & { status: number };
    error.status = response.status;
    throw error;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export interface FetchTicketsParams {
  page?: number;
  page_size?: number;
  search?: string;
  status?: string;
  priority?: string;
  sort_by?: SortField;
  sort_order?: SortOrder;
}

export const ticketsApi = {
  list(params: FetchTicketsParams = {}): Promise<TicketListResponse> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.page_size) query.set('page_size', String(params.page_size));
    if (params.search) query.set('search', params.search);
    if (params.status && params.status !== 'all') query.set('status', params.status);
    if (params.priority && params.priority !== 'all') query.set('priority', params.priority);
    if (params.sort_by) query.set('sort_by', params.sort_by);
    if (params.sort_order) query.set('sort_order', params.sort_order);
    const qs = query.toString();
    return request<TicketListResponse>(`/tickets${qs ? `?${qs}` : ''}`);
  },

  create(payload: CreateTicketPayload): Promise<Ticket> {
    return request<Ticket>('/tickets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateStatus(id: string, status: TicketStatus): Promise<Ticket> {
    return request<Ticket>(`/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  updateTicket(id: string, payload: Partial<{ title: string; description: string; priority: TicketPriority }>): Promise<Ticket> {
    return request<Ticket>(`/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  getById(id: string): Promise<Ticket> {
    return request<Ticket>(`/tickets/${id}`);
  },

  delete(id: string): Promise<void> {
    return request<void>(`/tickets/${id}`, { method: 'DELETE' });
  },
};

export const authApi = {
  login(username: string, password: string): Promise<AuthUser> {
    const token = btoa(`${username}:${password}`);
    return request<AuthUser>('/auth/login', {
      method: 'POST',
      headers: { Authorization: `Basic ${token}` },
    });
  },

  logout(): Promise<void> {
    return request<void>('/auth/logout', { method: 'POST' });
  },

  me(): Promise<AuthUser> {
    return request<AuthUser>('/auth/me');
  },
};
