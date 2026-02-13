import { User, Partner, Ticket, TicketStatus, PartnerStatus, Priority } from '../../shared/types';

export const partners: Partner[] = [
  { id: 'p1', name: 'ChromaWorks Studio', specialty: 'Pantone Solid Colors', avgTurnaround: '2 days' },
  { id: 'p2', name: 'PixelShift Labs', specialty: 'AOP Patterns & Prints', avgTurnaround: '3 days' },
  { id: 'p3', name: 'TrueHue Partners', specialty: 'Full-Spectrum Recolouring', avgTurnaround: '1 day' },
];

export const users: User[] = [
  { id: 'u1', name: 'Sebastian', role: 'operator', email: 'sebastian@example.com' },
  { id: 'u2', name: 'Anna', role: 'manager', email: 'anna@example.com' },
  { id: 'u3', name: 'James', role: 'operator', email: 'james@example.com' },
];

export const tickets: Ticket[] = [];
export const approvedPhotos: Ticket[] = [];
let ticketCounter = 0;

export function getNextTicketId(): string {
  ticketCounter++;
  return `TK-${String(ticketCounter).padStart(3, '0')}`;
}

export function seed(): void {
  // Clear existing data
  tickets.length = 0;
  approvedPhotos.length = 0;
  ticketCounter = 0;

  const seedTickets: Omit<Ticket, 'id'>[] = [
    {
      photoId: 'PHOTO-2024-001',
      title: 'Granita & Fuchsia Fedora Recolour',
      description:
        'Recolour images to Pantone Granita (solid) and Fuchsia Fedora with AOP Block Libre pattern. Keep clipping path for all pictures (1 clipping path only).',
      style: 'Casual Wear',
      priority: 'High',
      status: 'Pending',
      partnerId: 'p1',
      partnerStatus: null,
      createdBy: 'u1',
      createdAt: '2026-02-10T09:00:00Z',
      updatedAt: '2026-02-10T09:00:00Z',
      images: ['ticket_1_img_1.jpg', 'ticket_1_img_2.jpg', 'ticket_1_img_3.jpg', 'ticket_1_img_4.jpg'],
      pantoneColors: ['Granita (Solid)', 'Fuchsia Fedora'],
      aopPattern: 'Block Libre',
      notes: 'Reference pattern in ticket_1_img_4.jpg',
    },
    {
      photoId: 'PHOTO-2024-002',
      title: 'Night Sky & Hedge Green & Navy Blazer',
      description:
        'Recolour to Night Sky with AOP White Dots, Hedge Green (solid), and Navy Blazer (solid). Keep clipping path (1 only). Reference: ticket_2_img_4.jpg but night sky, not black.',
      style: 'Streetwear',
      priority: 'Medium',
      status: 'Sent',
      partnerId: 'p2',
      partnerStatus: 'received',
      createdBy: 'u3',
      createdAt: '2026-02-11T10:30:00Z',
      updatedAt: '2026-02-11T14:00:00Z',
      images: ['ticket_2_img_1.jpg', 'ticket_2_img_2.jpg', 'ticket_2_img_3.jpg', 'ticket_2_img_4.jpg'],
      pantoneColors: ['Night Sky', 'Hedge Green (Solid)', 'Navy Blazer (Solid)'],
      aopPattern: 'White Dots',
      notes: 'Use ticket_2_img_4.jpg as reference but use night sky instead of black',
    },
    {
      photoId: 'PHOTO-2024-003',
      title: 'Hedge Green & Navy Blazer & Night Sky Dots',
      description:
        'Recolour to Hedge Green (solid), Navy Blazer (solid), and Night Sky with AOP White Dots. Keep clipping path (1 only). Reference: ticket_3_img_4.jpg but night sky, not black.',
      style: 'Formal',
      priority: 'Low',
      status: 'In Progress',
      partnerId: 'p3',
      partnerStatus: 'in_progress',
      createdBy: 'u1',
      createdAt: '2026-02-12T08:15:00Z',
      updatedAt: '2026-02-12T16:45:00Z',
      images: ['ticket_3_img_1.jpg', 'ticket_3_img_2.jpg', 'ticket_3_img_3.jpg', 'ticket_3_img_4.jpg'],
      pantoneColors: ['Hedge Green (Solid)', 'Navy Blazer (Solid)', 'Night Sky'],
      aopPattern: 'White Dots',
      notes: 'Use ticket_3_img_4.jpg as reference but use night sky instead of black',
    },
    {
      photoId: 'PHOTO-2024-004',
      title: 'Granita & Fuchsia Fedora Block Libre',
      description:
        'Recolour to Pantone Granita (solid) and Fuchsia Fedora with AOP Block Libre. Keep clipping path (1 only). Reference pattern in ticket_4_img_4.jpg.',
      style: 'Activewear',
      priority: 'High',
      status: 'Completed',
      partnerId: 'p1',
      partnerStatus: 'delivered',
      createdBy: 'u2',
      createdAt: '2026-02-08T11:00:00Z',
      updatedAt: '2026-02-13T09:00:00Z',
      images: ['ticket_4_img_1.jpg', 'ticket_4_img_2.jpg', 'ticket_4_img_3.jpg', 'ticket_4_img_4.jpg'],
      pantoneColors: ['Granita (Solid)', 'Fuchsia Fedora'],
      aopPattern: 'Block Libre',
      notes: 'Reference pattern in ticket_4_img_4.jpg (Block Libre)',
    },
  ];

  seedTickets.forEach((t) => {
    tickets.push({ id: getNextTicketId(), ...t } as Ticket);
  });
}
