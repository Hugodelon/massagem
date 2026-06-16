import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { Booking, BlockedSlot, BookingsData } from './src/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Ensure data folder and file exists
  const DATA_DIR = path.join(process.cwd(), 'data');
  const DATA_FILE = path.join(DATA_DIR, 'bookings.json');

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DATA_FILE)) {
    const initialData: BookingsData = { bookings: [], blockedSlots: [] };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2), 'utf-8');
  }

  // Middleware
  app.use(express.json());

  // Helper to read database
  const readDb = (): BookingsData => {
    try {
      const content = fs.readFileSync(DATA_FILE, 'utf-8');
      return JSON.parse(content) as BookingsData;
    } catch (e) {
      console.error("Error reading database:", e);
      return { bookings: [], blockedSlots: [] };
    }
  };

  // Helper to write database
  const writeDb = (data: BookingsData) => {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf-8');
    } catch (e) {
      console.error("Error writing database:", e);
    }
  };

  // Time conversion helper (converts HH:MM to minutes from midnight)
  const timeToMinutes = (timeStr: string): number => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };

  // Overlap verification helper
  // Returns true if slot 1 overlaps with slot 2
  const isOverlapping = (
    date1: string,
    time1: string,
    dur1: number,
    date2: string,
    time2: string,
    dur2: number
  ): boolean => {
    if (date1 !== date2) return false;
    const start1 = timeToMinutes(time1);
    const end1 = start1 + dur1;
    const start2 = timeToMinutes(time2);
    const end2 = start2 + dur2;
    return start1 < end2 && start2 < end1;
  };

  // ----- API Endpoints -----

  // GET: Fetch all active bookings and blocked slots
  app.get('/api/data', (req, res) => {
    const data = readDb();
    res.json(data);
  });

  // POST: Create a new booking with overlap prevention
  app.post('/api/bookings', (req, res) => {
    const { clientName, clientPhone, serviceId, serviceName, duration, date, time, notes, price } = req.body;

    if (!clientName || !clientPhone || !serviceId || !date || !time || !duration) {
      return res.status(400).json({
        success: false,
        message: 'Por favor, preencha todos os campos obrigatórios (Nome, Telefone, Serviço, Data e Horário).'
      });
    }

    // Standard sanity checks
    const dbData = readDb();

    // 1. Check clash with existing active confirmed bookings
    const activeBookings = dbData.bookings.filter(b => b.status === 'confirmed');
    const hasBookingOverlap = activeBookings.some(existing => 
      isOverlapping(existing.date, existing.time, existing.duration, date, time, Number(duration))
    );

    if (hasBookingOverlap) {
      return res.status(409).json({
        success: false,
        message: 'Desculpe, este horário já foi agendado por outro cliente. Por favor, escolha outro período ou dia.'
      });
    }

    // 2. Check clash with blocks created by administrator
    // Treat simple blocked slot as a 60 minute block starting at specified hour
    const hasBlockOverlap = dbData.blockedSlots.some(blocked =>
      isOverlapping(blocked.date, blocked.time, 60, date, time, Number(duration))
    );

    if (hasBlockOverlap) {
      return res.status(409).json({
        success: false,
        message: 'Este horário está temporariamente indisponível para agendamento. Por favor, escolha outro período.'
      });
    }

    // 3. Create the booking
    const newBooking: Booking = {
      id: `booking_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      clientName: String(clientName).trim(),
      clientPhone: String(clientPhone).trim(),
      serviceId: String(serviceId),
      serviceName: String(serviceName),
      duration: Number(duration),
      date: String(date),
      time: String(time),
      notes: notes ? String(notes).trim() : '',
      price: Number(price || 0),
      createdAt: new Date().toISOString(),
      status: 'confirmed'
    };

    dbData.bookings.push(newBooking);
    writeDb(dbData);

    res.status(201).json({
      success: true,
      message: 'Agendamento confirmado com sucesso!',
      booking: newBooking
    });
  });

  // POST: Admin cancels a booking
  app.post('/api/bookings/cancel', (req, res) => {
    const { bookingId } = req.body;
    if (!bookingId) {
      return res.status(400).json({ success: false, message: 'ID do agendamento é obrigatório.' });
    }

    const dbData = readDb();
    const bookingIndex = dbData.bookings.findIndex(b => b.id === bookingId);

    if (bookingIndex === -1) {
      return res.status(404).json({ success: false, message: 'Agendamento não encontrado.' });
    }

    dbData.bookings[bookingIndex].status = 'cancelled';
    writeDb(dbData);

    res.json({
      success: true,
      message: 'Agendamento cancelado com sucesso.'
    });
  });

  // POST: Admin deletes/purges an appointment completely
  app.post('/api/bookings/delete', (req, res) => {
    const { bookingId } = req.body;
    if (!bookingId) {
      return res.status(400).json({ success: false, message: 'ID do agendamento é obrigatório.' });
    }

    const dbData = readDb();
    const filtered = dbData.bookings.filter(b => b.id !== bookingId);
    
    if (dbData.bookings.length === filtered.length) {
      return res.status(404).json({ success: false, message: 'Agendamento não encontrado.' });
    }

    dbData.bookings = filtered;
    writeDb(dbData);

    res.json({
      success: true,
      message: 'Agendamento excluído permanentemente.'
    });
  });

  // POST: Admin blocks a date & time slot
  app.post('/api/blocked-slots', (req, res) => {
    const { date, time, note } = req.body;
    if (!date || !time) {
      return res.status(400).json({ success: false, message: 'Data e hora são obrigatórios para bloquear.' });
    }

    const dbData = readDb();
    
    // Check if slot already exists
    const alreadyBlocked = dbData.blockedSlots.some(b => b.date === date && b.time === time);
    if (alreadyBlocked) {
      return res.status(409).json({ success: false, message: 'Este horário já está bloqueado.' });
    }

    const newBlock: BlockedSlot = {
      id: `block_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      date,
      time,
      note: note ? String(note).trim() : 'Bloqueado pelo Administrador'
    };

    dbData.blockedSlots.push(newBlock);
    writeDb(dbData);

    res.status(201).json({
      success: true,
      message: 'Horário bloqueado com sucesso.',
      blockedSlot: newBlock
    });
  });

  // POST: Admin unblocks a slot
  app.post('/api/blocked-slots/unblock', (req, res) => {
    const { blockId } = req.body;
    if (!blockId) {
      return res.status(400).json({ success: false, message: 'ID do bloqueio é obrigatório.' });
    }

    const dbData = readDb();
    const filtered = dbData.blockedSlots.filter(b => b.id !== blockId);

    if (dbData.blockedSlots.length === filtered.length) {
      return res.status(404).json({ success: false, message: 'Bloqueio não encontrado.' });
    }

    dbData.blockedSlots = filtered;
    writeDb(dbData);

    res.json({
      success: true,
      message: 'Horário desbloqueado com sucesso.'
    });
  });

  // ----- Vite Integration Middleware -----
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] running on http://localhost:${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
