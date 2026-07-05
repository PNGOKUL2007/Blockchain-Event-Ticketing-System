# ⚡ Quick Start - Run Everything

## 🚀 Start Both Backend & Frontend (Side-by-side)

### Option 1: Two Terminal Windows

**Terminal 1 - Backend:**
```bash
cd backend
node server.js
```

Expected:
```
✅ Blockchain Ticketing Backend running on http://localhost:5000
📍 API Endpoints:
   GET  /api/events
   POST /api/bookings
   GET  /api/bookings
   GET  /api/user/:userId/bookings
   GET  /api/blockchain/block
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

Expected:
```
▲ Next.js 15.0.0
- Local:        http://localhost:3000
```

### Open Browser:
```
http://localhost:3000
```

---

## 📋 Complete Booking Demo

### 1. **Sign Up**
- Username: `testuser`
- PIN: `1234`
- Click "Initialize"

### 2. **Book a Free Event**
- Click "Forge Pass" on "Quantum Computing Expo" (₹0)
- Fill Form:
  - Name: `John Doe`
  - Email: `john@example.com`
  - Gender: `Male`
- Draw signature on canvas
- Click "Execute Forge Protocol"

### 3. **See Ticket**
- Beautiful certificate displays automatically
- QR code visible
- Click "Print" to save as PDF

### 4. **View History**
- Click "History" tab
- Enter PIN: `1234`
- See your booked ticket
- Click on ticket to view full details again

### 5. **Check Rankings**
- Click "Rankings" tab
- See your rank (should be #1)
- Check stats: 1 ticket, ₹0 spent
- Note: Elite status unlocks at 5 bookings

### 6. **Book More Events**
- Go back to Home
- Book 4 more events to unlock Elite status ⭐
- After 5 bookings:
  - UI changes to gold/amber
  - Your badge becomes "⭐ Legend"
  - Unlock "Presidential Omega Gala"

---

## 🧪 Test All Features

### Test Elite Event with Squad
1. Book 5 events first (unlock elite)
2. Go to Home
3. Click "Forge Pass" on "Web3 Summit 2026"
4. Fill lead details
5. Add squad members:
   - Click input fields under "Deploy tactical squad"
   - Fill Member 1: Alice, alice@example.com
   - Click [+] button to add
   - Repeat for 2-4 more members
6. Draw signature
7. Submit
8. Ticket shows squad members section

---

## 📱 Access Points

| Section | URL | PIN Required |
|---------|-----|--------------|
| Home | http://localhost:3000 | ❌ No |
| Book Event | Click "Forge Pass" | ❌ No |
| History | Click "History" tab | ✅ Yes (4-digit) |
| Rankings | Click "Rankings" tab | ❌ No |

---

## 🔍 View Backend Data

### Check All Bookings (in browser console):
```javascript
fetch('http://localhost:5000/api/bookings')
  .then(r => r.json())
  .then(d => console.log(d))
```

### Check Your Bookings:
```javascript
fetch('http://localhost:5000/api/user/testuser/bookings')
  .then(r => r.json())
  .then(d => console.log(d))
```

---

## 🎫 Sample Booking Response

When you complete a booking, the backend returns:

```json
{
  "success": true,
  "message": "Ticket generated successfully!",
  "ticket": {
    "id": 1,
    "ticketId": "TX-A7F2K9D5",
    "txHash": "0x2F8A9E1B4C5D6E7F...",
    "blockNumber": 9429310,
    "timestamp": "Feb 1, 2026 2:30 PM",
    "userId": "testuser",
    "event": {
      "id": 1,
      "title": "Quantum Computing Expo",
      "category": "Tech",
      "date": "JAN 28",
      "price": 0
    },
    "leadDetails": {
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "",
      "gender": "Male",
      "avatar": "https://api.dicebear.com/7.x/bottts/svg?seed=JohnDoe0.123",
      "signature": "data:image/png;base64,iVBORw0KGgoAAAANS..."
    },
    "squadMembers": [],
    "status": "CONFIRMED",
    "createdAt": "2026-02-01T14:30:00.000Z"
  }
}
```

---

## 🎨 Beautiful Features You'll See

### Booking Form:
- ✨ Smooth modal with gradient background
- 📝 Input fields with glow on focus
- 👥 Squad member management
- ✍️ Canvas signature drawing
- ✅ Form validation

### Ticket Certificate:
- 🎖️ Certificate-style layout
- ✓ Blockchain verified badge
- 🔲 QR code (scannable with phone)
- 📋 All blockchain data
- 👤 Lead passenger details with avatar
- 👫 Squad members section
- 🖨️ Print to PDF functionality
- 📤 Share options

### Dashboard:
- 🏠 Home with 15 event cards
- 📜 PIN-protected history
- 🏆 Live leaderboard
- ⭐ Elite status visual feedback
- 🔄 Real-time block updates

---

## ⚙️ What's Happening Behind the Scenes

### When You Book:
1. **Frontend** collects form data + signature
2. **Frontend** validates all fields
3. **Frontend** sends POST to backend
4. **Backend** receives request
5. **Backend** generates:
   - Unique Ticket ID (TX-XXXXX)
   - Transaction Hash (0x...)
   - Block Number (9429310++)
   - Timestamp
6. **Backend** stores booking in database
7. **Backend** returns complete ticket
8. **Frontend** receives response
9. **Frontend** saves to localStorage
10. **Frontend** shows beautiful certificate

### Ticket Contents:
- Event details
- Blockchain verification data
- Lead passenger info
- Digital signature (canvas drawing)
- Squad members (if any)
- QR code for scanning
- Print-friendly layout

---

## 💡 Pro Tips

1. **Test QR Code**: 
   - Print ticket
   - Scan QR with phone camera
   - Should show ticket ID

2. **Share Ticket**:
   - Click "Share" button
   - Works on mobile
   - Shares to social/email

3. **Check Console Logs**:
   - Open DevTools (F12)
   - Console tab
   - See booking data in real-time

4. **Print to PDF**:
   - Click "Print Ticket"
   - Choose "Save as PDF"
   - Share or archive

5. **Clear Data**:
   - Right-click → Inspect
   - Application tab → LocalStorage
   - Delete entries to reset

---

## 📊 15 Events Available to Book

| # | Event | Price | Seats | Category |
|---|---|---|---|---|
| 1 | Quantum Computing Expo | ₹0 | 4 | Tech |
| 2 | Midnight Jazz Symphony | ₹3,500 | 20 | Music |
| 3 | Inter-College Cricket | ₹500 | 150 | Sports |
| 4 | Digital UI Sprint | ₹1,200 | 15 | Arts |
| 5 | Cyber Defense Lab | ₹0 | 8 | Tech |
| 6 | Neon Drive EDM Night | ₹4,500 | 50 | Music |
| 7 | F1 Esports Finals | ₹2,000 | 25 | Sports |
| 8 | Holographic Art Gala | ₹1,800 | 12 | Arts |
| 9 | Neural Link Workshop | ₹8,500 | 5 | Tech |
| 10 | Midnight Metal Fest | ₹2,500 | 100 | Music |
| 11 | Valorant Master Cup | ₹800 | 64 | Sports |
| 12 | Metaverse Design Lab | ₹3,000 | 10 | Arts |
| 13 | Web3 Summit 2026 | ₹5,000 | 200 | Tech |
| 14 | Robo-Soccer League | ₹300 | 40 | Sports |
| 15 | Presidential Omega Gala | ₹15,000 | 3 | Elite |

---

## 🎯 Achievement Milestones

| Milestone | Requirement | Unlock |
|-----------|-------------|--------|
| Collector 🎫 | 5+ tickets | Badge |
| Big Spender 💰 | ₹10K+ spent | Badge |
| Speed Demon ⚡ | Book in 60s | Badge |
| Squad Master 👥 | 4 members | Badge |
| **Elite Status** ⭐ | **5+ bookings** | **Gold UI + Legend Badge** |

---

## 🔧 Troubleshooting Quick Fixes

**"Cannot POST /api/bookings"**
```
→ Start backend: cd backend && node server.js
```

**"Frontend not showing"**
```
→ Start frontend: cd frontend && npm run dev
```

**"Ticket not appearing"**
```
→ Check browser console (F12)
→ Check backend logs
→ Make sure both are running
```

**"History empty after refresh"**
```
→ Data is stored in localStorage
→ Check: F12 → Application → LocalStorage
```

---

## 📞 API Base URL

```
http://localhost:5000
```

All API calls use this base URL. If changing port, update frontend.

---

## ✅ You're All Set!

Everything is ready to go:
- ✅ Backend API with ticket generation
- ✅ Beautiful frontend booking form
- ✅ Certificate-style ticket display
- ✅ QR code generation
- ✅ Digital signature support
- ✅ Persistent data storage
- ✅ PIN-protected history
- ✅ Live leaderboard
- ✅ Elite status system
- ✅ Squad member support

**Enjoy your blockchain ticketing system!** 🚀🎉

