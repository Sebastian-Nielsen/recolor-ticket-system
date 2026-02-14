export type UserRole = 'operator' | 'manager';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
}

export interface Partner {
  id: string;
  name: string;
  specialty: string;
  avgTurnaround: string;
}

export type TicketStatus = 'Pending' | 'Sent' | 'In Progress' | 'Completed' | 'Rejected' | 'Approved';
export type PartnerStatus = 'received' | 'in_progress' | 'delivered' | 'rejected' | null;
export type Priority = 'Low' | 'Medium' | 'High';

export interface Ticket {
  id: string;
  photoId: string;
  title: string;
  description: string;
  style: string;
  priority: Priority;
  status: TicketStatus;
  partnerId: string;
  partnerStatus: PartnerStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  images: string[];
  pantoneColors: string[];
  aopPattern: string | null;
  notes?: string;
  rejectionReason?: string;
  partner?: Partner; // Often populated by the API
  creator?: User;   // Often populated by the API
}

export interface DashboardStats {
  totalTickets: number;
  pending: number;
  sent: number;
  inProgress: number;
  completed: number;
  rejected: number;
  awaitingApproval: number;
  approvedPhotos: number;
  highPriority: number;
  partnerBreakdown: (Partner & { activeTickets: number; totalTickets: number })[];
}
