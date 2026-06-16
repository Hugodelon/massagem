import React, { useState, useEffect } from 'react';
import { MASSAGE_SERVICES } from './data/services';
import { ServiceCard } from './components/ServiceCard';
import { AdminPanel } from './components/AdminPanel';
import { Booking, BlockedSlot, MassageService } from './types';
import { 
  Calendar,
  Clock, 
  Phone, 
  User, 
  FileText, 
  HelpCircle,
  CheckCircle2, 
  UserCheck, 
  AlertTriangle,
  Lock,
  ChevronRight,
  Info,
  CalendarDays,
  Sparkles,
  Heart,
  CalendarCheck
} from 'lucide-react';

export default function App() {
  // Definição de serviço de massagem com duração de 15 minutos por slot
  const selectedService: MassageService = {
    id: 'massagem',
    name: 'Sessão de Massagem',
    description: 'Atendimento de massagem por horário',
    duration: 15,
    price: 0,
    color: 'emerald'
  };
  
  // Date and Time choices
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<string>('');
  
  // Client details
  const [clientName, setClientName] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  
  // App state from server
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [blockedSlots, setBlockedSlots] = useState<BlockedSlot[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorHeader, setErrorHeader] = useState<string>('');
  
  // User's own appointments (cached in local storage)
  const [myAppointments, MyAppointments] = useState<Booking[]>([]);

  // Submission/UX state
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [successBooking, setSuccessBooking] = useState<Booking | null>(null);
  const [formError, setFormError] = useState<string>('');

  // Admin access
  const [isAdminOpen, setIsAdminOpen] = useState<boolean>(false);

  // Generate date choices (next 14 working days, excluding Saturdays and Sundays which are closed)
  const getNext14Days = () => {
    const days = [];
    const today = new Date();
    
    // We look at the next 21 calendar days to yield exactly 15 working days
    for (let i = 0; days.length < 15 && i < 25; i++) {
      const d = new Date();
      d.setDate(today.getDate() + i);
      
      const dayOfWeek = d.getDay();
      // Skip Sundays (0) and Saturdays (6)
      if (dayOfWeek !== 0 && dayOfWeek !== 6) {
        days.push(d);
      }
    }
    return days;
  };

  const datesList = getNext14Days();

  // Format date to ISO YYYY-MM-DD
  const formatDateISO = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Human date label formatting (e.g. "Terça, 16" or "Hoje")
  const formatDayLabel = (date: Date) => {
    const weekdayNames = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    
    const today = new Date();
    const isToday = date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();
    
    return {
      dayName: isToday ? 'Hoje' : weekdayNames[date.getDay()],
      dayNum: String(date.getDate()),
      monthStr: monthNames[date.getMonth()]
    };
  };

  // Set default selected date to today
  useEffect(() => {
    if (datesList.length > 0 && !selectedDate) {
      setSelectedDate(formatDateISO(datesList[0]));
    }
  }, []);

  // Fetch bookings and blocks on boot
  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/data');
      if (!res.ok) throw new Error('Falha ao sincronizar dados com o servidor.');
      const data = await res.json();
      setBookings(data.bookings || []);
      setBlockedSlots(data.blockedSlots || []);
      setErrorHeader('');
    } catch (err: any) {
      setErrorHeader('Erro de sincronização. Mostrando dados em cache local off-line.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Load client appointments from localStorage
  useEffect(() => {
    fetchData();
    const cached = localStorage.getItem('my_massage_bookings');
    if (cached) {
      try {
        MyAppointments(JSON.parse(cached));
      } catch (e) {
        console.error(e);
      }
    }

    // Sincronização periódica em tempo real de 5 em 5 segundos
    const pollInterval = setInterval(() => {
      const fetchSilent = async () => {
        try {
          const res = await fetch('/api/data');
          if (res.ok) {
            const data = await res.json();
            setBookings(data.bookings || []);
            setBlockedSlots(data.blockedSlots || []);
            setErrorHeader('');
          }
        } catch (err) {
          console.error("Silent sync failed", err);
        }
      };
      fetchSilent();
    }, 5000);

    return () => clearInterval(pollInterval);
  }, []);

  // Sync users' appointments with server data if matches exist (to keep states updated)
  useEffect(() => {
    if (bookings.length > 0 && myAppointments.length > 0) {
      const updatedLocal = myAppointments.map(local => {
        const found = bookings.find(b => b.id === local.id);
        return found ? found : local;
      });
      
      const distinct = JSON.stringify(updatedLocal) !== JSON.stringify(myAppointments);
      if (distinct) {
        MyAppointments(updatedLocal);
        localStorage.setItem('my_massage_bookings', JSON.stringify(updatedLocal));
      }
    }
  }, [bookings]);

  // Horários de 15 em 15 minutos: das 8h às 12h e de 13h30 às 18h
  const workingHours = [
    // Manhã (08:00 às 12:00)
    '08:00', '08:15', '08:30', '08:45',
    '09:00', '09:15', '09:30', '09:45',
    '10:00', '10:15', '10:30', '10:45',
    '11:00', '11:15', '11:30', '11:45',
    '12:00',
    // Tarde (13:30 às 18:00)
    '13:30', '13:45',
    '14:00', '14:15', '14:30', '14:45',
    '15:00', '15:15', '15:30', '15:45',
    '16:00', '16:15', '16:30', '16:45',
    '17:00', '17:15', '17:30', '17:45',
    '18:00'
  ];

  // Convert HH:MM to total minutes
  const timeToMinutes = (timeStr: string): number => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };

  // Check if a client-side selection conflicts with any other booking or admin block
  const verifyConflict = (
    candidateTime: string,
    serviceDuration: number,
    dateStr: string
  ): { isTaken: boolean; reason: 'booking' | 'block' | 'none' } => {
    const candidateStart = timeToMinutes(candidateTime);
    const candidateEnd = candidateStart + serviceDuration;

    // 1. Check against active confirmed bookings on that day
    const dayBookings = bookings.filter(b => b.status === 'confirmed' && b.date === dateStr);
    const overlapBooking = dayBookings.some(b => {
      const estStart = timeToMinutes(b.time);
      const estEnd = estStart + b.duration;
      return candidateStart < estEnd && estStart < candidateEnd;
    });

    if (overlapBooking) {
      return { isTaken: true, reason: 'booking' };
    }

    // 2. Check against admin blocked periods (each block stops booking for 60 minutes)
    const dayBlocks = blockedSlots.filter(s => s.date === dateStr);
    const overlapBlock = dayBlocks.some(b => {
      const blockStart = timeToMinutes(b.time);
      const blockEnd = blockStart + 60;
      return candidateStart < blockEnd && blockStart < candidateEnd;
    });

    if (overlapBlock) {
      return { isTaken: true, reason: 'block' };
    }

    return { isTaken: false, reason: 'none' };
  };

  // Dynamic phone input helper for Brazilian (XX) XXXXX-XXXX format
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '');
    let formatted = raw;
    if (raw.length > 2) {
      formatted = `(${raw.slice(0, 2)}) ${raw.slice(2)}`;
    }
    if (raw.length > 7) {
      formatted = `(${raw.slice(0, 2)}) ${raw.slice(2, 7)}-${raw.slice(7, 11)}`;
    }
    setClientPhone(formatted);
  };

  // Submit appointment booking
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    
    if (!selectedTime) {
      setFormError('Por favor, escolha um dos horários disponíveis no calendário.');
      return;
    }
    
    if (!clientName.trim() || !clientPhone.trim()) {
      setFormError('Por favor, preencha seu nome e seu telefone de contato.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName: clientName.trim(),
          clientPhone: clientPhone,
          serviceId: selectedService.id,
          serviceName: selectedService.name,
          duration: selectedService.duration,
          date: selectedDate,
          time: selectedTime,
          price: selectedService.price,
          notes: notes.trim()
        })
      });

      const outcome = await res.json();

      if (!res.ok) {
        throw new Error(outcome.message || 'Falha ao confirmar o agendamento.');
      }

      // Success
      const finalized = outcome.booking as Booking;
      setSuccessBooking(finalized);
      
      // Save locally to user's appointments list
      const updatedAppointments = [finalized, ...myAppointments];
      MyAppointments(updatedAppointments);
      localStorage.setItem('my_massage_bookings', JSON.stringify(updatedAppointments));

      // Reset form controls except basic client details for ease of retry
      setSelectedTime('');
      setNotes('');
      
      // Update state data to block the slot
      fetchData();
    } catch (err: any) {
      setFormError(err.message || 'Ocorreu um erro ao processar. Tente novamente.');
      fetchData(); // reload data in case status has changed
    } finally {
      setSubmitting(false);
    }
  };

  // ADMIN OPERATIONS LINKED TO EXPRESS SERVER
  const handleCancelBooking = async (id: string) => {
    try {
      const res = await fetch('/api/bookings/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: id })
      });
      if (!res.ok) throw new Error('Não foi possível cancelar o agendamento.');
      fetchData();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleDeleteBooking = async (id: string) => {
    try {
      const res = await fetch('/api/bookings/delete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bookingId: id })
      });
      if (!res.ok) throw new Error('Não foi possível excluir o agendamento.');
      fetchData();
    } catch (e: any) {
      alert(e.message);
    }
  };

  const handleBlockSlot = async (date: string, time: string, note?: string) => {
    const res = await fetch('/api/blocked-slots', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ date, time, note })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Erro ao realizar o bloqueio.');
    fetchData();
  };

  const handleUnblockSlot = async (blockId: string) => {
    try {
      const res = await fetch('/api/blocked-slots/unblock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blockId })
      });
      if (!res.ok) throw new Error('Não foi possível remover o bloqueio.');
      fetchData();
    } catch (e: any) {
      alert(e.message);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col" id="spa_root">
      
      {/* Synchronization Error Banner */}
      {errorHeader && (
        <div className="bg-amber-600 text-white text-xs py-2 px-4 text-center font-medium shadow-inner flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorHeader}</span>
          <button onClick={fetchData} className="underline hover:text-white font-bold ml-2">Tentar Novamente</button>
        </div>
      )}

      {/* Main Beautiful SPA Header */}
      <header className="bg-white border-b border-stone-200 py-6 px-4 sm:px-8 shadow-sm">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="text-center sm:text-left">
            <div className="flex items-center justify-center sm:justify-start gap-2 mb-1">
              <span className="bg-rose-50 text-rose-600 text-[10px] uppercase font-bold tracking-widest px-2.5 py-1 rounded-full flex items-center gap-1">
                <Heart className="w-3 h-3 fill-rose-600" /> Atendimento Premium
              </span>
            </div>
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-stone-900 flex items-center justify-center sm:justify-start gap-1">
              Silvestre <span className="text-stone-400 font-light italic font-sans text-xl ml-2">&amp; Bem-Estar</span>
            </h1>
            <p className="text-stone-500 text-xs mt-1 font-medium italic">Agende uma massagem revigorante e restaure seu equilíbrio.</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsAdminOpen(true)}
              className="px-4 py-2 bg-stone-100 hover:bg-stone-200 border border-stone-200 rounded-full text-xs font-semibold text-stone-700 transition-all flex items-center gap-1.5"
              id="admin_panel_trigger"
            >
              <Lock className="w-3.5 h-3.5 text-stone-500" />
              Painel Profissional
            </button>
          </div>
        </div>
      </header>

      {/* Interactive Main Body */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-8 space-y-8 animate-fade-in" id="main_booking_section">
        
        {/* Info Banner */}
        <div className="bg-stone-900 text-stone-100 rounded-3xl p-6 relative overflow-hidden shadow-lg">
          <div className="absolute top-0 right-0 p-8 transform translate-x-8 -translate-y-4 opacity-10">
            <Sparkles className="w-48 h-48" />
          </div>
          <div className="relative z-10 space-y-2">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-white">Sua saúde em primeiro lugar</h2>
            <p className="text-stone-300 text-sm leading-relaxed">
              Consulte nossa agenda interativa abaixo, selecione um dia, o horário ideal de 15 em 15 minutos e insira suas informações para garantir seu horário de atendimento exclusivo.
            </p>
            <div className="flex flex-wrap items-center gap-y-1 gap-x-4 pt-3 text-xs text-rose-300">
              <span className="flex items-center gap-1">⌚ Seg a Sex: 08h às 12h e 13h30 às 18h</span>
            </div>
          </div>
        </div>

        {/* Unified Booking Form */}
        <form onSubmit={handleFormSubmit} className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-md space-y-6">
          
          {/* Step 1 - Escolha Data */}
          <div className="space-y-4">
            <div>
              <span className="text-[11px] font-bold text-stone-400 tracking-widest uppercase text-rose-600">Etapa 1 de 2</span>
              <h3 className="font-serif text-lg font-bold text-stone-900 mt-0.5">Selecione o Dia de Atendimento</h3>
              <p className="text-[11px] text-stone-500">Escolha uma data para verificar os horários de massagem livres:</p>
            </div>

            {/* Horizontal Date Carousel Selector */}
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar scroll-smooth">
              {datesList.map((date) => {
                const iso = formatDateISO(date);
                const isSelected = selectedDate === iso;
                const label = formatDayLabel(date);
                
                return (
                  <button
                    type="button"
                    key={iso}
                    onClick={() => {
                      setSelectedDate(iso);
                      setSelectedTime(''); // Reset chosen hour
                    }}
                    className={`flex-shrink-0 w-[72px] p-3 rounded-2xl flex flex-col items-center justify-center border-2 transition-all cursor-pointer ${
                      isSelected 
                        ? 'border-stone-950 bg-stone-950 text-white shadow-sm scale-102' 
                        : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50'
                    }`}
                    id={`date_carousel_button_${iso}`}
                  >
                    <span className={`text-[10px] uppercase tracking-wide font-semibold ${isSelected ? 'text-stone-300' : 'text-stone-400'}`}>
                      {label.dayName}
                    </span>
                    <span className="text-lg font-bold leading-none mt-1">
                      {label.dayNum}
                    </span>
                    <span className={`text-[10px] uppercase font-bold mt-1 ${isSelected ? 'text-rose-305' : 'text-stone-500'}`}>
                      {label.monthStr}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2 - Escolha Horário */}
          <div className="space-y-4 pt-5 border-t border-stone-100">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <div>
                <span className="text-[11px] font-bold text-stone-400 tracking-widest uppercase text-rose-600">Etapa 2 de 2</span>
                <h3 className="font-serif text-lg font-bold text-stone-900 mt-0.5">Selecione o Horário Disponível</h3>
                <p className="text-[11px] text-stone-500">Exibindo intervalos de 15 minutos de forma exclusiva:</p>
              </div>
              <div className="self-start sm:self-center text-[10px] text-stone-600 bg-stone-100 px-2.5 py-1 rounded-full font-semibold">
                Sessões de 15 min
              </div>
            </div>

            {loading ? (
              <div className="py-8 text-center space-y-2">
                <div className="w-5 h-5 border-2 border-stone-850 border-t-transparent rounded-full animate-spin mx-auto"></div>
                <p className="text-xs text-stone-400">Verificando agenda...</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-56 overflow-y-auto pr-1">
                {workingHours.map((hour) => {
                  // Check if this slot conflicts with another booking or admin block
                  const conflict = verifyConflict(hour, selectedService.duration, selectedDate);
                  const isTimeSelected = selectedTime === hour;
                  
                  return (
                    <button
                      type="button"
                      key={hour}
                      disabled={conflict.isTaken}
                      onClick={() => setSelectedTime(hour)}
                      className={`py-2.5 px-1.5 rounded-xl text-center text-xs font-semibold transition-all border ${
                        conflict.isTaken 
                          ? 'bg-stone-100 text-stone-300 border-stone-100 cursor-not-allowed line-through' 
                          : isTimeSelected
                            ? 'bg-stone-900 text-white border-stone-900 shadow-md scale-[1.02]'
                            : 'bg-white text-stone-700 border-stone-200 hover:border-stone-850 hover:bg-stone-50'
                      }`}
                      id={`time_slot_button_${hour}`}
                      title={conflict.isTaken ? 'Horário já reservado' : `Escolher ${hour}`}
                    >
                      <div>{hour}</div>
                      {conflict.isTaken && (
                        <span className="text-[8px] font-bold text-stone-400 block tracking-tighter uppercase leading-none mt-0.5">Indisponível</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Form Option: Personal Information Form */}
          <div className="space-y-4 pt-5 border-t border-stone-100">
            <div>
              <h3 className="font-serif text-lg font-bold text-stone-900 mt-0.5 font-semibold">Suas Informações de Contato</h3>
              <p className="text-[11px] text-stone-500">Preencha seus dados para finalizar e sincronizar a reserva do horário.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-stone-600 mb-1 flex items-center gap-1" htmlFor="client_name_input">
                  <User className="w-3.5 h-3.5 text-stone-400" /> Nome Completo:
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nome do cliente"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-500 text-stone-800"
                  id="client_name_input"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-600 mb-1 flex items-center gap-1" htmlFor="client_phone_input">
                  <Phone className="w-3.5 h-3.5 text-stone-400" /> WhatsApp / Celular:
                </label>
                <input
                  type="tel"
                  required
                  placeholder="(99) 99999-9999"
                  maxLength={15}
                  value={clientPhone}
                  onChange={handlePhoneChange}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-stone-500 text-stone-800"
                  id="client_phone_input"
                />
              </div>
            </div>
          </div>

          {/* Error notifications */}
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-2xl flex items-start gap-2 text-xs text-rose-700">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <h5 className="font-bold">Ocorreu um conflito</h5>
                <p className="mt-0.5 leading-relaxed">{formError}</p>
              </div>
            </div>
          )}

          {/* Form submit */}
          <div className="pt-4 border-t border-stone-100 space-y-4">
            <button
              type="submit"
              disabled={submitting || !selectedTime}
              className="w-full py-3.5 bg-stone-900 text-white rounded-2xl font-bold text-sm tracking-wide shadow-md hover:bg-stone-800 hover:shadow-lg active:scale-[0.99] transition-all disabled:bg-stone-200 disabled:text-stone-400 disabled:cursor-not-allowed flex items-center justify-center gap-1 px-4"
              id="booking_form_submit"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Confirmando horário com segurança...</span>
                </>
              ) : (
                <>
                  <span>Agendar Horário: {selectedTime ? `${selectedTime} em ${selectedDate.split('-').reverse().slice(0, 2).join('/')}` : 'Selecione acima'}</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
            {!selectedTime && (
              <p className="text-center text-[11px] text-amber-600 font-medium">Por favor, selecione um horário livre acima antes de clicar em Agendar.</p>
            )}
          </div>

        </form>

        {/* User's local appointments memory list */}
        {myAppointments.length > 0 && (
          <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-4" id="local_appointments_list">
            <h4 className="font-serif text-base font-bold text-stone-900 flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-emerald-600" />
              Meus Horários Marcados ({myAppointments.length})
            </h4>
            <p className="text-xs text-stone-500">Agendamentos armazenados neste navegador. Ninguém mais poderá reservar estes horários.</p>
            
            <div className="divide-y divide-stone-100 max-h-56 overflow-y-auto pr-1">
              {myAppointments.map((app) => {
                const isCancelled = app.status === 'cancelled';
                return (
                  <div key={app.id} className="py-3 flex flex-col sm:flex-row justify-between sm:items-center gap-2 text-xs">
                    <div>
                      <div className="font-semibold text-stone-800 flex items-center gap-1.5">
                        {app.serviceName}
                        <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                          isCancelled ? 'bg-stone-100 text-stone-500' : 'bg-emerald-50 text-emerald-700'
                        }`}>
                          {isCancelled ? 'Cancelado' : 'Confirmado'}
                        </span>
                      </div>
                      <div className="text-stone-500 mt-0.5">
                        📅 {app.date.split('-').reverse().join('/')} às {app.time} ({app.duration} min)
                      </div>
                    </div>
                    {!isCancelled && (
                      <div className="text-stone-400 italic text-[10px]">
                        Para desmarcar, entre em contato direto pelo WhatsApp.
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </main>

      {/* Success Booking Popup Celebratory Modal */}
      {successBooking && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full border border-stone-200 shadow-2xl space-y-6 text-center transform transition-all relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-500 to-teal-600"></div>
            
            <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center mx-auto text-emerald-600">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-wider">Agendamento Garantido</span>
              <h3 className="font-serif text-2xl font-semibold text-stone-900">Horário Reservado!</h3>
              <p className="text-xs text-stone-500">Ninguém mais poderá reservar este horário. Sua vaga está garantida e protegida em nossos servidores.</p>
            </div>

            {/* Ticket details summary */}
            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-100 text-left text-xs text-stone-700 space-y-2.5 font-sans">
              <div className="flex justify-between pb-2 border-b border-stone-200/60">
                <span className="font-bold text-stone-900">Código de Reserva:</span>
                <span className="font-mono font-bold text-stone-600">{successBooking.id.split('_')[1].toUpperCase()}</span>
              </div>
              <div className="flex justify-between">
                <span>Cliente:</span>
                <strong className="text-stone-900">{successBooking.clientName}</strong>
              </div>
              <div className="flex justify-between">
                <span>Serviço:</span>
                <strong className="text-stone-900">{successBooking.serviceName}</strong>
              </div>
              <div className="flex justify-between">
                <span>Data:</span>
                <strong className="text-stone-900">{successBooking.date.split('-').reverse().join('/')}</strong>
              </div>
              <div className="flex justify-between">
                <span>Horário:</span>
                <strong className="text-rose-600">{successBooking.time} ({successBooking.duration} min)</strong>
              </div>
            </div>

            {/* Interactive instructions card */}
            <div className="flex items-start gap-2.5 bg-amber-50/50 p-3 rounded-2xl border border-amber-100/50 text-left text-[11px] text-amber-800">
              <Info className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
              <div>
                <strong>Recomendações importantes:</strong>
                <p className="mt-0.5 leading-relaxed text-amber-700">Chegue com 10 minutos de antecedência. Utilize roupas confortáveis para facilitar o atendimento terapêutico nas costas e articulações.</p>
              </div>
            </div>

            <button
              onClick={() => setSuccessBooking(null)}
              className="w-full bg-stone-900 hover:bg-stone-800 text-white font-bold text-sm py-3 rounded-xl transition-all"
              id="success_modal_ok_btn"
            >
              Entendido, Obrigado!
            </button>
          </div>
        </div>
      )}

      {/* Admin Panel Modal Overlay */}
      {isAdminOpen && (
        <AdminPanel
          bookings={bookings}
          blockedSlots={blockedSlots}
          services={MASSAGE_SERVICES}
          onCancelBooking={handleCancelBooking}
          onDeleteBooking={handleDeleteBooking}
          onBlockSlot={handleBlockSlot}
          onUnblockSlot={handleUnblockSlot}
          onClose={() => setIsAdminOpen(false)}
        />
      )}

      {/* Footnote */}
      <footer className="bg-white border-t border-stone-200 py-6 px-4 text-center text-xs text-stone-400 select-none">
        <div className="max-w-6xl mx-auto space-y-1">
          <p className="font-serif text-stone-600 font-semibold flex items-center justify-center gap-1">
            Silvestre &amp; Bem-Estar <Heart className="w-3.5 h-3.5 fill-stone-400 text-stone-400" /> 2026
          </p>
          <p>Bloqueio inteligente de horários desenvolvido com segurança garantida.</p>
          <p className="pt-2 text-[10px] text-stone-300">Administração: Use a senha "admin" no painel superior.</p>
        </div>
      </footer>

    </div>
  );
}
