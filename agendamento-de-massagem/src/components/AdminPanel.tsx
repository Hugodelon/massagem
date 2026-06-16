import React, { useState } from 'react';
import { Booking, BlockedSlot, MassageService } from '../types';
import { 
  Calendar, 
  Trash2, 
  X, 
  Phone, 
  Clock, 
  DollarSign, 
  Lock, 
  Unlock, 
  User, 
  CheckCircle, 
  AlertCircle,
  TrendingUp,
  Briefcase,
  Users,
  Search,
  Plus
} from 'lucide-react';

interface AdminPanelProps {
  bookings: Booking[];
  blockedSlots: BlockedSlot[];
  services: MassageService[];
  onCancelBooking: (id: string) => Promise<void>;
  onDeleteBooking: (id: string) => Promise<void>;
  onBlockSlot: (date: string, time: string, note?: string) => Promise<void>;
  onUnblockSlot: (blockId: string) => Promise<void>;
  onClose: () => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  bookings,
  blockedSlots,
  services,
  onCancelBooking,
  onDeleteBooking,
  onBlockSlot,
  onUnblockSlot,
  onClose
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [password, setPassword] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  // Admin blocker state
  const [blockDate, setBlockDate] = useState<string>('');
  const [blockTime, setBlockTime] = useState<string>('08:00');
  const [blockNote, setBlockNote] = useState<string>('');
  const [blockSuccessMsg, setBlockSuccessMsg] = useState<string>('');
  const [blockErrorMsg, setBlockErrorMsg] = useState<string>('');

  // Search filter
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'cancelled'>('all');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin' || password === 'admin123' || password === 'massagem') {
      setIsAuthenticated(true);
      setErrorMsg('');
    } else {
      setErrorMsg('Senha incorreta! Use "admin" para acessar o painel.');
    }
  };

  // Calculations for stats
  const activeBookings = bookings.filter(b => b.status === 'confirmed');
  const totalRevenue = activeBookings.reduce((sum, b) => sum + b.price, 0);
  const uniqueClients = new Set(bookings.map(b => b.clientPhone)).size;

  // Working slot options
  const workingHours = [
    '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', 
    '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'
  ];

  // Submit blocker
  const handleBlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBlockErrorMsg('');
    setBlockSuccessMsg('');

    if (!blockDate || !blockTime) {
      setBlockErrorMsg('Por favor, preencha data e horário para bloqueio.');
      return;
    }

    try {
      await onBlockSlot(blockDate, blockTime, blockNote || 'Bloqueio de Agenda');
      setBlockSuccessMsg('Horário bloqueado com sucesso!');
      setBlockNote('');
    } catch (err: any) {
      setBlockErrorMsg(err.message || 'Erro ao realizar bloqueio.');
    }
  };

  // Filter bookings list
  const filteredBookings = bookings.filter(b => {
    const matchesSearch = 
      b.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.clientPhone.includes(searchQuery) ||
      b.serviceName.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (statusFilter === 'all') return matchesSearch;
    return b.status === statusFilter && matchesSearch;
  });

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl p-8 max-w-sm w-full border border-stone-200 shadow-2xl relative overflow-hidden">
          <button 
            onClick={onClose} 
            className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <Lock className="w-5 h-5 text-rose-600" />
            </div>
            <h3 className="font-serif text-xl font-semibold text-stone-900">Acesso Administrativo</h3>
            <p className="text-xs text-stone-500 mt-1">Insira a senha de controle para gerenciar agendamentos.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 uppercase tracking-wider mb-2">
                Senha Administrativa
              </label>
              <input
                type="password"
                placeholder="Insira a senha (ex: admin)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-rose-500 text-stone-800"
                id="admin_password_input"
                autoFocus
              />
              <p className="text-[11px] text-stone-400 mt-1.5 font-medium">👉 Dica: use a senha <strong className="text-stone-600 font-bold">admin</strong> para entrar.</p>
            </div>

            {errorMsg && (
              <div className="flex items-center gap-2 p-3 bg-red-50 rounded-xl text-red-700 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full font-semibold bg-stone-900 text-white rounded-xl py-3 hover:bg-stone-850 active:scale-[0.98] transition-all"
              id="admin_login_submit"
            >
              Entrar no Painel
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-stone-100 z-50 overflow-y-auto">
      {/* Header */}
      <header className="sticky top-0 bg-white border-b border-stone-200 z-10 px-6 py-4 shadow-sm">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-[11px] uppercase tracking-widest font-semibold text-stone-500">Espaço Terapêutico</span>
            </div>
            <h1 className="font-serif text-2xl font-semibold text-stone-900">Painel de Controle</h1>
          </div>
          <button
            onClick={onClose}
            className="flex items-center gap-2 bg-stone-100 text-stone-700 hover:bg-stone-200 px-4 py-2 rounded-full font-semibold text-sm transition-all"
            id="close_admin_btn"
          >
            <X className="w-4 h-4" />
            Sair do Painel
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        
        {/* Stats Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shrink-0">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-stone-500 font-medium uppercase tracking-wider">Faturamento Ativo</p>
              <h4 className="text-2xl font-serif font-bold text-stone-900">R$ {totalRevenue},00</h4>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-rose-50 rounded-2xl flex items-center justify-center text-rose-600 shrink-0">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-stone-500 font-medium uppercase tracking-wider">Agendamentos</p>
              <h4 className="text-2xl font-serif font-bold text-stone-900">{activeBookings.length} Confirmados</h4>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shrink-0">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-stone-500 font-medium uppercase tracking-wider">Total de Clientes</p>
              <h4 className="text-2xl font-serif font-bold text-stone-900">{uniqueClients} Únicos</h4>
            </div>
          </div>
        </section>

        {/* Administration Section: Block custom lists & block scheduler */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Block times form */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm space-y-6">
            <div>
              <h3 className="font-serif text-lg font-semibold text-stone-900 flex items-center gap-2">
                <Lock className="w-4 h-4 text-amber-600" />
                Bloqueio Preventivo
              </h3>
              <p className="text-xs text-stone-500 mt-1">Interdite horários específicos da agenda (ex: feriado, almoço).</p>
            </div>

            <form onSubmit={handleBlockSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Selecione o Dia</label>
                <input
                  type="date"
                  value={blockDate}
                  onChange={(e) => setBlockDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 focus:ring-2 focus:ring-rose-500 text-stone-800"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Horário Inicial</label>
                <select
                  value={blockTime}
                  onChange={(e) => setBlockTime(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 focus:ring-2 focus:ring-rose-500 text-stone-800"
                  required
                >
                  {workingHours.map(hour => (
                    <option key={hour} value={hour}>{hour}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">Motivo do Bloqueio (Opcional)</label>
                <input
                  type="text"
                  placeholder="Ex: Almoço, Intervalo"
                  value={blockNote}
                  onChange={(e) => setBlockNote(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-xl border border-stone-200 focus:ring-2 focus:ring-rose-500 text-stone-800"
                />
              </div>

              {blockErrorMsg && (
                <div className="flex items-center gap-2 p-3 bg-red-50 rounded-xl text-red-700 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{blockErrorMsg}</span>
                </div>
              )}

              {blockSuccessMsg && (
                <div className="flex items-center gap-2 p-3 bg-emerald-50 rounded-xl text-emerald-700 text-xs">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  <span>{blockSuccessMsg}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-stone-900 text-white rounded-xl py-2.5 font-semibold text-sm hover:bg-stone-800 transition-all flex items-center justify-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Bloquear Horário
              </button>
            </form>

            <div className="pt-4 border-t border-stone-100">
              <h4 className="text-xs font-bold text-stone-700 uppercase tracking-wider mb-3">Bloqueios Ativos ({blockedSlots.length})</h4>
              {blockedSlots.length === 0 ? (
                <p className="text-xs text-stone-400 italic">Nenhum horário bloqueado preventivamente.</p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {blockedSlots.map(block => (
                    <div key={block.id} className="flex justify-between items-center p-2.5 bg-amber-50/50 rounded-xl border border-amber-100 text-xs">
                      <div>
                        <div className="font-semibold text-amber-900">
                          {block.date.split('-').reverse().join('/')} às {block.time}
                        </div>
                        <div className="text-[10px] text-amber-700">{block.note}</div>
                      </div>
                      <button
                        onClick={() => onUnblockSlot(block.id)}
                        className="p-1.5 hover:bg-amber-100 rounded-lg text-amber-700 hover:text-amber-900 transition-colors"
                        title="Desbloquear horário"
                      >
                        <Unlock className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Bookings table */}
          <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm col-span-2 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
              <div>
                <h3 className="font-serif text-lg font-semibold text-stone-900">Histórico de Agendamentos</h3>
                <p className="text-xs text-stone-500">Veja quem agendou e cancele conflitos se necessário.</p>
              </div>

              {/* Status Tabs */}
              <div className="flex bg-stone-100 p-1 rounded-xl">
                <button
                  onClick={() => setStatusFilter('all')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    statusFilter === 'all' ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  Todos
                </button>
                <button
                  onClick={() => setStatusFilter('confirmed')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    statusFilter === 'confirmed' ? 'bg-white text-emerald-700 shadow-sm' : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  Ativos
                </button>
                <button
                  onClick={() => setStatusFilter('cancelled')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    statusFilter === 'cancelled' ? 'bg-white text-rose-700 shadow-sm' : 'text-stone-500 hover:text-stone-800'
                  }`}
                >
                  Cancelados
                </button>
              </div>
            </div>

            {/* Search filter input */}
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3.5" />
              <input
                type="text"
                placeholder="Pesquisar por nome de cliente, telefone ou serviço..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 bg-stone-50 text-sm rounded-xl border border-stone-100 focus:outline-none focus:ring-2 focus:ring-stone-200 text-stone-800"
              />
            </div>

            {/* Booking Records list */}
            {filteredBookings.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-stone-200 rounded-2xl">
                <p className="text-stone-400 text-sm">Nenhum agendamento encontrado.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                {filteredBookings.map(booking => {
                  const isCancelled = booking.status === 'cancelled';
                  return (
                    <div 
                      key={booking.id} 
                      className={`p-4 border rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                        isCancelled ? 'bg-stone-50 border-stone-200 opacity-60' : 'bg-white border-stone-200 shadow-sm hover:border-stone-300'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase ${
                            isCancelled ? 'bg-stone-200 text-stone-600' : 'bg-emerald-50 text-emerald-700'
                          }`}>
                            {isCancelled ? 'Cancelado' : 'Confirmado'}
                          </span>
                          <span className="text-xs text-stone-500">
                            ID: {booking.id.split('_')[1]}
                          </span>
                        </div>

                        <div className="font-serif text-base font-semibold text-stone-900 flex items-center gap-1.5">
                          <User className="w-4 h-4 text-stone-400 shrink-0" />
                          {booking.clientName}
                        </div>

                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-stone-600">
                          <span className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-stone-400" />
                            {booking.clientPhone}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-stone-400" />
                            {booking.date.split('-').reverse().join('/')} às {booking.time} ({booking.duration} min)
                          </span>
                        </div>

                        <div className="text-xs font-semibold text-stone-800 bg-stone-100 px-2.5 py-1 rounded-lg inline-block">
                          {booking.serviceName} • R$ {booking.price},00
                        </div>

                        {booking.notes && (
                          <div className="text-stone-500 text-xs italic bg-amber-50/40 p-2.5 rounded-xl border border-amber-100/50">
                            ✏️ Observações: {booking.notes}
                          </div>
                        )}
                      </div>

                      {/* Control buttons */}
                      <div className="flex items-center gap-2 self-end sm:self-center">
                        {!isCancelled && (
                          <button
                            onClick={() => {
                              if (confirm('Tem certeza de que deseja cancelar este agendamento?')) {
                                onCancelBooking(booking.id);
                              }
                            }}
                            className="text-amber-700 hover:text-amber-900 hover:bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all"
                            id={`cancel_btn_${booking.id}`}
                          >
                            Cancelar
                          </button>
                        )}
                        <button
                          onClick={() => {
                            if (confirm('Deseja EXCLUIR permanentemente o registro deste agendamento?')) {
                              onDeleteBooking(booking.id);
                            }
                          }}
                          className="text-red-600 hover:text-red-900 hover:bg-red-50 p-2 rounded-xl border border-red-100 transition-all"
                          id={`delete_btn_${booking.id}`}
                          title="Excluir permanentemente"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </main>
    </div>
  );
};
