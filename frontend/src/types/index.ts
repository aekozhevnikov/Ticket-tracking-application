export type TicketStatus = 'new' | 'in_progress' | 'done';
export type TicketPriority = 'low' | 'normal' | 'high';

export interface Ticket {
  id: string;
  title: string;
  description: string | null;
  status: TicketStatus;
  priority: TicketPriority;
  created_at: string;
  updated_at: string;
}

export interface TicketListResponse {
  items: Ticket[];
  total: number;
  page: number;
  page_size: number;
  pages: number;
}

export interface CreateTicketPayload {
  title: string;
  description?: string;
  priority: TicketPriority;
}

export interface UpdateStatusPayload {
  status: TicketStatus;
}

export interface AuthUser {
  username: string;
  is_admin: boolean;
}

export type SortField = 'created_at' | 'priority';
export type SortOrder = 'asc' | 'desc';

export interface FetchTicketsParams {
  page?: number;
  page_size?: number;
  status?: TicketStatus;
  priority?: TicketPriority;
  search?: string;
  sort_by?: SortField;
  sort_order?: SortOrder;
}
