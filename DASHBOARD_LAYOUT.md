# 🎨 Dashboard Visual Layout & Component Structure

## Overall Layout Structure

```
┌─────────────────────────────────────────────────────────────────┐
│                     TITAN_X DASHBOARD                            │
├──────────┬────────────────────────────────────────────────────────┤
│          │  Header: [Current Sector] • Block #XXXXXX    [Avatar]  │
│  SIDEBAR │  ─────────────────────────────────────────────────────  │
│          │                                                          │
│  [Home]  │  ┌──────────────────────────────────────────────────┐  │
│  [Ledger]│  │                                                  │  │
│ [Legion] │  │      MAIN CONTENT AREA                          │  │
│  [Pulse] │  │  (Events Grid, Leaderboard, or History)         │  │
│ [Nexus]  │  │                                                  │  │
│[Rankings]│  │                                                  │  │
│[Security]│  │                                                  │  │
│  [Vault] │  │                                                  │  │
│ [Kernel] │  │                                                  │  │
│ [Logout] │  │                                                  │  │
│          │  └──────────────────────────────────────────────────┘  │
├──────────┴────────────────────────────────────────────────────────┤
│  ● SYNCING_BLOCK_#XXXX... ● STATUS: OPERATIONAL ● SECURITY: OK   │
│                        FOOTER TICKER                               │
└────────────────────────────────────────────────────────────────────┘
```

---

## HOME ARENA - Event Grid Layout

```
┌─ EVENT GRID (Responsive: 1 col mobile → 2 col tablet → 3 col desktop) ─┐
│                                                                          │
│  ┌────────────────────┐  ┌────────────────────┐  ┌────────────────────┐
│  │ 🏷️ [TECH]         │  │ 🎵 [MUSIC]       │  │ ⚽ [SPORTS]      │
│  │                    │  │                    │  │                    │
│  │ Quantum Computing  │  │ Midnight Jazz      │  │ Inter-College      │
│  │ Expo               │  │ Symphony           │  │ Cricket            │
│  │                    │  │                    │  │                    │
│  │ JAN 28             │  │ FEB 05             │  │ FEB 12             │
│  │ NODE_ALIVE         │  │ NODE_ALIVE         │  │ NODE_ALIVE         │
│  │                    │  │                    │  │                    │
│  │ ₹0                 │  │ ₹3,500             │  │ ₹500               │
│  │        [Forge Pass]│  │        [Forge Pass]│  │        [Forge Pass]│
│  └────────────────────┘  └────────────────────┘  └────────────────────┘
│
│  ┌────────────────────┐  ┌────────────────────┐  ┌────────────────────┐
│  │ 🎨 [ARTS]        │  │ 🔧 [TECH]         │  │ 🎵 [MUSIC]       │
│  │                    │  │                    │  │                    │
│  │ Digital UI Sprint  │  │ Cyber Defense Lab  │  │ Neon Drive EDM     │
│  │                    │  │                    │  │ Night              │
│  │ ... (12 more cards in same style) ...        │
│  │                                               │
└───────────────────────────────────────────────────────────────────────┘
```

### Event Card Details

```
┌─────────────────────────────┐
│         EVENT CARD          │
├─────────────────────────────┤
│                             │
│  [CATEGORY BADGE]           │
│  Category Name              │
│                             │
│  Event Title                │
│  (Uppercase, Bold)          │
│                             │
│  DATE • NODE_ALIVE          │
│                             │
├─────────────────────────────┤
│  ₹PRICE        [FORGE PASS] │
└─────────────────────────────┘

Features:
- Glowing gradient effect top-right
- Hover: Background brightens
- Hover: Title changes to cyan
- Hover: Scale effect on button
- Interactive click area
```

---

## HISTORY LEDGER - Booking History

### When LOCKED:

```
┌────────────────────────────────────────────┐
│  IDENTITY DECRYPTION REQUIRED              │
│                                            │
│              🔒 (Red lock icon)            │
│                                            │
│  Input Login PIN to authorize decryption   │
│                                            │
│  ┌──────────────┐     ┌──────────────┐   │
│  │   ****       │     │   Auth Node  │   │
│  │ (PIN input)  │     │   (Button)   │   │
│  └──────────────┘     └──────────────┘   │
│                                            │
│  Lock animation + pulse effect             │
└────────────────────────────────────────────┘
```

### When UNLOCKED:

```
┌──────────────────────────────────────────────────────────┐
│ ✅ Handshake Verified                                    │
│ Identity sync active: [USERNAME]                         │
├──────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────┬──────────────────────────────────────┐ │
│  │              │  Event Title (Uppercase)            │ │
│  │  ┌────────┐  │  TX-XXXXXXXX • JAN 28, 2:30 PM      │ │
│  │  │ QRCode │  │                                      │ │
│  │  │        │  │                              [>]    │ │
│  │  └────────┘  │                                      │ │
│  └──────────────┴──────────────────────────────────────┘ │
│                                                          │
│  ┌──────────────┬──────────────────────────────────────┐ │
│  │              │  Event Title (Uppercase)            │ │
│  │  ┌────────┐  │  TX-XXXXXXXX • FEB 05, 5:15 PM      │ │
│  │  │ QRCode │  │                                      │ │
│  │  │        │  │                              [>]    │ │
│  │  └────────┘  │                                      │ │
│  └──────────────┴──────────────────────────────────────┘ │
│                                                          │
│  ... (more tickets in same style) ...                   │
│                                                          │
└──────────────────────────────────────────────────────────┘
```

### Ticket Detail View (On Click):

```
┌────────────────────────────────────────────┐
│ TICKET DETAILS                        [X]  │
├────────────────────────────────────────────┤
│                                            │
│ Event Title: WEB3 SUMMIT 2026              │
│ Date: MAY 02 | Category: TECH              │
│                                            │
│ ┌────────────────────────────────────────┐ │
│ │ [QR CODE - 200x200px]                  │ │
│ └────────────────────────────────────────┘ │
│                                            │
│ Ticket ID: TX-A7F2K9D5                    │
│ Transaction: 0x2F8A9E...                  │
│ Block: 9429312                            │
│ Time: FEB 01, 2026 • 14:30 IST             │
│                                            │
│ LEAD DETAILS:                              │
│ Name: John Doe                             │
│ Email: john@example.com                    │
│ Phone: +91 98765 43210                     │
│ Gender: Male                               │
│                                            │
│ SQUAD MEMBERS:                             │
│ • Alice Smith (alice@email.com)            │
│ • Bob Wilson (bob@email.com)               │
│ • Carol Davis (carol@email.com)            │
│                                            │
│ [DOWNLOAD TICKET] [SHARE] [CLOSE]          │
└────────────────────────────────────────────┘
```

---

## RANKINGS - Leaderboard Layout

### Stats Overview (4-Card Dashboard):

```
┌──────────────────────────────────────────────────────┐
│                                                      │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐    │
│  │   #2       │  │     8      │  │  ₹24,500   │    │
│  │            │  │            │  │            │    │
│  │ Rank       │  │  Tickets   │  │   Spent    │    │
│  └────────────┘  └────────────┘  └────────────┘    │
│                                                      │
│  ┌────────────┐                                      │
│  │    ⭐      │                                      │
│  │            │                                      │
│  │  Elite     │                                      │
│  └────────────┘                                      │
│                                                      │
└──────────────────────────────────────────────────────┘
```

### Global Leaderboard Table:

```
┌──────────────────────────────────────────────────────────────────┐
│ 🏆 GLOBAL LEADERBOARD                                            │
│ Top event explorers across the network                           │
├──┬─────────────────────┬──────────┬───────────┬─────────────────┤
│ #│  Commander          │ Tickets  │ Investment│ Status          │
├──┼─────────────────────┼──────────┼───────────┼─────────────────┤
│ 1│ 🤖 YourName        │    8     │ ₹24,500   │ ⭐ Legend       │
│  │ Node ID: 1          │          │           │                 │
│  │                     │          │           │                 │
├──┼─────────────────────┼──────────┼───────────┼─────────────────┤
│ 2│ 🤖 Cipher_Nova     │    6     │ ₹18,200   │ 🏆 Elite        │
│  │ Node ID: 2          │          │           │                 │
│  │                     │          │           │                 │
├──┼─────────────────────┼──────────┼───────────┼─────────────────┤
│ 3│ 🤖 Nexus_Prime     │    5     │ ₹15,400   │ 🎯 Pro          │
│  │ Node ID: 3          │          │           │                 │
│  │                     │          │           │                 │
├──┼─────────────────────┼──────────┼───────────┼─────────────────┤
│ 4│ 🤖 Quantum_Monk    │    4     │ ₹12,100   │ ⚡ Advanced     │
│  │ Node ID: 4          │          │           │                 │
│  │                     │          │           │                 │
├──┼─────────────────────┼──────────┼───────────┼─────────────────┤
│ 5│ 🤖 Pulse_Runner    │    3     │ ₹9,800    │ ✨ Veteran      │
│  │ Node ID: 5          │          │           │                 │
│  │                     │          │           │                 │
└──┴─────────────────────┴──────────┴───────────┴─────────────────┘

🎯 Keep booking to climb the rankings!
```

### Achievement Badges:

```
┌──────────────────────────────────────────────────────────────┐
│ 🏅 ACHIEVEMENT BADGES                                       │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   🎫     │  │   💰     │  │   ⚡     │  │   👥     │   │
│  │ Collector│  │Big Spender│ │SpeedDemon│  │ Squad    │   │
│  │ 5 Tickets│  │₹10K Spent │  │60s Book  │  │ Master   │   │
│  │          │  │          │  │          │  │ 4 Members│   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│                                                              │
│  Hover effects: Brightens on hover, shows tooltip           │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## BOOKING MODAL - Registration Form

```
┌───────────────────────────────────────────────────────────────────┐
│                                                          [X]       │
│ Syndicate                                                         │
│ Initialisation                                                    │
├───────────────────────────────────────────────────────────────────┤
│                                                                   │
│ LEAD COMMANDER NODE                                              │
│                                                                   │
│ ┌─────────────────────────┐  ┌──────────────────────┐           │
│ │ Full Node Name          │  │ [Gender Selection]   │           │
│ └─────────────────────────┘  └──────────────────────┘           │
│                                                                   │
│ ┌──────────────────────────────────────────────────────┐        │
│ │ Authorized Email Address                             │        │
│ └──────────────────────────────────────────────────────┘        │
│                                                                   │
│ ┌──────────────────────────────────────────────────────┐        │
│ │ DEPLOY TACTICAL SQUAD (0/4)                          │        │
│ │                                                       │        │
│ │ ┌─────────────────────┐  ┌────────────┐            │        │
│ │ │ Member Name         │  │ [Gender]   │            │        │
│ │ └─────────────────────┘  └────────────┘            │        │
│ │                                                       │        │
│ │ ┌──────────────────────────────────┐  ┌──────┐    │        │
│ │ │ Member Email                     │  │ [+]  │    │        │
│ │ └──────────────────────────────────┘  └──────┘    │        │
│ │                                                       │        │
│ │ Squad Tags: [Member1] [Member2]                    │        │
│ └──────────────────────────────────────────────────────┘        │
│                                                                   │
│ BIOMETRIC DIGITAL SIGNATURE                                      │
│ ┌──────────────────────────────────────────────────────┐        │
│ │                                                       │        │
│ │           [Canvas - Draw Here]                       │        │
│ │           (600x220 px white canvas)                  │        │
│ │                                                       │        │
│ └──────────────────────────────────────────────────────┘        │
│                                                                   │
│ ┌──────────────────────────────────────────────────────┐        │
│ │    [EXECUTE FORGE PROTOCOL]                          │        │
│ └──────────────────────────────────────────────────────┘        │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘

During Processing:
┌───────────────────────────────────────────────────────────────────┐
│                                                                   │
│                  ⚙️ (spinning)                                   │
│                                                                   │
│         FORGING IDENTITY NODE...                                │
│                                                                   │
│         (Processing animation 2.8 seconds)                       │
│                                                                   │
└───────────────────────────────────────────────────────────────────┘
```

---

## SECURITY LOGS - Watchtower

```
┌────────────────────────────────────────────────────────────┐
│ 🛡️ NEURAL SHIELD ACTIVE                                  │
│ Intercepting node collisions in Sector Omega     [Secure] │
└────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────┐
│ INTRUSION EVENT LOGS                                       │
├────────────────────────────────────────────────────────────┤
│                                                            │
│ > [14:32:15] Handshake sync: Node_847        (pulsing)   │
│ > [14:32:10] Packet Filtering: Cluster_Global            │
│ > [14:32:05] Auth Protocol: VERIFIED                     │
│ > [14:31:55] Handshake sync: Node_524                    │
│ > [14:31:50] Filtering Packet_Injection: Hub_Asia        │
│ > [14:31:45] Firewall operating at 99.8%                 │
│                                                            │
│ (Auto-refreshes every 5 seconds)                          │
│ (Logs scroll up as new ones arrive)                       │
│                                                            │
└────────────────────────────────────────────────────────────┘
```

---

## SIDEBAR NAVIGATION

```
┌──────────────────┐
│                  │
│  [T] (Titan_X)  │
│  Titan_X        │  (Logo + brand name)
│                  │
├──────────────────┤
│                  │
│ [🏠] Arena       │  ← Current: Highlighted in cyan
│ [📜] Ledger      │
│ [👥] Legion      │  ← Can click to switch sections
│ [📊] Pulse       │
│ [🌐] Nexus       │
│ [🏆] Rankings    │
│ [🛡️] Security    │
│ [🔒] Vault       │
│ [⚙️] Kernel      │
│                  │
├──────────────────┤
│                  │
│ [🔓] Logout      │  ← Red/danger action
│                  │
└──────────────────┘

On Mobile (Collapsed):
┌─────┐
│ [T] │ (Icon only, expandable)
├─────┤
│ 🏠  │
│ 📜  │
│ 👥  │
│ 📊  │
│ 🌐  │
│ 🏆  │
│ 🛡️  │
│ 🔒  │
│ ⚙️  │
│ 🔓  │
└─────┘
```

---

## Color Scheme Reference

```
Background (Dark): #010409  ████
Primary (Cyan):    #06B6D4  ████
Elite (Amber):     #F59E0B  ████
Success (Green):   #10B981  ████
Danger (Red):      #EF4444  ████
Text (Light):      #E2E8F0  ████
Accent (Gray):     #64748B  ████

Hero Gradient:     Cyan → Transparent
Elite Gradient:    Amber → Transparent
Shadow Color:      Black with 20-50% opacity
```

---

## Responsive Breakpoints

```
Mobile (< 640px):
- Sidebar: Collapsed to icons only
- Grid: 1 column (vertical stack)
- Events: Full width cards
- Leaderboard: Scrollable table

Tablet (640px - 1024px):
- Sidebar: Expandable
- Grid: 2 columns
- Events: Half-width cards
- Leaderboard: Compact view

Desktop (> 1024px):
- Sidebar: Full width (64px → 256px on hover)
- Grid: 3 columns
- Events: Standard cards
- Leaderboard: Full table

Ultra-Wide (> 1400px):
- Sidebar: Full expanded
- Grid: 4 columns
- Events: Larger cards
- Leaderboard: Extended columns
```

---

## Animation Specifications

### Entrance Animations:
- Fade-in: 500-1000ms
- Slide-up: 300-500ms
- Zoom-in: 300-500ms
- Scale: From 95% → 100%

### Hover Animations:
- Button scale: 102%
- Card brighten: +10% opacity
- Icon spin: 90 degrees
- Text color: Fade to cyan

### Interactive Animations:
- Click: Scale to 95%
- Loading: Pulse or spinner
- Success: Green flash
- Error: Red shake

### Continuous Animations:
- Marquee ticker: 35 seconds loop
- Block update: Every 5 seconds
- Security logs: Auto-refresh + scroll
- Leaderboard: Rank updates

---

This layout ensures a cohesive, professional cyberpunk-themed dashboard with all features clearly organized and easily accessible!

