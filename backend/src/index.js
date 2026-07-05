const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json()); // This allows the backend to read JSON data

// Temporary storage (we will use a database later)
let events = [];

// Booking history (in-memory, replace with DB in production)
let bookingHistory = [
  {
    id: 1,
    title: 'Quantum Computing Expo',
    date: new Date(Date.now() - 86400000 * 2).toISOString(),
    price: 0,
    ticketId: 'TX-10001',
    txHash: '0xabc123...',
    blockNumber: 9429301,
    timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
    leadDetails: { name: 'Alice', email: 'alice@email.com', phone: '1234567890', gender: 'Female', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Alice' },
    category: 'Tech',
    details: 'Booked Quantum Computing Expo.'
  },
  {
    id: 2,
    title: 'Midnight Jazz Symphony',
    date: new Date(Date.now() - 86400000 * 5).toISOString(),
    price: 3500,
    ticketId: 'TX-10002',
    txHash: '0xdef456...',
    blockNumber: 9429298,
    timestamp: new Date(Date.now() - 86400000 * 5).toISOString(),
    leadDetails: { name: 'Bob', email: 'bob@email.com', phone: '9876543210', gender: 'Male', avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Bob' },
    category: 'Music',
    details: 'Booked Midnight Jazz Symphony.'
  }
];

// Route to get all events
app.get('/api/events', (req, res) => {
  res.json(events);
});

// Route to create a new event
app.post('/api/events', (req, res) => {
  const newEvent = req.body;
  events.push(newEvent);
  console.log("New Event Created:", newEvent);
  res.status(201).json({ message: "Event created successfully!", event: newEvent });
});


// Get all booking history
app.get('/api/history', (req, res) => {
  res.json(bookingHistory);
});

// Add a new booking to history
app.post('/api/history', (req, res) => {
  const newBooking = { ...req.body, id: Date.now() };
  bookingHistory.unshift(newBooking);
  res.status(201).json({ message: 'Booking added to history', booking: newBooking });
});

// Delete a booking from history
app.delete('/api/history/:id', (req, res) => {
  const id = parseInt(req.params.id);
  bookingHistory = bookingHistory.filter(b => b.id !== id);
  res.json({ message: 'Booking deleted', id });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});