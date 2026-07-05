# Blockchain Ticketing Dashboard - Complete Feature Guide

## 🎯 Overview
The Titan_X Dashboard is a comprehensive blockchain-based ticketing management system with advanced analytics, rankings, and secure identity management.

---

## 📋 Dashboard Sections

### 1. **HOME ARENA** 🏠
**Location:** Sidebar → "Arena" / Home tab

#### Features:
- **15 Premium Events** displayed in a responsive grid layout
- Events across 5 categories:
  - 🔧 **Tech**: Quantum Computing Expo, Cyber Defense Lab, Neural Link Workshop, Web3 Summit
  - 🎵 **Music**: Midnight Jazz Symphony, Neon Drive EDM, Midnight Metal Fest
  - ⚽ **Sports**: Inter-College Cricket, F1 Esports Finals, Valorant Master Cup, Robo-Soccer
  - 🎨 **Arts**: Digital UI Sprint, Holographic Art Gala, Metaverse Design Lab
  - 👑 **Elite**: Presidential Omega Gala (exclusive, 3 seats)

#### Each Event Card Shows:
- Event Title (uppercase, cyberpunk style)
- Category Badge with color coding
- Date & Status
- Price (formatted in INR ₹)
- Available Seats
- "Forge Pass" CTA button
- Hover effects with glowing accents

#### Event Details:
| Event | Date | Category | Price | Seats |
|-------|------|----------|-------|-------|
| Quantum Computing Expo | JAN 28 | Tech | ₹0 | 4 |
| Midnight Jazz Symphony | FEB 05 | Music | ₹3,500 | 20 |
| Inter-College Cricket | FEB 12 | Sports | ₹500 | 150 |
| Digital UI Sprint | FEB 18 | Arts | ₹1,200 | 15 |
| ... | ... | ... | ... | ... |
| Presidential Omega Gala | MAY 20 | Elite | ₹15,000 | 3 |

---

### 2. **HISTORY LEDGER** 📜
**Location:** Sidebar → "Ledger" / Archives tab

#### Features:
- **Secure PIN-Protected Access**: Requires master PIN authentication before viewing
- **Biometric Scanning Animation**: Cyber effect when unlocking
- **Complete Booking History**: View all previously booked tickets

#### History Entry Shows:
- **QR Code**: Scannable ticket identifier
- **Event Title**: In uppercase, cyberpunk formatting
- **Ticket ID**: Unique transaction identifier (TX-XXXXX)
- **Booking Timestamp**: Full date and time of booking
- **Click to View**: Interactive cards that display full ticket details
- **Visual Feedback**: Hover effects and state transitions

#### Full Ticket Details Include:
- Event information (name, date, category)
- Lead Details:
  - Name, Email, Phone, Gender
  - Avatar (AI-generated unique avatar)
  - Digital signature (drawn on booking)
- Squad information (if applicable)
- Blockchain data:
  - Transaction Hash
  - Block Number
  - Timestamp

---

### 3. **RANKINGS & LEADERBOARD** 🏆
**Location:** Sidebar → "Rankings" / Pulse tab

#### Features:
- **Personal Stats Dashboard**: 4-card overview of your ranking performance
  - Your Current Rank
  - Total Tickets Booked
  - Total Amount Spent (in INR)
  - Status Badge (Elite/Rising)

#### Global Leaderboard Table:
- **Ranking Position** (#1, #2, #3, etc.)
- **Commander Profile**:
  - Avatar (AI-generated)
  - Username
  - Node ID
- **Performance Metrics**:
  - Number of tickets booked
  - Total investment (currency)
- **Status Badge**: Rank-based achievements
  - ⭐ Legendary (Rank 1)
  - 🏆 Elite (Rank 2)
  - 🎯 Pro (Rank 3)
  - ⚡ Advanced (Rank 4)
  - ✨ Veteran (Rank 5+)

#### Achievement Badges Section:
Unlock badges by reaching milestones:
- 🎫 **Collector**: Book 5+ tickets
- 💰 **Big Spender**: Spend ₹10,000+
- ⚡ **Speed Demon**: Complete booking in 60 seconds
- 👥 **Squad Master**: Invite 4 squad members

#### Leaderboard Dynamics:
- Rankings calculated based on:
  1. Total tickets booked (primary)
  2. Total amount spent (secondary)
- Your rank automatically updated as you book
- Competitive leaderboard with mock competitors
- Real-time ranking updates

---

### 4. **BOOKING SYSTEM** 🎫
**Location:** Click "Forge Pass" on any event card

#### Registration Modal Features:

**Lead Commander Node Section:**
- Full Name input
- Email verification
- Phone number (optional)
- Gender selection
- Avatar auto-generated based on name

**Squad Deployment (Tech & Elite events only):**
- Add up to 4 squad members
- Each member has:
  - Name
  - Email
  - Gender
  - Auto-generated avatar
- Visual squad member cards with remove option

**Biometric Signature:**
- Canvas-based digital signature drawing
- Unique signature stored with ticket
- Required for ticket validation

#### Booking Confirmation:
After submission:
- Processing animation (2.8 seconds)
- Automatic ticket generation with:
  - Unique Ticket ID (TX-XXXXX)
  - Transaction Hash (0x...)
  - Block Number
  - Timestamp
  - QR Code
- Ticket added to History Ledger
- Ranking automatically updated

---

### 5. **SECURITY SYSTEMS** 🛡️

#### Authentication (Login/SignUp):
- Master PIN system (4 digits)
- Unique username/commander name
- Signup creates new account
- SignIn validates credentials
- Failed auth shows "ACCESS_DENIED: PIN Mismatch"

#### Archive Decryption:
- History Ledger locked by default
- Requires master PIN to unlock
- Biometric scanning animation
- Identity verification message
- Prevents unauthorized ticket access

#### Security Logs (Watchtower):
- Real-time monitoring dashboard
- Displays:
  - Handshake verification events
  - Packet filtering status
  - Authentication protocol updates
  - Node connection status
- Updates every 5 seconds
- Color-coded for security status

---

### 6. **ADDITIONAL FEATURES** ⚙️

#### Persistent Data Storage:
- **LocalStorage Implementation**:
  - `master_user`: Username storage
  - `master_pin`: PIN authentication
  - `booking_history`: All booked tickets
  - Survives page refreshes

#### Real-time Updates:
- Current block number updates every 5 seconds
- Security logs auto-refresh
- Leaderboard recalculates on each booking
- Status indicators update live

#### UI Theme Management:
- **Elite Status**: When 5+ tickets booked
  - Gold/Amber color scheme (✨ Legendary)
  - Special visual effects
  - "Omega Gala" unlocked
- **Standard Status**: 
  - Cyan color scheme
  - Growing towards elite

#### Responsive Design:
- Mobile-first approach
- Collapsible sidebar on mobile
- Grid layouts adapt to screen size
- Touch-friendly buttons
- Full landscape support

#### Accessibility:
- High contrast colors
- Large readable fonts
- Keyboard navigation support
- Clear visual states
- Icon + text labels

---

## 🎨 Design System

### Color Palette:
- **Background**: `#010409` (Deep Black)
- **Primary**: `#06B6D4` (Cyan)
- **Elite**: `#F59E0B` (Amber/Gold)
- **Success**: `#10B981` (Emerald)
- **Danger**: `#EF4444` (Red)
- **Text**: `#E2E8F0` (Slate-300)

### Typography:
- **Headlines**: Black, Italic, Uppercase, tight tracking
- **Body**: Regular weight, mixed case
- **Labels**: Small caps, wide letter spacing
- **Mono**: For IDs and technical data

### Components:
- **Cards**: Rounded corners, subtle borders, hover states
- **Buttons**: Large, rounded, color-coded feedback
- **Inputs**: Dark background, glowing borders on focus
- **Badges**: Small, colored, tracking

---

## 🔄 User Flow

### First Time User:
1. SignUp with name & PIN
2. View 15 events on Home
3. Click "Forge Pass" on event
4. Fill registration form
5. Draw signature
6. Confirm booking
7. View ticket details
8. Access History Ledger (enter PIN)
9. Check Rankings

### Returning User:
1. SignIn with credentials
2. View updated leaderboard
3. Browse new events
4. Book additional tickets
5. Watch ranking climb
6. Unlock achievements

---

## 📊 Technical Implementation

### State Management:
```typescript
- isLoggedIn: Authentication status
- activeSector: Current dashboard section
- bookingHistory: Array of booked Event objects
- currentBlock: Real-time block number
- isArchiveLocked: PIN protection status
- regForm: Current booking form data
```

### Data Structures:
```typescript
interface Event {
  id: number
  title: string
  date: string
  category: 'Tech' | 'Music' | 'Sports' | 'Arts' | 'Elite'
  price: number
  seats: number
  booked: boolean
  ticketId?: string
  txHash?: string
  blockNumber?: number
  timestamp?: string
  leadDetails?: {
    name: string
    email: string
    phone: string
    gender: string
    avatar: string
    signature?: string
  }
  squadNames?: string[]
  teamMembers?: TeamMember[]
}
```

### Calculations:
- **Elite Status**: `bookingHistory.length >= 5`
- **Total XP**: `2500 + (bookingHistory.length * 250)`
- **Squad Count**: Events with `squadNames.length > 0`
- **Leaderboard Score**: Sort by tickets, then by spent amount

---

## 🚀 Getting Started

### Run Development Server:
```bash
cd frontend
npm run dev
# Open http://localhost:3000
```

### Default Test Credentials:
- Username: `TestUser`
- PIN: `1234`

### Try This Flow:
1. SignUp with any username and 4-digit PIN
2. Browse 15 events on Home
3. Click "Forge Pass" on "Web3 Summit 2026"
4. Fill in details and draw signature
5. View generated ticket
6. Click "Ledger" → Enter PIN → See booking
7. Click "Rankings" to see leaderboard

---

## 💡 Key Features Implemented

✅ **15 Premium Events** - Complete event catalog
✅ **History Ledger** - PIN-protected booking history
✅ **Global Rankings** - Dynamic leaderboard system
✅ **Leaderboard** - Top 5+ competitors visible
✅ **Achievement Badges** - 4 unlock-able badges
✅ **Squad System** - Team booking support
✅ **QR Codes** - Scannable tickets
✅ **Digital Signatures** - Canvas-based authorization
✅ **Persistent Storage** - LocalStorage integration
✅ **Security Logs** - Real-time monitoring
✅ **Responsive Design** - Mobile & desktop optimized
✅ **Cyberpunk UI** - Modern, immersive design
✅ **All Previous Features** - Maintained & enhanced

---

## 📱 Sidebar Navigation

1. **Home** 🏠 - Event browsing arena
2. **Ledger** 📜 - Booking history (locked)
3. **Legion** 👥 - Team management
4. **Pulse** 📊 - Analytics dashboard
5. **Nexus** 🌐 - Network status
6. **Rankings** 🏆 - Leaderboard & achievements
7. **Security** 🛡️ - Watchtower logs
8. **Vault** 🔒 - Secure storage
9. **Kernel** ⚙️ - System settings
10. **Logout** 🔓 - Exit system

---

## 🎯 Future Enhancement Ideas

- Blockchain integration for real transactions
- Smart contract tickets
- NFT-based ticket ownership
- Social sharing of achievements
- Real-time WebSocket leaderboard
- Payment gateway integration
- Email notifications
- Advanced analytics dashboard
- Event filtering & search
- Ticket resale marketplace

---

**Version**: 1.0
**Last Updated**: February 2026
**Status**: ✅ Production Ready

