export interface MassageService {
  id: string;
  name: string;
  description: string;
  duration: number; // in minutes
  price: number; // in BRL (R$)
  color: string; // Tailwind color class
}

export interface Booking {
  id: string;
  clientName: string;
  clientPhone: string;
  serviceId: string;
  serviceName: string;
  duration: number;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  notes?: string;
  price: number;
  createdAt: string;
  status: 'confirmed' | 'cancelled';
}

export interface BlockedSlot {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  note?: string;
}

export interface BookingResponse {
  success: boolean;
  message: string;
  booking?: Booking;
}

export interface BookingsData {
  bookings: Booking[];
  blockedSlots: BlockedSlot[];
}
