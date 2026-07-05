const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// In-memory databases
let bookings = [];
let currentBlockNumber = 9429310;

// ==================== FEATURE 4: DYNAMIC QR TOKEN STORE ====================
const QR_TOKEN_SECRET = crypto.randomBytes(32).toString('hex');
const QR_TOKEN_LIFETIME_MS = 30000; // 30 seconds
let dynamicQrTokens = {}; // { ticketId: { token, createdAt, nonce } }
let qrTokenRateLimits = {}; // { ticketId: { count, windowStart } }

// ==================== FEATURE 5: SCAN HISTORY STORE ====================
let scanHistory = []; // Array of { ticketId, scannedAt, deviceInfo, location, success, reason }

// Generate Ticket ID
function generateTicketId() {
  return `TX-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
}

// Generate Transaction Hash
function generateTxHash() {
  return `0x${Math.random().toString(16).substring(2, 64).toUpperCase()}`;
}

// ==================== INTEGRITY HASH UTILITY ====================
// Creates a SHA-256 hash of ticket core data for tamper detection
function generateIntegrityHash(ticketData) {
  const payload = JSON.stringify({
    ticketId: ticketData.ticketId,
    eventId: ticketData.event.id,
    eventTitle: ticketData.event.title,
    eventDate: ticketData.event.date,
    eventPrice: ticketData.event.price,
    leadName: ticketData.leadDetails.name,
    leadEmail: ticketData.leadDetails.email,
    blockNumber: ticketData.blockNumber,
    txHash: ticketData.txHash
  });
  return crypto.createHash('sha256').update(payload).digest('hex');
}

// ==================== EXPIRY TIME UTILITY ====================
// Calculate event end time from event date string & time. Events last ~4 hours.
function calculateExpiryTime(eventDate, eventTime) {
  const eventMonths = { 'JAN': 0, 'FEB': 1, 'MAR': 2, 'APR': 3, 'MAY': 4, 'JUN': 5, 'JUL': 6, 'AUG': 7, 'SEP': 8, 'OCT': 9, 'NOV': 10, 'DEC': 11 };
  const parts = eventDate.trim().split(' ');
  const month = eventMonths[parts[0]] !== undefined ? eventMonths[parts[0]] : 0;
  const day = parseInt(parts[1]) || 1;

  let hours = 22; // default 10 PM end
  if (eventTime) {
    const timeParts = eventTime.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (timeParts) {
      hours = parseInt(timeParts[1]);
      if (timeParts[3].toUpperCase() === 'PM' && hours !== 12) hours += 12;
      if (timeParts[3].toUpperCase() === 'AM' && hours === 12) hours = 0;
      hours += 4; // event duration ~4 hours
    }
  }
  return new Date(2026, month, day, hours, 0, 0).toISOString();
}

// ==================== EXPIRY CHECK CRON (runs every 60s) ====================
setInterval(() => {
  const now = new Date();
  bookings.forEach(booking => {
    if (booking.status === 'CONFIRMED' && booking.expiryTime) {
      if (new Date(booking.expiryTime) <= now) {
        booking.status = 'EXPIRED';
        booking.journey.stages.expired = { completed: true, timestamp: now.toISOString() };
        console.log(`⏰ Ticket ${booking.ticketId} auto-expired at ${now.toISOString()}`);
      }
    }
  });
}, 60000); // every 60 seconds

// ==================== BOOKING ROUTES ====================

// Get all bookings
app.get('/api/bookings', (req, res) => {
  res.json({
    success: true,
    count: bookings.length,
    bookings: bookings
  });
});

// Create a new booking with ticket
app.post('/api/bookings', (req, res) => {
  try {
    const {
      eventId,
      eventTitle,
      eventCategory,
      eventDate,
      eventTime,
      eventPrice,
      leadName,
      leadEmail,
      leadPhone,
      leadGender,
      leadAvatar,
      leadSignature,
      squadMembers,
      userId
    } = req.body;

    // Validation
    if (!eventTitle || !leadName || !leadEmail) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: eventTitle, leadName, leadEmail'
      });
    }

    // Generate ticket data
    const ticketId = generateTicketId();
    const txHash = generateTxHash();
    const blockNumber = currentBlockNumber++;
    const timestamp = new Date().toISOString();
    const expiryTime = calculateExpiryTime(eventDate || 'MAY 20', eventTime || '10:00 PM');

    // Create booking object
    const booking = {
      id: bookings.length + 1,
      ticketId,
      txHash,
      blockNumber,
      timestamp,
      expiryTime,
      userId,
      event: {
        id: eventId,
        title: eventTitle,
        category: eventCategory,
        date: eventDate,
        time: eventTime,
        price: eventPrice
      },
      leadDetails: {
        name: leadName,
        email: leadEmail,
        phone: leadPhone || 'N/A',
        gender: leadGender,
        avatar: leadAvatar,
        signature: leadSignature
      },
      squadMembers: squadMembers || [],
      status: 'CONFIRMED',
      // FEATURE 2: Journey lifecycle stages
      journey: {
        currentStage: 'confirmed',
        stages: {
          booked:    { completed: true, timestamp: timestamp },
          confirmed: { completed: true, timestamp: timestamp },
          attended:  { completed: false, timestamp: null },
          rewarded:  { completed: false, timestamp: null }
        }
      },
      createdAt: timestamp,
      integrityHash: null // will be set below
    };

    // FEATURE 3: Generate integrity hash after building the object
    booking.integrityHash = generateIntegrityHash(booking);

    bookings.push(booking);

    res.status(201).json({
      success: true,
      message: 'Ticket generated successfully!',
      ticket: booking
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Error creating booking: ' + error.message
    });
  }
});

// Get booking by ticket ID
app.get('/api/bookings/:ticketId', (req, res) => {
  const ticket = bookings.find(b => b.ticketId === req.params.ticketId);
  
  if (!ticket) {
    return res.status(404).json({
      success: false,
      error: 'Ticket not found'
    });
  }

  res.json({
    success: true,
    ticket
  });
});

// Get user bookings by userId
app.get('/api/user/:userId/bookings', (req, res) => {
  const userBookings = bookings.filter(b => b.userId === req.params.userId);
  
  res.json({
    success: true,
    count: userBookings.length,
    bookings: userBookings
  });
});

// Validate ticket (check if exists and is valid) — FEATURE 1: includes expiry check
app.post('/api/tickets/validate', (req, res) => {
  const { ticketId, integrityHash } = req.body;
  
  const ticket = bookings.find(b => b.ticketId === ticketId);
  
  if (!ticket) {
    return res.status(404).json({
      success: false,
      valid: false,
      error: 'Ticket not found'
    });
  }

  // FEATURE 1: Check if ticket has expired
  if (ticket.expiryTime && new Date(ticket.expiryTime) <= new Date()) {
    if (ticket.status !== 'EXPIRED') {
      ticket.status = 'EXPIRED';
      ticket.journey.stages.expired = { completed: true, timestamp: new Date().toISOString() };
    }
    return res.json({
      success: true,
      valid: false,
      reason: 'EXPIRED',
      message: 'This ticket has expired. The event has ended.',
      ticket: { ticketId: ticket.ticketId, eventTitle: ticket.event.title, status: ticket.status }
    });
  }

  // FEATURE 3: Tamper detection — verify integrity hash
  if (integrityHash) {
    const serverHash = generateIntegrityHash(ticket);
    if (integrityHash !== serverHash) {
      ticket.status = 'INVALID';
      return res.json({
        success: true,
        valid: false,
        reason: 'TAMPERED',
        message: 'Ticket data integrity check failed. This ticket has been invalidated.',
        ticket: { ticketId: ticket.ticketId, eventTitle: ticket.event.title, status: ticket.status }
      });
    }
  }

  // Check if already cancelled/invalid/used
  if (['CANCELLED', 'INVALID', 'USED'].includes(ticket.status)) {
    return res.json({
      success: true,
      valid: false,
      reason: ticket.status,
      message: ticket.status === 'USED'
        ? 'This ticket has already been scanned and used for entry.'
        : `This ticket is ${ticket.status.toLowerCase()}.`,
      ticket: { ticketId: ticket.ticketId, eventTitle: ticket.event.title, status: ticket.status }
    });
  }

  res.json({
    success: true,
    valid: true,
    ticket: {
      ticketId: ticket.ticketId,
      eventTitle: ticket.event.title,
      leadName: ticket.leadDetails.name,
      status: ticket.status,
      expiryTime: ticket.expiryTime,
      journey: ticket.journey
    }
  });
});

// FEATURE 2: Update journey stage (e.g., mark as attended)
app.post('/api/tickets/:ticketId/journey', (req, res) => {
  const { stage } = req.body; // 'attended' | 'rewarded'
  const ticket = bookings.find(b => b.ticketId === req.params.ticketId);

  if (!ticket) {
    return res.status(404).json({ success: false, error: 'Ticket not found' });
  }

  const validStages = ['attended', 'rewarded'];
  if (!validStages.includes(stage)) {
    return res.status(400).json({ success: false, error: 'Invalid stage. Use: attended, rewarded' });
  }

  // Ensure sequential progression
  if (stage === 'attended' && !ticket.journey.stages.confirmed.completed) {
    return res.status(400).json({ success: false, error: 'Ticket must be confirmed before marking as attended' });
  }
  if (stage === 'rewarded' && !ticket.journey.stages.attended.completed) {
    return res.status(400).json({ success: false, error: 'Ticket must be attended before marking as rewarded' });
  }

  ticket.journey.stages[stage] = { completed: true, timestamp: new Date().toISOString() };
  ticket.journey.currentStage = stage;

  res.json({
    success: true,
    message: `Ticket journey updated to: ${stage}`,
    journey: ticket.journey
  });
});

// FEATURE 3: Verify integrity hash endpoint
app.post('/api/tickets/:ticketId/verify-integrity', (req, res) => {
  const { clientHash } = req.body;
  const ticket = bookings.find(b => b.ticketId === req.params.ticketId);

  if (!ticket) {
    return res.status(404).json({ success: false, error: 'Ticket not found' });
  }

  const serverHash = generateIntegrityHash(ticket);
  const isValid = clientHash === serverHash;

  if (!isValid) {
    ticket.status = 'INVALID';
    return res.json({
      success: true,
      valid: false,
      reason: 'TAMPERED',
      message: 'Integrity mismatch detected. Ticket has been auto-invalidated.',
      serverHash
    });
  }

  res.json({
    success: true,
    valid: true,
    message: 'Ticket integrity verified successfully.',
    serverHash
  });
});

// Cancel booking
app.post('/api/bookings/:ticketId/cancel', (req, res) => {
  const booking = bookings.find(b => b.ticketId === req.params.ticketId);
  
  if (!booking) {
    return res.status(404).json({
      success: false,
      error: 'Ticket not found'
    });
  }

  booking.status = 'CANCELLED';
  booking.cancelledAt = new Date().toISOString();

  res.json({
    success: true,
    message: 'Ticket cancelled successfully',
    ticket: booking
  });
});

// Get block number
app.get('/api/blockchain/block', (req, res) => {
  res.json({
    success: true,
    blockNumber: currentBlockNumber
  });
});

// ==================== FEATURE 4: DYNAMIC QR TOKEN (Rotating QR Code) ====================

// Generate a time-bound dynamic QR token for a ticket
app.post('/api/tickets/:ticketId/generate-qr-token', (req, res) => {
  const { ticketId } = req.params;
  const ticket = bookings.find(b => b.ticketId === ticketId);

  if (!ticket) {
    return res.status(404).json({ success: false, error: 'Ticket not found' });
  }

  // Check ticket status
  if (['EXPIRED', 'CANCELLED', 'INVALID', 'USED'].includes(ticket.status)) {
    return res.status(400).json({
      success: false,
      error: `Cannot generate QR token for ${ticket.status.toLowerCase()} ticket`
    });
  }

  // Rate limiting: max 10 token requests per minute per ticket
  const now = Date.now();
  if (!qrTokenRateLimits[ticketId]) {
    qrTokenRateLimits[ticketId] = { count: 0, windowStart: now };
  }
  const rl = qrTokenRateLimits[ticketId];
  if (now - rl.windowStart > 60000) {
    rl.count = 0;
    rl.windowStart = now;
  }
  rl.count++;
  if (rl.count > 10) {
    return res.status(429).json({
      success: false,
      error: 'Rate limit exceeded. Suspicious activity detected. Try again later.',
      rateLimited: true
    });
  }

  // Generate token
  const nonce = crypto.randomBytes(16).toString('hex');
  const createdAt = now;
  const expiresAt = createdAt + QR_TOKEN_LIFETIME_MS;
  const payload = `${ticketId}:${nonce}:${createdAt}`;
  const signature = crypto.createHmac('sha256', QR_TOKEN_SECRET).update(payload).digest('hex');

  const token = {
    ticketId,
    nonce,
    createdAt,
    expiresAt,
    signature,
    qrValue: `TITAN:${ticketId}:${nonce}:${createdAt}:${signature.substring(0, 16)}`
  };

  dynamicQrTokens[ticketId] = token;

  res.json({
    success: true,
    token: {
      qrValue: token.qrValue,
      expiresAt: token.expiresAt,
      expiresIn: QR_TOKEN_LIFETIME_MS,
      createdAt: token.createdAt
    }
  });
});

// Validate a dynamic QR token
app.post('/api/tickets/:ticketId/validate-qr-token', (req, res) => {
  const { ticketId } = req.params;
  const { qrValue } = req.body;

  const ticket = bookings.find(b => b.ticketId === ticketId);
  if (!ticket) {
    return res.status(404).json({ success: false, error: 'Ticket not found' });
  }

  // Parse QR value
  const parts = qrValue ? qrValue.split(':') : [];
  if (parts.length < 5 || parts[0] !== 'TITAN' || parts[1] !== ticketId) {
    return res.json({ success: true, valid: false, reason: 'INVALID_FORMAT', message: 'Invalid QR code format' });
  }

  const storedToken = dynamicQrTokens[ticketId];
  if (!storedToken) {
    return res.json({ success: true, valid: false, reason: 'NO_TOKEN', message: 'No active QR token found. Token may have expired.' });
  }

  // Check expiry
  if (Date.now() > storedToken.expiresAt) {
    delete dynamicQrTokens[ticketId];
    return res.json({ success: true, valid: false, reason: 'TOKEN_EXPIRED', message: 'QR token has expired. A new one is needed.' });
  }

  // Verify signature
  const payload = `${ticketId}:${storedToken.nonce}:${storedToken.createdAt}`;
  const expectedSig = crypto.createHmac('sha256', QR_TOKEN_SECRET).update(payload).digest('hex');
  if (storedToken.signature !== expectedSig) {
    return res.json({ success: true, valid: false, reason: 'TAMPERED', message: 'QR token signature mismatch.' });
  }

  // Check ticket status
  if (ticket.status === 'USED') {
    return res.json({ success: true, valid: false, reason: 'ALREADY_USED', message: 'This ticket has already been scanned and used.' });
  }
  if (['EXPIRED', 'CANCELLED', 'INVALID'].includes(ticket.status)) {
    return res.json({ success: true, valid: false, reason: ticket.status, message: `Ticket is ${ticket.status.toLowerCase()}.` });
  }

  res.json({
    success: true,
    valid: true,
    message: 'Dynamic QR token is valid.',
    ticket: {
      ticketId: ticket.ticketId,
      eventTitle: ticket.event.title,
      leadName: ticket.leadDetails.name,
      status: ticket.status
    }
  });
});

// ==================== FEATURE 5: MULTI-SCAN PROTECTION ====================

// Scan a ticket (one-time use)
app.post('/api/tickets/:ticketId/scan', (req, res) => {
  const { ticketId } = req.params;
  const { deviceInfo, location, scannerId } = req.body;

  const ticket = bookings.find(b => b.ticketId === ticketId);
  if (!ticket) {
    const scanRecord = {
      ticketId,
      scannedAt: new Date().toISOString(),
      deviceInfo: deviceInfo || 'Unknown',
      location: location || 'Unknown',
      scannerId: scannerId || 'Unknown',
      success: false,
      reason: 'TICKET_NOT_FOUND'
    };
    scanHistory.push(scanRecord);
    return res.status(404).json({ success: false, error: 'Ticket not found', scanRecord });
  }

  // Check if already used
  if (ticket.status === 'USED') {
    const scanRecord = {
      ticketId,
      scannedAt: new Date().toISOString(),
      deviceInfo: deviceInfo || 'Unknown',
      location: location || 'Unknown',
      scannerId: scannerId || 'Unknown',
      success: false,
      reason: 'DUPLICATE_SCAN',
      originalScanTime: ticket.scannedAt
    };
    scanHistory.push(scanRecord);
    return res.json({
      success: true,
      admitted: false,
      reason: 'DUPLICATE_SCAN',
      message: '⚠️ DUPLICATE ENTRY ATTEMPT! This ticket was already scanned and used.',
      originalScanTime: ticket.scannedAt,
      scanRecord
    });
  }

  // Check other invalid statuses
  if (['EXPIRED', 'CANCELLED', 'INVALID'].includes(ticket.status)) {
    const scanRecord = {
      ticketId,
      scannedAt: new Date().toISOString(),
      deviceInfo: deviceInfo || 'Unknown',
      location: location || 'Unknown',
      scannerId: scannerId || 'Unknown',
      success: false,
      reason: ticket.status
    };
    scanHistory.push(scanRecord);
    return res.json({
      success: true,
      admitted: false,
      reason: ticket.status,
      message: `Ticket is ${ticket.status.toLowerCase()}. Entry denied.`,
      scanRecord
    });
  }

  // SUCCESS: First scan — mark as USED
  const scannedAt = new Date().toISOString();
  ticket.status = 'USED';
  ticket.scannedAt = scannedAt;
  ticket.journey.stages.attended = { completed: true, timestamp: scannedAt };
  ticket.journey.currentStage = 'attended';

  const scanRecord = {
    ticketId,
    scannedAt,
    deviceInfo: deviceInfo || 'Unknown',
    location: location || 'Unknown',
    scannerId: scannerId || 'Unknown',
    success: true,
    reason: 'ADMITTED',
    eventTitle: ticket.event.title,
    leadName: ticket.leadDetails.name
  };
  scanHistory.push(scanRecord);

  // Clean up dynamic QR token after successful scan
  delete dynamicQrTokens[ticketId];

  res.json({
    success: true,
    admitted: true,
    message: '✅ Entry granted! Welcome to the event.',
    ticket: {
      ticketId: ticket.ticketId,
      eventTitle: ticket.event.title,
      leadName: ticket.leadDetails.name,
      status: ticket.status,
      scannedAt
    },
    scanRecord
  });
});

// Get scan history for a specific ticket
app.get('/api/tickets/:ticketId/scan-history', (req, res) => {
  const { ticketId } = req.params;
  const ticketScans = scanHistory.filter(s => s.ticketId === ticketId);

  res.json({
    success: true,
    ticketId,
    totalScans: ticketScans.length,
    scans: ticketScans
  });
});

// Admin: Get all scan history
app.get('/api/admin/scans', (req, res) => {
  const duplicates = scanHistory.filter(s => s.reason === 'DUPLICATE_SCAN');

  res.json({
    success: true,
    totalScans: scanHistory.length,
    duplicateAttempts: duplicates.length,
    scans: scanHistory.sort((a, b) => new Date(b.scannedAt) - new Date(a.scannedAt)),
    summary: {
      admitted: scanHistory.filter(s => s.reason === 'ADMITTED').length,
      duplicates: duplicates.length,
      denied: scanHistory.filter(s => !s.success).length,
      total: scanHistory.length
    }
  });
});

// ==================== EVENTS ROUTES ====================

app.get('/api/events', (req, res) => {
  res.json({
    success: true,
    events: [
      { id: 1, title: "Quantum Computing Expo", date: "JAN 28", time: "10:00 AM", category: "Tech", price: 0, seats: 4 },
      { id: 2, title: "Midnight Jazz Symphony", date: "FEB 05", time: "08:00 PM", category: "Music", price: 3500, seats: 20 },
      { id: 3, title: "Inter-College Cricket", date: "FEB 12", time: "02:00 PM", category: "Sports", price: 500, seats: 150 },
      { id: 4, title: "Digital UI Sprint", date: "FEB 18", time: "03:00 PM", category: "Arts", price: 1200, seats: 15 },
      { id: 5, title: "Cyber Defense Lab", date: "FEB 22", time: "09:00 AM", category: "Tech", price: 0, seats: 8 },
      { id: 6, title: "Neon Drive EDM Night", date: "MAR 02", time: "10:00 PM", category: "Music", price: 4500, seats: 50 },
      { id: 7, title: "F1 Esports Finals", date: "MAR 10", time: "06:00 PM", category: "Sports", price: 2000, seats: 25 },
      { id: 8, title: "Holographic Art Gala", date: "MAR 15", time: "07:00 PM", category: "Arts", price: 1800, seats: 12 },
      { id: 9, title: "Neural Link Workshop", date: "MAR 22", time: "11:00 AM", category: "Tech", price: 8500, seats: 5 },
      { id: 10, title: "Midnight Metal Fest", date: "APR 05", time: "09:00 PM", category: "Music", price: 2500, seats: 100 },
      { id: 11, title: "Valorant Master Cup", date: "APR 12", time: "04:00 PM", category: "Sports", price: 800, seats: 64 },
      { id: 12, title: "Metaverse Design Lab", date: "APR 20", time: "02:00 PM", category: "Arts", price: 3000, seats: 10 },
      { id: 13, title: "Web3 Summit 2026", date: "MAY 02", time: "09:00 AM", category: "Tech", price: 5000, seats: 200 },
      { id: 14, title: "Robo-Soccer League", date: "MAY 10", time: "05:00 PM", category: "Sports", price: 300, seats: 40 },
      { id: 15, title: "Presidential Omega Gala", date: "MAY 20", time: "08:00 PM", category: "Elite", price: 15000, seats: 3 }
    ]
  });
});

// ==================== HEALTH CHECK ====================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'Backend running successfully',
    timestamp: new Date().toISOString(),
    totalBookings: bookings.length,
    currentBlock: currentBlockNumber
  });
});

app.listen(PORT, () => {
  console.log(`✅ Blockchain Ticketing Backend running on http://localhost:${PORT}`);
  console.log('📍 API Endpoints:');
  console.log('   GET  /api/events');
  console.log('   POST /api/bookings');
  console.log('   GET  /api/bookings');
  console.log('   GET  /api/user/:userId/bookings');
  console.log('   GET  /api/blockchain/block');
  console.log('   POST /api/tickets/validate         (incl. expiry + tamper check)');
  console.log('   POST /api/tickets/:ticketId/journey (update lifecycle stage)');
  console.log('   POST /api/tickets/:ticketId/verify-integrity');
  console.log('   POST /api/tickets/:ticketId/generate-qr-token  [NEW: Dynamic QR]');
  console.log('   POST /api/tickets/:ticketId/validate-qr-token  [NEW: Dynamic QR]');
  console.log('   POST /api/tickets/:ticketId/scan               [NEW: Multi-scan]');
  console.log('   GET  /api/tickets/:ticketId/scan-history        [NEW: Scan history]');
  console.log('   GET  /api/admin/scans                           [NEW: Admin scans]');
  console.log('⏰ Expiry cron running every 60s');
  console.log('🔄 Dynamic QR tokens expire every 30s');
  console.log('🛡️ Multi-scan protection active');
});
