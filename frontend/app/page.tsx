'use client'
import React, { useEffect, useState, useRef, useMemo } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { Shield, Zap, Award, Globe, User, Database, Cpu, Activity, ChevronRight, Download, Star, Fingerprint, Users, Plus, Trash2, Search, X, Clock, BarChart3, Home, ShieldCheck, Terminal, TrendingUp, ShieldAlert, Settings, ListOrdered, AlertTriangle, Radio, Network, Target, Lock, Scan, CheckCircle, Key, LogIn, UserPlus, Ticket, DollarSign, Heart, History, PieChart, Gift } from 'lucide-react'

interface TeamMember { name: string; email: string; phone: string; gender: string; avatar: string; password?: string; college?: string; year?: string; department?: string }
interface JourneyStage { completed: boolean; timestamp: string | null }
interface TicketJourney { currentStage: string; stages: { booked: JourneyStage; confirmed: JourneyStage; attended: JourneyStage; rewarded: JourneyStage } }
interface Event { id: number; title: string; date: string; time: string; category: 'Tech' | 'Music' | 'Sports' | 'Arts' | 'Elite'; price: number; seats: number; maxMembers: number; booked: boolean; image: string; ticketId?: string; txHash?: string; blockNumber?: number; timestamp?: string; expiryTime?: string; status?: 'CONFIRMED' | 'EXPIRED' | 'CANCELLED' | 'INVALID' | 'USED'; scannedAt?: string; journey?: TicketJourney; integrityHash?: string; leadDetails?: { name: string; email: string; phone: string; gender: string; password?: string; college?: string; year?: string; department?: string; avatar: string; signature?: string }; teamMembers?: TeamMember[] }

export default function TitanX() {
  
  // --- Authentication State ---
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false)
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signup')
  const [authUsername, setAuthUsername] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [authName, setAuthName] = useState('')
  const [passwordError, setPasswordError] = useState('')

  // --- Persistent Dashboard States ---
  const [activeSector, setActiveSector] = useState<'Home' | 'Watchtower' | 'Archives' | 'Rankings' | 'Stats' | 'Profile' | 'Analytics' | 'Reviews' | 'Calendar' | 'Referral' | 'Rewards' | 'Reminders' | 'Payments' | 'Achievements'>('Home')
  const [bookingHistory, setBookingHistory] = useState<Event[]>([])
  const [currentBlock, setCurrentBlock] = useState<number>(9429310)
  
  // Feature states: Profile Page
  const [userStats, setUserStats] = useState({ totalBookings: 0, totalSpent: 0, favoriteCategory: '', joinDate: new Date().toLocaleDateString() })
  
  // Feature states: Analytics & Statistics
  const [bookingStats, setBookingStats] = useState({ monthlyBookings: [5, 8, 12, 7, 15, 10], categories: { Tech: 0, Music: 0, Sports: 0, Arts: 0, Elite: 0 } })
  
  // Feature states: Reviews & Ratings
  const [reviews, setReviews] = useState<{ eventId: number; rating: number; comment: string; reviewer: string }[]>([])
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' })
  const [hoverRating, setHoverRating] = useState<number>(0)
  
  // Feature states: Calendar
  const [selectedMonth, setSelectedMonth] = useState(new Date())
  
  // Feature states: Referral System
  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    let code = ''
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return code
  }
  const [referralCode, setReferralCode] = useState(generateCode())
  const [referrals, setReferrals] = useState(0)
  const [referralRewards, setReferralRewards] = useState(0)
  
  // Feature states: Achievement Notifications
  const [achievements, setAchievements] = useState<{ id: string; title: string; unlocked: boolean; date?: string; icon: string }[]>([
    { id: 'first_ticket', title: 'First Ticket', unlocked: false, icon: '🎟️' },
    { id: 'five_tickets', title: '5 Tickets Master', unlocked: false, icon: '🔥' },
    { id: 'elite_status', title: 'Elite Member', unlocked: false, icon: '👑' },
    { id: 'speedster', title: 'Speed Booker', unlocked: false, icon: '⚡' },
    { id: 'collector', title: 'Event Collector', unlocked: false, icon: '🏆' }
  ])
  
  // Feature states: Booking Reminders
  const [reminders, setReminders] = useState<{ eventId: number; eventName: string; date: string; reminderSet: boolean }[]>([])
  
  // Feature states: Payment Tracker
  const [payments, setPayments] = useState<{ date: string; eventName: string; amount: number; status: 'Completed' | 'Pending' | 'Failed' }[]>([])
  // Payment Success UI state
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false)
  
  // Feature states: Advanced Search & Filters
  const [priceRange, setPriceRange] = useState({ min: 0, max: 20000 })
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([])

  // --- Security Gate States ---
  const [isArchiveLocked, setIsArchiveLocked] = useState<boolean>(true)
  const [enteredPin, setEnteredPin] = useState<string>('')
  // --- NEW: History Lock State ---
  const [isHistoryLocked, setIsHistoryLocked] = useState<boolean>(true)
  const [enteredHistoryPin, setEnteredHistoryPin] = useState<string>('')
  const unlockHistory = () => {
    // Use same PIN as Archives for simplicity
    if (enteredHistoryPin === enteredPin && enteredPin.length === 4) {
      setIsHistoryLocked(false);
    } else {
      alert('❌ Incorrect PIN for History!');
    }
  }
  

  // --- UI Orchestration ---
  const [isProcessing, setIsProcessing] = useState<boolean>(false)
  const [regForm, setRegForm] = useState<Event | null>(null)
  const [viewTicket, setViewTicket] = useState<Event | null>(null)
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
  const ticketRef = useRef<HTMLDivElement>(null)

  // --- FEATURE 1: Self-Destructing Tickets (Expiry) ---
  const [expiryCountdowns, setExpiryCountdowns] = useState<{[key: string]: string}>({})

  // --- FEATURE 3: Screenshot Protection + Tamper Detection ---
  const [isScreenshotDetected, setIsScreenshotDetected] = useState(false)
  const [isTampered, setIsTampered] = useState(false)
  const [tamperWarning, setTamperWarning] = useState('')
  const [qrBlurred, setQrBlurred] = useState(false)
  // Permanently disabled QR codes (ticket IDs whose QR was destroyed by screenshot)
  const [qrDisabledTickets, setQrDisabledTickets] = useState<Set<string>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('qr_disabled_tickets')
      return saved ? new Set(JSON.parse(saved)) : new Set()
    }
    return new Set()
  })
  
  const [showProfile, setShowProfile] = useState<boolean>(false)
  const [authEmail, setAuthEmail] = useState<string>('')
  const [authPasswordProfile, setAuthPasswordProfile] = useState<string>('')
  const [authGender, setAuthGender] = useState<string>('')
  const [authCollege, setAuthCollege] = useState<string>('')
  const [authYear, setAuthYear] = useState<string>('')
  const [authDepartment, setAuthDepartment] = useState<string>('')

  // --- FEATURE 4: Dynamic Rotating QR Code ---
  const [dynamicQrValue, setDynamicQrValue] = useState<string>('')
  const [qrRefreshCountdown, setQrRefreshCountdown] = useState<number>(30)
  const [qrTokenExpiresAt, setQrTokenExpiresAt] = useState<number>(0)
  const [qrRateLimited, setQrRateLimited] = useState<boolean>(false)
  const qrRefreshIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const qrCountdownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  // --- FEATURE 5: Multi-Scan Protection ---
  const [scanResult, setScanResult] = useState<{ success: boolean; admitted?: boolean; message: string; reason?: string } | null>(null)
  const [isScanning, setIsScanning] = useState<boolean>(false)
  const [scanHistory, setScanHistory] = useState<{ ticketId: string; scannedAt: string; success: boolean; reason: string; eventTitle?: string }[]>([])
  const [adminScanSummary, setAdminScanSummary] = useState<{ admitted: number; duplicates: number; denied: number; total: number } | null>(null)

  const validatePassword = (pwd: string) => {
    const hasLower = /[a-z]/.test(pwd)
    const hasUpper = /[A-Z]/.test(pwd)
    const hasNumber = /[0-9]/.test(pwd)
    const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(pwd)
    
    if (!hasLower) return 'Password must contain lowercase letters'
    if (!hasUpper) return 'Password must contain uppercase letters'
    if (!hasNumber) return 'Password must contain numbers'
    if (!hasSpecial) return 'Password must contain special characters'
    if (pwd.length < 8) return 'Password must be at least 8 characters'
    return ''
  }

  useEffect(() => {
    const name = localStorage.getItem('authName') || ''
    const username = localStorage.getItem('authUsername') || ''
    const password = localStorage.getItem('authPassword') || ''
    const email = localStorage.getItem('authEmail') || ''
    const gender = localStorage.getItem('authGender') || ''
    const college = localStorage.getItem('authCollege') || ''
    const year = localStorage.getItem('authYear') || ''
    const dept = localStorage.getItem('authDepartment') || ''
    if (name) setAuthName(name)
    if (username) setAuthUsername(username)
    if (password) setAuthPassword(password)
    if (email) setAuthEmail(email)
    if (gender) setAuthGender(gender)
    if (college) setAuthCollege(college)
    if (year) setAuthYear(year)
    if (dept) setAuthDepartment(dept)
  }, [])

  // --- Registration states (Fresh) ---
  const [rName, setRName] = useState<string>(''); const [rEmail, setREmail] = useState<string>('')
  const [rPhone, setRPhone] = useState<string>(''); const [rGender, setRGender] = useState<string>('')
  const [rPassword, setRPassword] = useState<string>(''); const [rCollege, setRCollege] = useState<string>('')
  const [rYear, setRYear] = useState<string>(''); const [rDepartment, setRDepartment] = useState<string>('')
  const [mName, setMName] = useState<string>(''); const [mEmail, setMEmail] = useState<string>('')
  const [mGender, setMGender] = useState<string>(''); const [tempSquad, setTempSquad] = useState<TeamMember[]>([])
  const [mPhone, setMPhone] = useState<string>(''); const [mPassword, setMPassword] = useState<string>('')
  const [mCollege, setMCollege] = useState<string>(''); const [mYear, setMYear] = useState<string>('')
  const [mDepartment, setMDepartment] = useState<string>('')
  const [bookingReferralCode, setBookingReferralCode] = useState<string>('')

  // --- NEW FEATURES: Search, Wishlist, Cancel, Countdown, Stats, Filtering ---
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [wishlist, setWishlist] = useState<number[]>([])
  const [selectedEventToCancel, setSelectedEventToCancel] = useState<Event | null>(null)
  const [showStats, setShowStats] = useState<boolean>(false)
  const [selectedCategory, setSelectedCategory] = useState<string>('All')
  const [hoveredEventId, setHoveredEventId] = useState<number | null>(null)

  const isElite = bookingHistory.length >= 5;
  const stats = useMemo(() => ({
    total: 104 + bookingHistory.length,
    xp: 2500 + (bookingHistory.length * 250),
    growth: [30, 45, 35, 60, 50, 75, 55, 90, 65, 100].slice(-10)
  }), [bookingHistory]);

  const categoryColors: { [key: string]: string } = {
    'Tech': 'from-blue-600 to-cyan-500',
    'Music': 'from-purple-600 to-pink-500',
    'Sports': 'from-orange-600 to-red-500',
    'Arts': 'from-indigo-600 to-purple-500',
    'Elite': 'from-yellow-500 to-amber-600'
  };

  const categoryIcons: { [key: string]: string } = {
    'Tech': '⚡',
    'Music': '🎵',
    'Sports': '⚽',
    'Arts': '🎨',
    'Elite': '👑'
  };

  const categories = ['All', 'Tech', 'Music', 'Sports', 'Arts', 'Elite'];

  const [securityLogs, setSecurityLogs] = useState<string[]>([
    "Handshake verified: Sector Alpha",
    "Filtering Packet_Injection: Hub_Asia",
    "Firewall operating at 99.8% Efficiency"
  ])

  const initialEvents: Event[] = useMemo(() => [
    { id: 1, title: "Quantum Computing Expo", date: "JAN 28", time: "10:00 AM", category: "Tech", price: 0, seats: 4, maxMembers: 1, booked: false, image: "data:image/jpeg;base64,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" },
    { id: 2, title: "Midnight Jazz Symphony", date: "FEB 05", time: "08:00 PM", category: "Music", price: 3500, seats: 20, maxMembers: 2, booked: false, image: "https://images.pexels.com/photos/8474277/pexels-photo-8474277.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&dpr=2" },
    { id: 3, title: "Inter-College Cricket", date: "FEB 12", time: "02:00 PM", category: "Sports", price: 500, seats: 150, maxMembers: 1, booked: false, image: "https://media.istockphoto.com/id/177427917/photo/close-up-of-red-cricket-ball-and-bat-sitting-on-grass.jpg?s=612x612&w=0&k=20&c=DcorerbBUeDNTfld3OclgHxCty4jih2yDCzipffX6zw=" },
    { id: 4, title: "Digital UI Sprint", date: "FEB 18", time: "03:00 PM", category: "Arts", price: 1200, seats: 15, maxMembers: 1, booked: false, image: "data:image/jpeg;base64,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" },
    { id: 5, title: "Cyber Defense Lab", date: "FEB 22", time: "09:00 AM", category: "Tech", price: 0, seats: 8, maxMembers: 2, booked: false, image: "https://images.pexels.com/photos/8399048/pexels-photo-8399048.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&dpr=2" },
    { id: 6, title: "Neon Drive EDM Night", date: "MAR 02", time: "10:00 PM", category: "Music", price: 4500, seats: 50, maxMembers: 2, booked: false, image: "https://images.pexels.com/photos/3639896/pexels-photo-3639896.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&dpr=2" },
    { id: 7, title: "F1 Esports Finals", date: "MAR 10", time: "06:00 PM", category: "Sports", price: 2000, seats: 25, maxMembers: 4, booked: false, image: "https://images.pexels.com/photos/3394650/pexels-photo-3394650.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&dpr=2" },
    { id: 8, title: "Holographic Art Gala", date: "MAR 15", time: "07:00 PM", category: "Arts", price: 1800, seats: 12, maxMembers: 1, booked: false, image: "https://images.pexels.com/photos/1226302/pexels-photo-1226302.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&dpr=2" },
    { id: 9, title: "Neural Link Workshop", date: "MAR 22", time: "11:00 AM", category: "Tech", price: 8500, seats: 5, maxMembers: 4, booked: false, image: "https://images.pexels.com/photos/13091489/pexels-photo-13091489.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&dpr=2" },
    { id: 10, title: "Midnight Metal Fest", date: "APR 05", time: "09:00 PM", category: "Music", price: 2500, seats: 100, maxMembers: 2, booked: false, image: "https://images.pexels.com/photos/2277333/pexels-photo-2277333.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&dpr=2" },
    { id: 11, title: "Valorant Master Cup", date: "APR 12", time: "04:00 PM", category: "Sports", price: 800, seats: 64, maxMembers: 5, booked: false, image: "https://images.pexels.com/photos/442576/pexels-photo-442576.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&dpr=2" },
    { id: 12, title: "Metaverse Design Lab", date: "APR 20", time: "02:00 PM", category: "Arts", price: 3000, seats: 10, maxMembers: 1, booked: false, image: "data:image/jpeg;base64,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" },
    { id: 13, title: "Web3 Summit 2026", date: "MAY 02", time: "09:00 AM", category: "Tech", price: 5000, seats: 200, maxMembers: 4, booked: false, image: "data:image/jpeg;base64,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" },
    { id: 14, title: "Robo-Soccer League", date: "MAY 10", time: "05:00 PM", category: "Sports", price: 300, seats: 40, maxMembers: 1, booked: false, image: "data:image/jpeg;base64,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" },
    { id: 15, title: "Presidential Omega Gala", date: "MAY 20", time: "08:00 PM", category: "Elite", price: 15000, seats: 3, maxMembers: 4, booked: false, image: "https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&dpr=2" },
  ], []);

  // Leaderboard data based on booking history
  const leaderboardData = useMemo(() => {
    const leaders: { name: string; tickets: number; spent: number; rank: number; badge: string; avatar: string }[] = [];
    
    // Generate mock leaderboard if no history
    if (bookingHistory.length === 0) {
      return [
        { name: "Cipher_Nova", tickets: 12, spent: 48500, rank: 1, badge: "⭐ Legendary", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=cipher" },
        { name: "Nexus_Prime", tickets: 9, spent: 32000, rank: 2, badge: "🏆 Elite", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=nexus" },
        { name: "Quantum_Monk", tickets: 8, spent: 28500, rank: 3, badge: "🎯 Pro", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=quantum" },
        { name: "Pulse_Runner", tickets: 7, spent: 18200, rank: 4, badge: "⚡ Advanced", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=pulse" },
        { name: "Titan_Legacy", tickets: 6, spent: 15400, rank: 5, badge: "✨ Veteran", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=titan" },
      ];
    }
    
    // Create leaderboard from booking history
    const userTickets = bookingHistory.length;
    const userSpent = bookingHistory.reduce((sum, b) => sum + b.price, 0);
    
    leaders.push({
      name: authName,
      tickets: userTickets,
      spent: userSpent,
      rank: 1,
      badge: isElite ? "⭐ Legend" : "🎯 Tracker",
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${authName}`
    });
    
    // Add mock competitors
    const competitors = [
      { name: "Cipher_Nova", tickets: Math.max(userTickets - 2, 5), spent: Math.max(userSpent - 5000, 25000) },
      { name: "Nexus_Prime", tickets: Math.max(userTickets - 4, 3), spent: Math.max(userSpent - 10000, 15000) },
      { name: "Quantum_Monk", tickets: Math.max(userTickets - 5, 2), spent: Math.max(userSpent - 15000, 10000) },
      { name: "Pulse_Runner", tickets: Math.max(userTickets - 6, 1), spent: Math.max(userSpent - 20000, 5000) }
    ];
    
    competitors.forEach((comp, idx) => {
      leaders.push({
        ...comp,
        rank: idx + 2,
        badge: idx === 0 ? "🏆 Elite" : idx === 1 ? "⚡ Advanced" : "✨ Veteran",
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${comp.name}`
      });
    });
    
    return leaders.sort((a, b) => b.tickets - a.tickets || b.spent - a.spent);
  }, [bookingHistory, authName, isElite]);

  useEffect(() => {
    const savedHistory = localStorage.getItem('booking_history')
    if (savedHistory) setBookingHistory(JSON.parse(savedHistory))
    
    // Load wishlist from localStorage
    const savedWishlist = localStorage.getItem('user_wishlist')
    if (savedWishlist) setWishlist(JSON.parse(savedWishlist))
    
    const timer = setInterval(() => {
      setCurrentBlock(p => p + 1)
      const logs = [
        `[${new Date().toLocaleTimeString()}] Handshake sync: Node_${Math.floor(Math.random()*999)}`,
        `[${new Date().toLocaleTimeString()}] Packet Filtering: Cluster_Global`,
        `[${new Date().toLocaleTimeString()}] Auth Protocol: VERIFIED`
      ]
      setSecurityLogs(prev => [logs[Math.floor(Math.random()*logs.length)], ...prev].slice(0, 10))
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  // Save wishlist to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('user_wishlist', JSON.stringify(wishlist))
  }, [wishlist])

  // Calculate filtered events based on search and category
  useEffect(() => {
    const filtered = initialEvents.filter(event => {
      const categoryMatch = selectedCategory === 'All' || event.category === selectedCategory
      const searchMatch = event.title.toLowerCase().includes(searchQuery.toLowerCase())
      return categoryMatch && searchMatch
    })
    setFilteredEvents(filtered)
  }, [selectedCategory, searchQuery, initialEvents])

  // ========================= FEATURE 1: EXPIRY COUNTDOWN TIMER =========================
  // Updates every second for all bookings with an expiryTime
  useEffect(() => {
    const interval = setInterval(() => {
      const countdowns: {[key: string]: string} = {}
      const now = new Date().getTime()
      const updatedHistory = bookingHistory.map(b => {
        if (b.expiryTime) {
          const expiry = new Date(b.expiryTime).getTime()
          const diff = expiry - now
          if (diff <= 0) {
            countdowns[b.ticketId!] = 'EXPIRED'
            if (b.status !== 'EXPIRED') return { ...b, status: 'EXPIRED' as const }
          } else {
            const days = Math.floor(diff / (1000 * 60 * 60 * 24))
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
            const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
            const secs = Math.floor((diff % (1000 * 60)) / 1000)
            countdowns[b.ticketId!] = `${days}d ${hours}h ${mins}m ${secs}s`
          }
        }
        return b
      })
      setExpiryCountdowns(countdowns)
      // Update expired tickets in state
      const hasChanged = updatedHistory.some((b, i) => b.status !== bookingHistory[i]?.status)
      if (hasChanged) {
        setBookingHistory(updatedHistory)
        localStorage.setItem('booking_history', JSON.stringify(updatedHistory))
      }
    }, 1000)
    return () => clearInterval(interval)
  }, [bookingHistory])

  // Helper: permanently disable QR for a ticket
  const permanentlyDisableQR = (ticketId: string) => {
    setQrDisabledTickets(prev => {
      const next = new Set(prev)
      next.add(ticketId)
      localStorage.setItem('qr_disabled_tickets', JSON.stringify([...next]))
      return next
    })
    // Also mark ticket as INVALID in booking history
    setBookingHistory(prev => {
      const updated = prev.map(b => b.ticketId === ticketId ? { ...b, status: 'INVALID' as const } : b)
      localStorage.setItem('booking_history', JSON.stringify(updated))
      return updated
    })
  }

  // ========================= FEATURE 3A: SCREENSHOT PROTECTION =========================
  useEffect(() => {
    if (!viewTicket) {
      setIsScreenshotDetected(false)
      setQrBlurred(false)
      return
    }

    // Check if QR already permanently disabled for this ticket
    if (viewTicket.ticketId && qrDisabledTickets.has(viewTicket.ticketId)) {
      setQrBlurred(true)
    }

    const triggerScreenshotProtection = () => {
      setIsScreenshotDetected(true)
      setQrBlurred(true)
      // PERMANENTLY destroy the QR — it will never come back
      if (viewTicket.ticketId) {
        permanentlyDisableQR(viewTicket.ticketId)
      }
    }

    // Detect visibility change (tab switch / screenshot attempt on mobile)
    const handleVisibilityChange = () => {
      if (document.hidden && viewTicket) {
        triggerScreenshotProtection()
      }
    }

    // Detect keyboard shortcuts for screenshots
    const handleKeyDown = (e: KeyboardEvent) => {
      // PrintScreen key
      if (e.key === 'PrintScreen') {
        e.preventDefault()
        triggerScreenshotProtection()
      }
      // Ctrl+Shift+I (DevTools), Ctrl+Shift+J (Console), Ctrl+U (View Source), F12
      if ((e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'J' || e.key === 'j')) ||
          (e.ctrlKey && (e.key === 'U' || e.key === 'u')) ||
          (e.ctrlKey && e.shiftKey && (e.key === 'C' || e.key === 'c')) ||
          e.key === 'F12') {
        e.preventDefault()
        triggerScreenshotProtection()
      }
    }

    // Detect DevTools by resize (classic detection heuristic)
    let devToolsOpen = false
    const checkDevTools = () => {
      const widthThreshold = window.outerWidth - window.innerWidth > 160
      const heightThreshold = window.outerHeight - window.innerHeight > 160
      if ((widthThreshold || heightThreshold) && !devToolsOpen) {
        devToolsOpen = true
        triggerScreenshotProtection()
      } else if (!widthThreshold && !heightThreshold) {
        devToolsOpen = false
      }
    }

    // Prevent right-click context menu on ticket modal
    const handleContextMenu = (e: MouseEvent) => {
      if (viewTicket) {
        e.preventDefault()
        setIsScreenshotDetected(true)
        setTimeout(() => setIsScreenshotDetected(false), 3000)
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('contextmenu', handleContextMenu)
    const devToolsInterval = setInterval(checkDevTools, 1000)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('contextmenu', handleContextMenu)
      clearInterval(devToolsInterval)
    }
  }, [viewTicket])

  // ========================= FEATURE 3B: TAMPER DETECTION (CLIENT HASH) =========================
  // SHA-256 hash on the client side using SubtleCrypto
  const generateClientHash = async (ticket: Event): Promise<string> => {
    const payload = JSON.stringify({
      ticketId: ticket.ticketId,
      eventId: ticket.id,
      eventTitle: ticket.title,
      eventDate: ticket.date,
      eventPrice: ticket.price,
      leadName: ticket.leadDetails?.name,
      leadEmail: ticket.leadDetails?.email,
      blockNumber: ticket.blockNumber,
      txHash: ticket.txHash
    })
    const encoder = new TextEncoder()
    const data = encoder.encode(payload)
    const hashBuffer = await crypto.subtle.digest('SHA-256', data)
    const hashArray = Array.from(new Uint8Array(hashBuffer))
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
  }

  // Verify ticket integrity against the backend
  const verifyTicketIntegrity = async (ticket: Event) => {
    if (!ticket.integrityHash || !ticket.ticketId) return true // skip if no hash
    try {
      const clientHash = await generateClientHash(ticket)
      if (clientHash !== ticket.integrityHash) {
        setIsTampered(true)
        setTamperWarning('⚠ SECURITY ALERT: Ticket data integrity compromised! This ticket may have been modified.')
        // Auto-invalidate on backend
        await fetch(`http://localhost:5000/api/tickets/${ticket.ticketId}/verify-integrity`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clientHash })
        })
        return false
      }
      setIsTampered(false)
      setTamperWarning('')
      return true
    } catch {
      return true // graceful fallback
    }
  }

  // Run tamper check whenever viewing a ticket
  useEffect(() => {
    if (viewTicket && viewTicket.integrityHash) {
      verifyTicketIntegrity(viewTicket)
    } else {
      setIsTampered(false)
      setTamperWarning('')
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewTicket])

  // ========================= FEATURE 1: Helper — get ticket status label =========================
  const getTicketStatus = (ticket: Event) => {
    if (ticket.status === 'USED') return { label: 'USED', color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/30' }
    if (ticket.status === 'EXPIRED') return { label: 'EXPIRED', color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/30' }
    if (ticket.status === 'INVALID') return { label: 'INVALID', color: 'text-orange-400', bg: 'bg-orange-500/10 border-orange-500/30' }
    if (ticket.status === 'CANCELLED') return { label: 'CANCELLED', color: 'text-gray-400', bg: 'bg-gray-500/10 border-gray-500/30' }
    return { label: 'VALID', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30' }
  }

  // --- Handlers ---
  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordError('')
    
    if (authMode === 'signup') {
      if (!authUsername.trim()) {
        alert('❌ Username is required')
        return
      }
      if (authUsername.length < 3) {
        alert('❌ Username must be at least 3 characters')
        return
      }
      const pwdError = validatePassword(authPassword)
      if (pwdError) {
        setPasswordError(pwdError)
        return
      }
      
      localStorage.setItem('authUsername', authUsername)
      localStorage.setItem('authPassword', authPassword)
      localStorage.setItem('authName', authUsername)
      setIsLoggedIn(true)
      alert('✅ Account created successfully!')
    } else {
      const storedUsername = localStorage.getItem('authUsername') || ''
      const storedPassword = localStorage.getItem('authPassword') || ''
      
      if (authUsername === storedUsername && authPassword === storedPassword) {
        setIsLoggedIn(true)
        alert('✅ Logged in successfully!')
      } else {
        alert('❌ Invalid username or password!')
      }
    }
  }

  const formatINR = (amt: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amt);

  // NEW FEATURE: Wishlist Toggle
  const toggleWishlist = (eventId: number) => {
    setWishlist(prev => 
      prev.includes(eventId) ? prev.filter(id => id !== eventId) : [...prev, eventId]
    )
  }

  // NEW FEATURE: Cancel Booking
  const handleCancelBooking = (event: Event) => {
    if (event.ticketId) {
      setBookingHistory(prev => prev.filter(e => e.ticketId !== event.ticketId))
      setSelectedEventToCancel(null)
      alert(`✅ Booking cancelled! Refund processed for ${event.title}`)
    }
  }

  // NEW FEATURE: Days Until Event
  const getDaysUntilEvent = (date: string) => {
    const eventMonths: { [key: string]: number } = { 'JAN': 0, 'FEB': 1, 'MAR': 2, 'APR': 3, 'MAY': 4 }
    const [month, day] = date.split(' ')
    const eventDate = new Date(2026, eventMonths[month], parseInt(day))
    const today = new Date(2026, 0, 1) // Current date is Feb 1, 2026
    const daysLeft = Math.ceil((eventDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    return daysLeft > 0 ? daysLeft : 'Happening Now!'
  }

  // ========================= FEATURE 4: DYNAMIC ROTATING QR CODE =========================
  const fetchDynamicQrToken = async (ticketId: string) => {
    try {
      const response = await fetch(`http://localhost:5000/api/tickets/${ticketId}/generate-qr-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
      const data = await response.json()
      if (data.success) {
        setDynamicQrValue(data.token.qrValue)
        setQrTokenExpiresAt(data.token.expiresAt)
        setQrRefreshCountdown(Math.floor(data.token.expiresIn / 1000))
        setQrRateLimited(false)
      } else if (data.rateLimited) {
        setQrRateLimited(true)
      }
    } catch {
      // If backend unreachable, fall back to static QR
      setDynamicQrValue('')
    }
  }

  // Start rotating QR when ticket viewer opens with a valid ticket
  useEffect(() => {
    if (!viewTicket?.ticketId) return
    const ticketId = viewTicket.ticketId
    const isTicketActive = !['EXPIRED', 'CANCELLED', 'INVALID', 'USED'].includes(viewTicket.status || '')
    const isQrDestroyed = qrDisabledTickets.has(ticketId)

    if (!isTicketActive || isQrDestroyed) {
      // Cleanup any running intervals
      if (qrRefreshIntervalRef.current) clearInterval(qrRefreshIntervalRef.current)
      if (qrCountdownIntervalRef.current) clearInterval(qrCountdownIntervalRef.current)
      setDynamicQrValue('')
      return
    }

    // Initial fetch
    fetchDynamicQrToken(ticketId)

    // Auto-refresh every 30 seconds
    qrRefreshIntervalRef.current = setInterval(() => {
      fetchDynamicQrToken(ticketId)
    }, 30000)

    // Countdown timer (updates every second)
    qrCountdownIntervalRef.current = setInterval(() => {
      setQrRefreshCountdown(prev => {
        if (prev <= 1) return 30
        return prev - 1
      })
    }, 1000)

    return () => {
      if (qrRefreshIntervalRef.current) clearInterval(qrRefreshIntervalRef.current)
      if (qrCountdownIntervalRef.current) clearInterval(qrCountdownIntervalRef.current)
      setDynamicQrValue('')
      setQrRefreshCountdown(30)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewTicket?.ticketId, viewTicket?.status])

  // ========================= FEATURE 5: MULTI-SCAN PROTECTION =========================
  const handleScanTicket = async (ticketId: string) => {
    setIsScanning(true)
    setScanResult(null)
    try {
      const response = await fetch(`http://localhost:5000/api/tickets/${ticketId}/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          deviceInfo: navigator.userAgent.substring(0, 60),
          location: 'Main Gate',
          scannerId: `SCANNER-${authName}`
        })
      })
      const data = await response.json()
      if (data.admitted) {
        setScanResult({ success: true, admitted: true, message: data.message, reason: 'ADMITTED' })
        // Update local booking to USED
        setBookingHistory(prev => {
          const updated = prev.map(b => b.ticketId === ticketId ? { ...b, status: 'USED' as const, scannedAt: data.ticket.scannedAt } : b)
          localStorage.setItem('booking_history', JSON.stringify(updated))
          return updated
        })
        if (viewTicket?.ticketId === ticketId) {
          setViewTicket(prev => prev ? { ...prev, status: 'USED', scannedAt: data.ticket.scannedAt } : prev)
        }
      } else {
        setScanResult({ success: false, admitted: false, message: data.message || data.error, reason: data.reason })
      }
    } catch {
      setScanResult({ success: false, message: 'Backend unreachable. Cannot scan ticket.' })
    }
    setIsScanning(false)
  }

  const fetchScanHistory = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/admin/scans')
      const data = await response.json()
      if (data.success) {
        setScanHistory(data.scans)
        setAdminScanSummary(data.summary)
      }
    } catch {
      // Silently fail
    }
  }

  const handleForge = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsProcessing(true)
    
    try {
      const sig = ''
      
      // Call backend API to create booking
      const response = await fetch('http://localhost:5000/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          eventId: regForm?.id,
          eventTitle: regForm?.title,
          eventCategory: regForm?.category,
          eventDate: regForm?.date,
          eventTime: regForm?.time,
          eventPrice: regForm?.price,
          leadName: rName,
          leadEmail: rEmail,
          leadPhone: rPhone,
          leadGender: rGender,
          leadPassword: rPassword,
          leadCollege: rCollege,
          leadYear: rYear,
          leadDepartment: rDepartment,
          leadAvatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${rName}${Math.random()}`,
          leadSignature: sig,
          squadMembers: tempSquad,
          userId: authName
        })
      })

      if (!response.ok) {
        throw new Error('Failed to create booking')
      }

      const data = await response.json()
      const ticket = data.ticket

      // Create event object matching our interface
      const newPass: Event = {
        ...regForm!,
        booked: true,
        ticketId: ticket.ticketId,
        txHash: ticket.txHash,
        blockNumber: ticket.blockNumber,
        timestamp: ticket.timestamp,
        expiryTime: ticket.expiryTime,
        status: ticket.status || 'CONFIRMED',
        journey: ticket.journey,
        integrityHash: ticket.integrityHash,
        leadDetails: {
          name: rName,
          email: rEmail,
          phone: rPhone,
          gender: rGender,
          password: rPassword,
          college: rCollege,
          year: rYear,
          department: rDepartment,
          avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${rName}${Math.random()}`,
          signature: sig
        },

        teamMembers: tempSquad
      }

      const updated = [newPass, ...bookingHistory]
      setBookingHistory(updated)
      localStorage.setItem('booking_history', JSON.stringify(updated))
      
      // Show ticket
      setViewTicket(newPass)
      setIsProcessing(false)
      setRegForm(null)
      setRName('')
      setREmail('')
      setRPhone('')
      setRGender('')
      setRPassword('')
      setBookingReferralCode('')
      setRCollege('')
      setRYear('')
      setRDepartment('')
      setTempSquad([])


    } catch (error) {
      console.error('Booking error:', error)
      alert('Error creating booking. Make sure backend is running on http://localhost:5000')
      setIsProcessing(false)
    }
  }

  const addSquadMember = () => {
    if (mName && mEmail && tempSquad.length < 4) {
      const avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${mName}${Math.random()}`
      setTempSquad([...tempSquad, { name: mName, email: mEmail, phone: mPhone, gender: mGender, avatar, password: mPassword, college: mCollege, year: mYear, department: mDepartment }]);
      setMName(''); setMEmail(''); setMGender(''); setMPhone(''); setMPassword(''); setMCollege(''); setMYear(''); setMDepartment('');
    }
  };

  const unlockArchives = () => {
    const storedPin = localStorage.getItem('master_pin')
    if (enteredPin === storedPin) {
      setIsArchiveLocked(false);
    } else {
      alert("UNAUTHORIZED_ACCESS: Handshake Failed");
      setEnteredPin('');
    }
  };

  // --- 1. AUTHENTICATION LANDING ---
  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-[#010409] flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-white/5 border border-white/10 p-12 rounded-[4rem] text-center space-y-10 shadow-2xl animate-in fade-in duration-500">
           <div className="w-20 h-20 bg-cyan-600 rounded-3xl mx-auto flex items-center justify-center shadow-2xl rotate-12"><Shield size={40} className="text-white"/></div>
           <div className="space-y-2">
             <h2 className="text-4xl font-black text-white italic uppercase tracking-tighter leading-none">Titan_X Login</h2>
             <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Sovereign Identity Synchronizer</p>
           </div>
           
           <div className="flex bg-black/40 p-1.5 rounded-2xl border border-white/5">
              <button onClick={() => setAuthMode('signup')} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${authMode === 'signup' ? 'bg-white text-black' : 'text-slate-500'}`}>Sign Up</button>
              <button onClick={() => setAuthMode('signin')} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${authMode === 'signin' ? 'bg-white text-black' : 'text-slate-500'}`}>Sign In</button>
           </div>

           <form onSubmit={handleAuth} className="space-y-6 text-left">
              <div className="space-y-2">
                <label className="text-[8px] text-slate-600 font-black uppercase ml-2">Username</label>
                <input required value={authUsername} onChange={(e)=>setAuthUsername(e.target.value)} placeholder="Enter your username" className="w-full bg-black/60 border border-white/10 p-6 rounded-2xl text-white font-bold outline-none focus:border-cyan-500 transition-all"/>
              </div>
              <div className="space-y-2">
                <label className="text-[8px] text-slate-600 font-black uppercase ml-2">Password</label>
                <input required type="password" value={authPassword} onChange={(e)=>{setAuthPassword(e.target.value); if(authMode === 'signup') setPasswordError(validatePassword(e.target.value))}} placeholder="Enter your password" className={`w-full bg-black/60 border-2 p-6 rounded-2xl text-white font-bold outline-none transition-all ${ passwordError ? 'border-red-500 focus:border-red-500' : 'border-white/10 focus:border-cyan-500'}`}/>
                {passwordError && <p className="text-[8px] text-red-400 font-black uppercase ml-2">⚠️ {passwordError}</p>}
              </div>
              {authMode === 'signup' && authPassword && !passwordError && <p className="text-[8px] text-green-400 font-black uppercase ml-2">✅ Password strength: Strong</p>}
              <button type="submit" disabled={authMode === 'signup' && !!passwordError} className="w-full py-6 bg-cyan-600 text-white rounded-3xl font-black uppercase text-xs tracking-widest hover:bg-white hover:text-black transition-all shadow-2xl flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed">
                 {authMode === 'signup' ? <><UserPlus size={18}/> Create Account</> : <><LogIn size={18}/> Sign In</>}
              </button>
           </form>
        </div>
      </div>
    )
  }

  // --- 2. MAIN DASHBOARD ---
  return (
    <main className="min-h-screen bg-[#010409] text-slate-300 font-sans flex overflow-hidden">
      
      {/* SIDEBAR */}
      <aside className={`w-20 lg:w-64 border-r border-white/5 bg-black/50 backdrop-blur-3xl flex flex-col py-8 transition-all duration-1000 ${isElite ? 'border-blue-500/20 shadow-2xl' : ''}`}>
        <div className="flex items-center gap-4 px-6 mb-12">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-white text-xl shadow-2xl ${isElite ? 'bg-blue-500' : 'bg-cyan-600'}`}>T</div>
            <div className="hidden lg:block italic font-black text-xl text-white">Titan_X</div>
        </div>
        <nav className="flex-1 flex flex-col gap-1.5 w-full px-3 overflow-y-auto no-scrollbar">
          {[
            { id: 'Home' as const, icon: <Home size={18}/>, label: 'Home' },
            { id: 'Profile' as const, icon: <User size={18}/>, label: 'Profile' },
            { id: 'Archives' as const, icon: <Clock size={18}/>, label: 'History' },
            { id: 'Rankings' as const, icon: <ListOrdered size={18}/>, label: 'Rankings' },
            { id: 'Stats' as const, icon: <BarChart3 size={18}/>, label: 'Dashboard' },
            { id: 'Analytics' as const, icon: <TrendingUp size={18}/>, label: 'Analytics' },
            { id: 'Reviews' as const, icon: <Star size={18}/>, label: 'Reviews' },
            { id: 'Calendar' as const, icon: <Clock size={18}/>, label: 'Calendar' },
            { id: 'Referral' as const, icon: <Users size={18}/>, label: 'Referral' },
            { id: 'Rewards' as const, icon: <Award size={18}/>, label: 'Rewards' },
            { id: 'Reminders' as const, icon: <AlertTriangle size={18}/>, label: 'Reminders' },
            { id: 'Payments' as const, icon: <DollarSign size={18}/>, label: 'Payments' },
            { id: 'Achievements' as const, icon: <Target size={18}/>, label: 'Achievements' }
          ].map(tab => (
            <button key={tab.id} onClick={() => {setActiveSector(tab.id); if(tab.id !== 'Archives') setIsArchiveLocked(true)}} className={`flex items-center gap-4 p-3.5 rounded-xl transition-all ${activeSector === tab.id ? (isElite ? 'bg-blue-500 text-black shadow-lg' : 'bg-cyan-500 text-black shadow-lg') : 'text-slate-500 hover:text-white hover:bg-white/5'}`}>
              {tab.icon} <span className="hidden lg:block text-[9px] font-black uppercase tracking-[0.2em]">{tab.label}</span>
            </button>
          ))}
          <button onClick={()=>window.location.reload()} className="mt-10 flex items-center gap-4 p-3.5 text-red-500 hover:bg-red-500/10 rounded-xl transition-all">
            <Lock size={18}/> <span className="hidden lg:block text-[9px] font-black uppercase tracking-widest">Logout</span>
          </button>
        </nav>
      </aside>

      {/* COMMAND HUB */}
      <section className="flex-1 overflow-y-auto no-scrollbar relative flex flex-col">
        <header className="p-8 flex justify-between items-center sticky top-0 bg-[#010409]/95 backdrop-blur-xl z-40 border-b border-white/5 shadow-2xl">
           <div className="text-left">
             <h2 className="text-2xl font-black italic uppercase tracking-tighter text-white">{activeSector} <span className={isElite ? 'text-blue-500' : 'text-cyan-400'}>Operational</span></h2>
             <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mt-0.5">Secure_Node: #{currentBlock}</p>
           </div>
           <button onClick={() => setShowProfile(true)} className="w-10 h-10 rounded-full bg-slate-800 border border-white/10 overflow-hidden shadow-2xl transition-transform hover:scale-110 focus:outline-none">
             <img src={`https://api.dicebear.com/7.x/bottts/svg?seed=${authName}`} alt="Profile" />
           </button>
        </header>

        {showProfile && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black/60" onClick={() => setShowProfile(false)} />
            <div className="relative bg-slate-900 text-white rounded-xl p-6 w-full max-w-md z-50 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold">Profile</h3>
                <button onClick={() => setShowProfile(false)} className="p-2 rounded-md hover:bg-white/5"><X size={16} /></button>
              </div>
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-slate-800 overflow-hidden border border-white/10"><img src={`https://api.dicebear.com/7.x/bottts/svg?seed=${authName}`} alt="avatar" /></div>
                  <div className="flex-1 grid grid-cols-1 gap-2">
                    <input value={authName} onChange={(e) => setAuthName(e.target.value)} placeholder="Full name" className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white focus:outline-none" />
                    <input value={authEmail} onChange={(e) => setAuthEmail(e.target.value)} placeholder="Email" className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white focus:outline-none" />
                    <input value={authPasswordProfile} onChange={(e) => setAuthPasswordProfile(e.target.value)} placeholder="Password" type="password" className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white focus:outline-none" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <select value={authGender} onChange={(e) => setAuthGender(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-black">
                    <option value="">Select gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                  <input value={authCollege} onChange={(e) => setAuthCollege(e.target.value)} placeholder="College / University" className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input value={authYear} onChange={(e) => setAuthYear(e.target.value)} placeholder="Year of study" className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white" />
                  <select value={authDepartment} onChange={(e) => setAuthDepartment(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-white">
                    <option value="">Select Department</option>
                    <option>Computer Science</option>
                    <option>Information Technology</option>
                    <option>Electronics &amp; Communication</option>
                    <option>Electrical Engineering</option>
                    <option>Mechanical Engineering</option>
                    <option>Civil Engineering</option>
                    <option>Chemical Engineering</option>
                    <option>Biotechnology</option>
                    <option>Aerospace Engineering</option>
                    <option>Biomedical Engineering</option>
                    <option>Business Administration</option>
                    <option>Design</option>
                  </select>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button onClick={() => {
                    setShowProfile(false);
                    localStorage.setItem('authName', authName);
                    localStorage.setItem('authEmail', authEmail);
                    localStorage.setItem('authPasswordProfile', authPasswordProfile);
                    localStorage.setItem('authGender', authGender);
                    localStorage.setItem('authCollege', authCollege);
                    localStorage.setItem('authYear', authYear);
                    localStorage.setItem('authDepartment', authDepartment);
                  }} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white font-semibold">Update Profile</button>
                  <button onClick={() => { setShowProfile(false); }} className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded text-white">Close</button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="p-8 pb-40">
          {/* HOME SECTOR */}
          {activeSector === 'Home' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              {/* SEARCH BAR - NEW FEATURE */}
              <div className="relative mb-8">
                <Search className="absolute left-4 top-4 text-cyan-400/60" size={20} />
                <input 
                  type="text" 
                  placeholder="🔍 Search events by name or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-6 py-4 bg-white/5 border border-white/10 rounded-3xl text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none transition-all shadow-lg"
                />
              </div>

              {/* CATEGORY FILTER BUTTONS - PREMIUM UI */}
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.4em]">Explore by Category</h3>
                  <span className="text-xs font-black text-cyan-400/60 uppercase">{filteredEvents.length} Events</span>
                </div>
                <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                  {categories.map(category => (
                    <button
                      key={category}
                      onClick={() => setSelectedCategory(category)}
                      className={`group relative px-4 py-3 rounded-2xl font-black text-xs uppercase tracking-widest transition-all duration-300 border-2 overflow-hidden ${
                        selectedCategory === category
                          ? `border-${category === 'All' ? 'white' : 'white'} bg-white text-black shadow-2xl scale-105`
                          : 'border-white/10 bg-white/5 text-white hover:bg-white/10 hover:border-white/30'
                      }`}
                    >
                      <span className="relative z-10 flex items-center justify-center gap-2">
                        <span>{categoryIcons[category] || '✨'}</span>
                        <span className="hidden sm:inline">{category}</span>
                      </span>
                      {selectedCategory === category && (
                        <div className={`absolute inset-0 bg-gradient-to-r ${category !== 'All' ? categoryColors[category] : 'from-cyan-500 to-blue-500'} -z-10 group-hover:scale-110 transition-transform duration-500`}></div>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* EVENT GRID */}
              <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
               {filteredEvents.map(event => (
                 <div 
                   key={event.id} 
                   onMouseEnter={() => setHoveredEventId(event.id)}
                   onMouseLeave={() => setHoveredEventId(null)}
                   className="group bg-white/[0.02] border border-white/5 rounded-[3rem] min-h-[560px] flex flex-col overflow-hidden hover:bg-white/[0.04] transition-all relative shadow-2xl border-t-white/10 hover:shadow-2xl hover:scale-105 duration-300"
                 >
                    {/* Event Image with Gradient Overlay */}
                    <div className="h-[220px] overflow-hidden relative">
                      <img 
                        src={event.image} 
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className={`absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/60 group-hover:from-${categoryColors[event.category]?.split(' ')[0]?.split('-')[1]}/10`}></div>
                      
                      {/* Category Badge with Icon */}
                      <div className={`absolute top-4 left-4 flex items-center gap-2 text-xs font-black uppercase tracking-widest px-4 py-2 rounded-full border-2 bg-white/10 backdrop-blur-sm transition-all ${
                        selectedCategory === event.category 
                          ? `border-white bg-white/20 text-white` 
                          : 'border-white/30 text-white/70 group-hover:border-white/50'
                      }`}>
                        <span>{categoryIcons[event.category]}</span>
                        <span>{event.category}</span>
                      </div>
                      
                      {/* WISHLIST BUTTON - PREMIUM STYLE */}
                      <button 
                        onClick={() => toggleWishlist(event.id)}
                        className={`absolute top-4 right-4 p-3 rounded-full backdrop-blur-sm transition-all duration-300 ${
                          wishlist.includes(event.id)
                            ? 'bg-blue-500/80 shadow-lg shadow-blue-500/50 scale-110'
                            : 'bg-white/10 hover:bg-white/20 group-hover:scale-110'
                        }`}
                      >
                        <Star size={20} className={wishlist.includes(event.id) ? 'text-white fill-white' : 'text-white'} />
                      </button>
                    </div>
                    
                    {/* Event Content */}
                    <div className="p-8 flex flex-col flex-1 justify-between space-y-4">
                       <div className="space-y-4">
                         <h3 className={`text-2xl font-bold leading-tight group-hover:text-cyan-400 transition-colors uppercase ${
                           hoveredEventId === event.id ? 'text-cyan-400' : 'text-white'
                         }`}>{event.title}</h3>
                         
                         {/* Date & Time */}
                         <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-widest group-hover:text-slate-300 transition-colors">
                           <Clock size={12} className="text-cyan-400" />
                           <span>{event.date} • {event.time}</span>
                         </div>
                         
                         {/* Max Members */}
                         <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-widest group-hover:text-emerald-300 transition-colors">
                           <Users size={12} className="text-emerald-400" />
                           <span>Max {event.maxMembers} Member{event.maxMembers > 1 ? 's' : ''}</span>
                         </div>
                         
                         <p className="text-[8px] text-slate-500 group-hover:text-slate-400">• {event.seats} Seats Available</p>
                         
                         {/* COUNTDOWN - ENHANCED */}
                         <div className={`flex items-center gap-2 text-[9px] font-black uppercase tracking-widest px-3 py-2 rounded-lg transition-all ${
                           hoveredEventId === event.id
                             ? 'bg-blue-500/30 text-blue-300 border border-blue-400/50'
                             : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                         }`}>
                           <Clock size={12} />
                           <span>{getDaysUntilEvent(event.date)} Days</span>
                         </div>
                       </div>
                       
                       <div className="pt-6 border-t border-white/5 flex justify-between items-center">
                           <p className={`text-2xl font-black transition-colors ${
                             hoveredEventId === event.id ? 'text-cyan-400' : 'text-white'
                           }`}>{formatINR(event.price)}</p>
                           <button 
                             onClick={() => setRegForm(event)} 
                             className={`px-8 py-4 rounded-2xl font-black text-[9px] uppercase tracking-widest transition-all shadow-xl duration-300 transform ${
                               hoveredEventId === event.id 
                                 ? `scale-110 ${isElite ? 'bg-blue-500 text-black shadow-blue-500/50' : 'bg-cyan-500 text-white shadow-cyan-500/50'}` 
                                 : `${isElite ? 'bg-blue-500 text-black shadow-blue-500/30 hover:shadow-blue-500/50' : 'bg-white text-black hover:bg-cyan-500 hover:text-white shadow-cyan-500/30'}`
                             }`}
                           >
                             Forge Pass
                           </button>
                       </div>
                    </div>
                 </div>
               ))}
              {filteredEvents.length === 0 && (
                <div className="col-span-full py-20 flex flex-col items-center justify-center gap-6 bg-white/[0.02] border border-dashed border-white/10 rounded-[3rem] opacity-60 hover:opacity-80 transition-opacity">
                  <Search size={56} className="text-slate-500" />
                  <div className="text-center space-y-2">
                    <p className="text-2xl font-black text-white uppercase tracking-tighter">No Events Found</p>
                    <p className="text-xs text-slate-400 uppercase tracking-[0.2em]">Try adjusting your filters or search terms</p>
                  </div>
                </div>
              )}
            </div>
            </div>
          )}

          {activeSector === 'Watchtower' && (
             <div className="space-y-10 animate-in fade-in duration-700 text-left">
                <div className="bg-red-500/5 border border-red-500/20 p-12 rounded-[4rem] flex flex-col lg:flex-row items-center justify-between shadow-2xl animate-pulse">
                    <div className="flex items-center gap-10">
                        <ShieldAlert size={56} className="text-red-500"/>
                        <div><h4 className="text-2xl font-black text-white uppercase tracking-tighter mb-2 leading-none">Neural Shield Active</h4><p className="text-[10px] text-red-500/60 font-black uppercase tracking-[0.4em]">Intercepting node collisions in Sector Omega</p></div>
                    </div>
                    <p className="text-xs font-mono text-red-500 font-black tracking-widest mt-6 lg:mt-0 uppercase border border-red-500/20 px-6 py-2 rounded-full shadow-inner">Secure</p>
                </div>
                <div className="bg-white/5 border border-white/10 p-10 rounded-[3.5rem] h-[400px] overflow-hidden flex flex-col shadow-2xl">
                    <p className="text-[10px] font-black text-slate-500 uppercase mb-8 flex items-center gap-3 border-b border-white/5 pb-4 tracking-[0.4em]"><Terminal size={14}/> Intrusion Event Logs</p>
                    <div className="flex-1 font-mono text-[10px] text-slate-600 space-y-4 leading-relaxed overflow-y-auto no-scrollbar">
                        {securityLogs.map((log, i) => (
                          <p key={i} className={`flex gap-4 ${i === 0 ? 'text-cyan-400 animate-pulse' : ''}`}><span>{'>'}</span> <span>{log}</span></p>
                        ))}
                    </div>
                </div>

                {/* FEATURE 5: Scan History Dashboard */}
                <div className="bg-white/5 border border-white/10 p-10 rounded-[3.5rem] shadow-2xl">
                  <div className="flex items-center justify-between mb-8 border-b border-white/5 pb-4">
                    <p className="text-[10px] font-black text-slate-500 uppercase flex items-center gap-3 tracking-[0.4em]"><Scan size={14}/> Multi-Scan Protection Log</p>
                    <button onClick={fetchScanHistory} className="text-[9px] font-black text-cyan-400 uppercase tracking-widest px-4 py-2 border border-cyan-500/30 rounded-full hover:bg-cyan-500/10 transition-all">
                      Load Scans
                    </button>
                  </div>

                  {/* Summary Cards */}
                  {adminScanSummary && (
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                      <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl text-center">
                        <p className="text-2xl font-black text-emerald-400">{adminScanSummary.admitted}</p>
                        <p className="text-[8px] font-black text-emerald-400/60 uppercase tracking-wider">Admitted</p>
                      </div>
                      <div className="bg-orange-500/10 border border-orange-500/20 p-4 rounded-2xl text-center">
                        <p className="text-2xl font-black text-orange-400">{adminScanSummary.duplicates}</p>
                        <p className="text-[8px] font-black text-orange-400/60 uppercase tracking-wider">Duplicates</p>
                      </div>
                      <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-2xl text-center">
                        <p className="text-2xl font-black text-red-400">{adminScanSummary.denied}</p>
                        <p className="text-[8px] font-black text-red-400/60 uppercase tracking-wider">Denied</p>
                      </div>
                      <div className="bg-white/5 border border-white/10 p-4 rounded-2xl text-center">
                        <p className="text-2xl font-black text-white">{adminScanSummary.total}</p>
                        <p className="text-[8px] font-black text-slate-500 uppercase tracking-wider">Total Scans</p>
                      </div>
                    </div>
                  )}

                  {/* Scan History Table */}
                  {scanHistory.length > 0 ? (
                    <div className="space-y-3 max-h-[350px] overflow-y-auto no-scrollbar">
                      {scanHistory.map((scan, i) => (
                        <div key={i} className={`flex items-center justify-between p-4 rounded-2xl border ${
                          scan.reason === 'ADMITTED' ? 'bg-emerald-500/5 border-emerald-500/15' :
                          scan.reason === 'DUPLICATE_SCAN' ? 'bg-orange-500/5 border-orange-500/15' :
                          'bg-red-500/5 border-red-500/15'
                        }`}>
                          <div className="flex items-center gap-4">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              scan.reason === 'ADMITTED' ? 'bg-emerald-500/20' :
                              scan.reason === 'DUPLICATE_SCAN' ? 'bg-orange-500/20' :
                              'bg-red-500/20'
                            }`}>
                              {scan.reason === 'ADMITTED' ? <CheckCircle size={14} className="text-emerald-400" /> :
                               scan.reason === 'DUPLICATE_SCAN' ? <AlertTriangle size={14} className="text-orange-400" /> :
                               <X size={14} className="text-red-400" />}
                            </div>
                            <div>
                              <p className="text-xs font-mono font-bold text-white">{scan.ticketId}</p>
                              {scan.eventTitle && <p className="text-[9px] text-slate-500">{scan.eventTitle}</p>}
                            </div>
                          </div>
                          <div className="text-right">
                            <p className={`text-[9px] font-black uppercase tracking-wider ${
                              scan.reason === 'ADMITTED' ? 'text-emerald-400' :
                              scan.reason === 'DUPLICATE_SCAN' ? 'text-orange-400' :
                              'text-red-400'
                            }`}>{scan.reason?.replace('_', ' ')}</p>
                            <p className="text-[8px] text-slate-600">{new Date(scan.scannedAt).toLocaleString()}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 opacity-30">
                      <Scan size={48} className="mx-auto mb-4 text-slate-600" />
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-600">No scan data — Click &quot;Load Scans&quot; to fetch</p>
                    </div>
                  )}
                </div>
             </div>
          )}
          
          {activeSector === 'Archives' && (
            <div className="max-w-4xl mx-auto">
               {isArchiveLocked ? (
                  <div className="py-40 bg-white/5 border border-white/10 rounded-[4rem] text-center flex flex-col items-center gap-8 animate-in zoom-in duration-500 shadow-2xl relative overflow-hidden">
                    <div className="p-8 bg-black/40 rounded-full border border-white/5 relative z-10 shadow-2xl">
                      <Lock size={64} className="text-red-500"/>
                    </div>
                     <div className="relative z-10">
                        <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter">Identity Decryption Required</h3>
                        <p className="text-xs text-slate-500 uppercase tracking-widest mt-2 font-black italic">Input Login PIN to authorize decryption</p>
                     </div>
                     <div className="flex gap-4 relative z-10">
                        <input type="password" value={enteredPin} maxLength={4} onChange={(e)=>setEnteredPin(e.target.value)} placeholder="****" className="bg-black/60 border border-white/10 p-6 rounded-2xl text-white text-center text-3xl w-40 tracking-[0.5em] outline-none focus:border-cyan-500 transition-all shadow-inner"/>
                        <button onClick={unlockArchives} className="bg-white text-black px-10 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-cyan-500 hover:text-white transition-all shadow-xl active:scale-95">Auth node</button>
                     </div>
                  </div>
               ) : (
                  <div className="animate-in fade-in duration-1000 space-y-6">
                     <div className="bg-emerald-500/5 border border-emerald-500/10 p-10 rounded-[3rem] flex justify-between items-center mb-6 shadow-2xl text-left">
                        <div><h3 className="text-xl font-bold text-white uppercase tracking-widest">Password Verified</h3><p className="text-sm text-emerald-500/60 uppercase font-black mt-1 tracking-widest italic">Access granted: {authName}</p></div>
                        <CheckCircle size={32} className="text-emerald-500"/>
                     </div>
                     {/* Advanced History Controls */}
                     <div className="flex flex-col md:flex-row md:items-center gap-4 mb-6">
                       <input
                         className="border px-3 py-2 rounded w-full md:w-72"
                         placeholder="Search bookings..."
                         value={searchQuery}
                         onChange={e => setSearchQuery(e.target.value)}
                       />
                       <button
                         className="border px-4 py-2 rounded bg-cyan-500 text-white font-bold hover:bg-cyan-600"
                         onClick={async () => {
                           // Refetch from backend
                           const res = await fetch('http://localhost:5000/api/history');
                           const data = await res.json();
                           setBookingHistory(data);
                         }}
                       >Refresh</button>
                     </div>
                     {bookingHistory.length === 0 ? (
                       <div className="py-20 text-center opacity-20 border-2 border-dashed border-white/5 rounded-[4rem] flex flex-col items-center gap-6"><Database size={64} className="mx-auto"/><p className="uppercase tracking-[0.4em] font-black">Ledger empty</p></div>
                     ) : (
                       bookingHistory
                         .filter(b =>
                           b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           b.ticketId?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           b.leadDetails?.name?.toLowerCase().includes(searchQuery.toLowerCase())
                         )
                         .sort((a, b) => {
                           const tA = b.timestamp ? new Date(b.timestamp).getTime() : 0;
                           const tB = a.timestamp ? new Date(a.timestamp).getTime() : 0;
                           return tA - tB;
                         })
                         .map((b, i) => {
                           const bStatus = getTicketStatus(b)
                           const bCountdown = expiryCountdowns[b.ticketId!]
                           return (
                           <div key={String(b.id) + '-' + (b.ticketId || i)} className={`p-8 border rounded-[2.5rem] flex justify-between items-center hover:bg-white/5 transition-all group shadow-xl ${
                             b.status === 'EXPIRED' ? 'bg-red-500/[0.03] border-red-500/20' :
                             b.status === 'INVALID' ? 'bg-orange-500/[0.03] border-orange-500/20' :
                             'bg-white/[0.02] border-white/5'
                           }`}>
                             <div className="flex gap-10 items-center text-left flex-1 cursor-pointer" onClick={() => setViewTicket(b)}>
                               <div className={`w-20 h-20 bg-white p-3 rounded-[2rem] shadow-2xl group-hover:rotate-6 transition-transform relative ${b.status === 'EXPIRED' || (b.ticketId && qrDisabledTickets.has(b.ticketId)) ? 'opacity-40 grayscale' : ''}`}>
                                 {b.ticketId && qrDisabledTickets.has(b.ticketId) ? (
                                   <div className="w-full h-full flex items-center justify-center bg-red-100 rounded-xl">
                                     <ShieldAlert size={28} className="text-red-500" />
                                   </div>
                                 ) : (
                                   <QRCodeSVG value={b.ticketId!} size={56}/>
                                 )}
                                 {b.status === 'EXPIRED' && (
                                   <div className="absolute inset-0 flex items-center justify-center bg-red-500/20 rounded-[2rem]">
                                     <X size={36} className="text-red-500" />
                                   </div>
                                 )}
                               </div>
                               <div className="flex-1 min-w-0">
                                 <div className="flex items-center gap-3 mb-2">
                                   <h4 className={`text-2xl font-bold uppercase leading-none ${b.status === 'EXPIRED' ? 'text-slate-500 line-through' : 'text-white group-hover:text-cyan-400'}`}>{b.title}</h4>
                                   {/* Status Badge */}
                                   <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-wider border ${bStatus.bg} ${bStatus.color}`}>
                                     {bStatus.label}
                                   </span>
                                 </div>
                                 <p className="text-[10px] text-slate-500 font-mono uppercase">
                                   {b.ticketId} • {b.timestamp ? new Date(b.timestamp).toLocaleString() : 'N/A'}
                                 </p>
                                 {/* Expiry Countdown in list */}
                                 {b.expiryTime && b.status !== 'EXPIRED' && bCountdown && (
                                   <p className="text-[9px] font-mono text-cyan-400/70 mt-1 flex items-center gap-1">
                                     <Clock size={10} /> Self-destructs in: {bCountdown}
                                   </p>
                                 )}
                                 {b.status === 'EXPIRED' && (
                                   <p className="text-[9px] font-mono text-red-400/70 mt-1">⏰ Self-destruct protocol activated</p>
                                 )}
                                 {/* Journey progress mini indicator */}
                                 {b.journey && (
                                   <div className="flex items-center gap-1 mt-2">
                                     {['booked','confirmed','attended','rewarded'].map((stage) => {
                                       const completed = b.journey!.stages[stage as keyof typeof b.journey.stages]?.completed
                                       return <div key={stage} className={`w-2 h-2 rounded-full ${completed ? (isElite ? 'bg-amber-500' : 'bg-cyan-500') : 'bg-white/10'}`} title={stage}></div>
                                     })}
                                     <span className="text-[7px] text-slate-600 ml-1 uppercase">{b.journey.currentStage}</span>
                                   </div>
                                 )}
                               </div>
                             </div>
                             <div className="flex items-center gap-6">
                               {b.status !== 'EXPIRED' && b.status !== 'INVALID' && (
                               <button
                                 onClick={async (e) => {
                                   e.stopPropagation();
                                   const confirm = window.confirm(`Cancel booking for ${b.title}? Your refund will be processed.`);
                                   if (confirm) {
                                     await fetch(`http://localhost:5000/api/history/${b.id}`, { method: 'DELETE' });
                                     setBookingHistory(prev => prev.filter(x => x.id !== b.id));
                                   }
                                 }}
                                 className="px-6 py-3 bg-red-500/10 border border-red-500/30 text-red-400 text-[9px] font-black uppercase rounded-lg hover:bg-red-500/20 hover:border-red-500/50 transition-all shadow-lg hover:shadow-red-500/20 active:scale-95"
                               >
                                 ✕ Cancel
                               </button>
                               )}
                               <ChevronRight size={32} className={b.status === 'EXPIRED' ? 'text-red-400/40' : isElite ? 'text-blue-500' : 'text-cyan-400'}/>
                             </div>
                           </div>
                           )
                         })
                     )}
                  </div>
               )}
            </div>
          )}

          {/* HISTORY (BOOKING HISTORY) PASSWORD LOCK */}
          {activeSector === 'Stats' && (
            <div className="max-w-4xl mx-auto">
              {isHistoryLocked ? (
                <div className="py-40 bg-white/5 border border-white/10 rounded-[4rem] text-center flex flex-col items-center gap-8 animate-in zoom-in duration-500 shadow-2xl relative overflow-hidden">
                  <div className="p-8 bg-black/40 rounded-full border border-white/5 relative z-10 shadow-2xl">
                    <Lock size={64} className="text-yellow-500"/>
                  </div>
                  <div className="relative z-10">
                    <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter">History Access Locked</h3>
                    <p className="text-xs text-slate-500 uppercase tracking-widest mt-2 font-black italic">Enter PIN to view booking history</p>
                  </div>
                  <div className="flex gap-4 relative z-10">
                    <input type="password" value={enteredHistoryPin} maxLength={4} onChange={(e)=>setEnteredHistoryPin(e.target.value)} placeholder="****" className="bg-black/60 border border-white/10 p-6 rounded-2xl text-white text-center text-3xl w-40 tracking-[0.5em] outline-none focus:border-yellow-500 transition-all shadow-inner"/>
                    <button onClick={unlockHistory} className="bg-yellow-400 text-black px-10 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-yellow-500 hover:text-white transition-all shadow-xl active:scale-95">Unlock</button>
                  </div>
                </div>
              ) : (
                <>{/* The rest of the Stats sector content (booking history, stats, etc.) will render as normal here. */}</>
              )}
            </div>
          )}

          {/* RANKINGS & LEADERBOARD */}
          {activeSector === 'Rankings' && (
            <div className="space-y-8 animate-in fade-in duration-1000">
              {/* Stats Overview */}
              <div className="grid md:grid-cols-4 gap-4">
                <div className={`p-8 rounded-[2.5rem] border shadow-xl text-left ${isElite ? 'bg-blue-500/5 border-blue-500/20' : 'bg-cyan-500/5 border-cyan-500/20'}`}>
                  <p className="text-[9px] font-black uppercase tracking-widest mb-4 opacity-60">Your Ranking</p>
                  <h2 className="text-4xl font-black mb-2">#{leaderboardData[0]?.rank || 1}</h2>
                  <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${isElite ? 'text-blue-500' : 'text-cyan-400'}`}>{leaderboardData[0]?.badge}</p>
                </div>
                
                <div className={`p-8 rounded-[2.5rem] border shadow-xl text-left ${isElite ? 'bg-blue-500/5 border-blue-500/20' : 'bg-cyan-500/5 border-cyan-500/20'}`}>
                  <p className="text-[9px] font-black uppercase tracking-widest mb-4 opacity-60">Tickets Booked</p>
                  <h2 className="text-4xl font-black mb-2">{leaderboardData[0]?.tickets || 0}</h2>
                  <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${isElite ? 'text-blue-500' : 'text-cyan-400'}`}>Total Events</p>
                </div>
                
                <div className={`p-8 rounded-[2.5rem] border shadow-xl text-left ${isElite ? 'bg-blue-500/5 border-blue-500/20' : 'bg-cyan-500/5 border-cyan-500/20'}`}>
                  <p className="text-[9px] font-black uppercase tracking-widest mb-4 opacity-60">Total Spent</p>
                  <h2 className="text-3xl font-black mb-2">{formatINR(leaderboardData[0]?.spent || 0)}</h2>
                  <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${isElite ? 'text-blue-500' : 'text-cyan-400'}`}>Currency</p>
                </div>
                
                <div className={`p-8 rounded-[2.5rem] border shadow-xl text-left ${isElite ? 'bg-blue-500/5 border-blue-500/20' : 'bg-cyan-500/5 border-cyan-500/20'}`}>
                  <p className="text-[9px] font-black uppercase tracking-widest mb-4 opacity-60">Status</p>
                  <h2 className="text-2xl font-black mb-2">
                    {isElite ? '⭐' : '🎯'}
                  </h2>
                  <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${isElite ? 'text-blue-500' : 'text-cyan-400'}`}>{isElite ? 'Elite' : 'Rising'}</p>
                </div>
              </div>

              {/* Rankings Visualization Chart */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl p-10">
                <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-8 flex items-center gap-3">
                  <BarChart3 size={28} className={isElite ? 'text-blue-500' : 'text-cyan-400'}/>
                  Top Performers Chart
                </h3>
                
                <div className="space-y-6">
                  {leaderboardData.slice(0, 5).map((leader, idx) => {
                    const maxSpent = Math.max(...leaderboardData.map(l => l.spent), 1);
                    const barWidth = (leader.spent / maxSpent) * 100;
                    
                    return (
                      <div key={idx} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 flex-1">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs ${leader.rank === 1 ? (isElite ? 'bg-blue-500 text-black' : 'bg-cyan-500 text-black') : 'bg-white/10 text-white'}`}>
                              {leader.rank}
                            </div>
                            <span className="text-sm font-black text-white uppercase">{leader.name}</span>
                          </div>
                          <span className="text-sm font-black text-slate-400">{formatINR(leader.spent)}</span>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-3 overflow-hidden border border-white/10">
                          <div 
                            className={`h-full transition-all duration-500 rounded-full ${leader.rank === 1 ? (isElite ? 'bg-gradient-to-r from-blue-500 to-blue-400 shadow-lg shadow-blue-500/50' : 'bg-gradient-to-r from-cyan-500 to-cyan-400 shadow-lg shadow-cyan-500/50') : (isElite ? 'bg-gradient-to-r from-blue-500/60 to-blue-400/40' : 'bg-gradient-to-r from-cyan-500/60 to-cyan-400/40')}`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                <div className="mt-8 pt-8 border-t border-white/5 grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="text-[9px] text-slate-500 uppercase font-black mb-2">Avg Spent</p>
                    <p className="text-xl font-black text-white">{formatINR(Math.round(leaderboardData.reduce((sum, l) => sum + l.spent, 0) / leaderboardData.length))}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[9px] text-slate-500 uppercase font-black mb-2">Total Pool</p>
                    <p className="text-xl font-black text-white">{formatINR(leaderboardData.reduce((sum, l) => sum + l.spent, 0))}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[9px] text-slate-500 uppercase font-black mb-2">Participants</p>
                    <p className="text-xl font-black text-white">{leaderboardData.length}</p>
                  </div>
                </div>
              </div>

              {/* Global Leaderboard */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                <div className="p-10 border-b border-white/5 text-left">
                  <h3 className="text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-4 mb-2">
                    <TrendingUp size={32} className={isElite ? 'text-blue-500' : 'text-cyan-400'}/>
                    Global Leaderboard
                  </h3>
                  <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Top event explorers across the network</p>
                </div>
                
                <div className="overflow-x-auto no-scrollbar">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-white/5 bg-white/[0.01]">
                        <th className="p-6 text-[9px] font-black text-slate-500 uppercase tracking-widest">Rank</th>
                        <th className="p-6 text-[9px] font-black text-slate-500 uppercase tracking-widest">Commander</th>
                        <th className="p-6 text-[9px] font-black text-slate-500 uppercase tracking-widest text-right">Tickets</th>
                        <th className="p-6 text-[9px] font-black text-slate-500 uppercase tracking-widest text-right">Investment</th>
                        <th className="p-6 text-[9px] font-black text-slate-500 uppercase tracking-widest text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {leaderboardData.map((leader, idx) => (
                        <tr key={idx} className={`border-b border-white/5 transition-all ${leader.rank === 1 ? 'bg-white/5 hover:bg-white/10' : 'hover:bg-white/[0.02]'}`}>
                          <td className="p-6 text-left">
                            <div className="flex items-center gap-4">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm ${leader.rank === 1 ? (isElite ? 'bg-blue-500 text-black shadow-lg shadow-blue-500/50' : 'bg-cyan-500 text-black shadow-lg shadow-cyan-500/50') : 'bg-white/10 text-white'}`}>
                                {leader.rank}
                              </div>
                            </div>
                          </td>
                          <td className="p-6">
                            <div className="flex items-center gap-4">
                              <img src={leader.avatar} alt={leader.name} className="w-12 h-12 rounded-full border border-white/10 shadow-lg"/>
                              <div className="text-left">
                                <p className={`font-black uppercase tracking-widest ${leader.rank === 1 ? (isElite ? 'text-blue-500' : 'text-cyan-400') : 'text-white'}`}>{leader.name}</p>
                                <p className="text-[8px] text-slate-600 uppercase font-black">Node ID: {leader.rank}</p>
                              </div>
                            </div>
                          </td>
                          <td className="p-6 text-right">
                            <p className="font-black text-white text-lg">{leader.tickets}</p>
                            <p className="text-[8px] text-slate-500 uppercase font-black">events</p>
                          </td>
                          <td className="p-6 text-right">
                            <p className="font-black text-white">{formatINR(leader.spent)}</p>
                            <p className="text-[8px] text-slate-500 uppercase font-black">total</p>
                          </td>
                          <td className="p-6 text-right">
                            <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full border ${leader.rank === 1 ? (isElite ? 'border-blue-500/20 text-blue-500 bg-blue-500/5' : 'border-cyan-500/20 text-cyan-500 bg-cyan-500/5') : 'border-white/10 text-slate-400'}`}>
                              {leader.badge}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="p-8 bg-white/[0.01] border-t border-white/5 text-center">
                  <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest">🎯 Keep booking to climb the rankings!</p>
                </div>
              </div>

              {/* Achievement Badges */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] p-10 shadow-2xl text-left">
                <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-8 flex items-center gap-3">
                  <Award size={28} className={isElite ? 'text-blue-500' : 'text-cyan-400'}/>
                  Achievement Badges
                </h3>
                <div className="grid md:grid-cols-4 gap-4">
                  <div className="p-6 bg-white/5 border border-white/10 rounded-[2rem] text-center hover:bg-white/10 transition-all cursor-pointer shadow-lg">
                    <p className="text-4xl mb-3">🎫</p>
                    <p className="text-[9px] font-black uppercase tracking-widest">Collector</p>
                    <p className="text-[8px] text-slate-500 mt-2">5 tickets</p>
                  </div>
                  <div className="p-6 bg-white/5 border border-white/10 rounded-[2rem] text-center hover:bg-white/10 transition-all cursor-pointer shadow-lg">
                    <p className="text-4xl mb-3">💰</p>
                    <p className="text-[9px] font-black uppercase tracking-widest">Big Spender</p>
                    <p className="text-[8px] text-slate-500 mt-2">₹10K spent</p>
                  </div>
                  <div className="p-6 bg-white/5 border border-white/10 rounded-[2rem] text-center hover:bg-white/10 transition-all cursor-pointer shadow-lg">
                    <p className="text-4xl mb-3">⚡</p>
                    <p className="text-[9px] font-black uppercase tracking-widest">Speed Demon</p>
                    <p className="text-[8px] text-slate-500 mt-2">Book in 60s</p>
                  </div>
                  <div className="p-6 bg-white/5 border border-white/10 rounded-[2rem] text-center hover:bg-white/10 transition-all cursor-pointer shadow-lg">
                    <p className="text-4xl mb-3">👥</p>
                    <p className="text-[9px] font-black uppercase tracking-widest">Squad Master</p>
                    <p className="text-[8px] text-slate-500 mt-2">4 members</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ANALYTICS DASHBOARD - NEW FEATURE */}
          {activeSector === 'Stats' && (
            <div className="space-y-8 animate-in fade-in duration-1000">
              
              {/* Stats Overview Cards */}
              <div className="grid md:grid-cols-4 gap-4">
                {/* Total Bookings */}
                <div className={`p-8 rounded-[2.5rem] border shadow-xl text-left hover:scale-105 transition-transform ${isElite ? 'bg-blue-500/5 border-blue-500/20' : 'bg-cyan-500/5 border-cyan-500/20'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Total Bookings</p>
                    <Ticket size={20} className={isElite ? 'text-blue-500' : 'text-cyan-400'} />
                  </div>
                  <h2 className="text-4xl font-black mb-2">{bookingHistory.length}</h2>
                  <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${isElite ? 'text-blue-500' : 'text-cyan-400'}`}>Events Attended</p>
                </div>

                {/* Total Spent */}
                <div className={`p-8 rounded-[2.5rem] border shadow-xl text-left hover:scale-105 transition-transform ${isElite ? 'bg-blue-500/5 border-blue-500/20' : 'bg-cyan-500/5 border-cyan-500/20'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Total Spent</p>
                    <DollarSign size={20} className={isElite ? 'text-blue-500' : 'text-cyan-400'} />
                  </div>
                  <h2 className="text-3xl font-black mb-2">{formatINR(bookingHistory.reduce((sum, b) => sum + b.price, 0))}</h2>
                  <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${isElite ? 'text-blue-500' : 'text-cyan-400'}`}>Total Investment</p>
                </div>

                {/* Average Price */}
                <div className={`p-8 rounded-[2.5rem] border shadow-xl text-left hover:scale-105 transition-transform ${isElite ? 'bg-blue-500/5 border-blue-500/20' : 'bg-cyan-500/5 border-cyan-500/20'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Avg Price</p>
                    <TrendingUp size={20} className={isElite ? 'text-blue-500' : 'text-cyan-400'} />
                  </div>
                  <h2 className="text-3xl font-black mb-2">{formatINR(bookingHistory.length > 0 ? Math.round(bookingHistory.reduce((sum, b) => sum + b.price, 0) / bookingHistory.length) : 0)}</h2>
                  <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${isElite ? 'text-blue-500' : 'text-cyan-400'}`}>Per Event</p>
                </div>

                {/* Most Expensive */}
                <div className={`p-8 rounded-[2.5rem] border shadow-xl text-left hover:scale-105 transition-transform ${isElite ? 'bg-blue-500/5 border-blue-500/20' : 'bg-cyan-500/5 border-cyan-500/20'}`}>
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Highest Ticket</p>
                    <Star size={20} className={isElite ? 'text-blue-500' : 'text-cyan-400'} />
                  </div>
                  <h2 className="text-3xl font-black mb-2">{formatINR(bookingHistory.length > 0 ? Math.max(...bookingHistory.map(b => b.price)) : 0)}</h2>
                  <p className={`text-[10px] font-black uppercase tracking-[0.4em] ${isElite ? 'text-blue-500' : 'text-cyan-400'}`}>Premium Ticket</p>
                </div>
              </div>

              {/* Category Spending Breakdown Chart */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl p-10">
                <h3 className="text-2xl font-black text-white uppercase tracking-tighter mb-8 flex items-center gap-3">
                  <PieChart size={28} className={isElite ? 'text-blue-500' : 'text-cyan-400'}/>
                  Spending by Category
                </h3>
                
                <div className="space-y-6">
                  {Array.from(
                    initialEvents.reduce((acc, event) => {
                      acc.set(event.category, (acc.get(event.category) || 0) + event.price);
                      return acc;
                    }, new Map())
                  ).map(([category, amount], idx) => {
                    const totalSpent = bookingHistory.reduce((sum, b) => sum + b.price, 0);
                    const percentage = totalSpent > 0 ? (amount / totalSpent) * 100 : 0;
                    const colors = [
                      { bar: 'from-cyan-500 to-cyan-400', shadow: 'shadow-cyan-500/50' },
                      { bar: 'from-blue-500 to-blue-400', shadow: 'shadow-blue-500/50' },
                      { bar: 'from-purple-500 to-purple-400', shadow: 'shadow-purple-500/50' },
                      { bar: 'from-pink-500 to-pink-400', shadow: 'shadow-pink-500/50' },
                      { bar: 'from-green-500 to-green-400', shadow: 'shadow-green-500/50' }
                    ];
                    const colorIndex = idx % colors.length;
                    
                    return (
                      <div key={category} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-black text-white uppercase">{category}</span>
                          <div className="text-right">
                            <span className="text-sm font-black text-slate-300">{formatINR(amount)}</span>
                            <span className="text-xs text-slate-500 block">{percentage.toFixed(1)}%</span>
                          </div>
                        </div>
                        <div className="w-full bg-white/5 rounded-full h-3 overflow-hidden border border-white/10">
                          <div 
                            className={`h-full transition-all duration-500 rounded-full bg-gradient-to-r ${colors[colorIndex].bar} ${colors[colorIndex].shadow} shadow-lg`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                <div className="mt-8 pt-8 border-t border-white/5 text-center">
                  <p className="text-[9px] text-slate-500 uppercase font-black mb-3">Total Spent Across All Categories</p>
                  <p className="text-3xl font-black text-white">{formatINR(bookingHistory.reduce((sum, b) => sum + b.price, 0))}</p>
                </div>
              </div>

              {/* Wishlist Section */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                <div className="p-10 border-b border-white/5 text-left">
                  <h3 className="text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-4 mb-2">
                    <Heart size={32} className="text-red-500"/>
                    Your Wishlist
                  </h3>
                  <p className="text-[10px] text-slate-500 uppercase tracking-[0.4em] font-black mt-2">{wishlist.length} Favorited Events</p>
                </div>

                {wishlist.length === 0 ? (
                  <div className="p-12 text-center text-slate-500">
                    <Heart size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="text-[10px] font-black uppercase tracking-widest">No favorited events yet. Star an event to add it here!</p>
                  </div>
                ) : (
                  <div className="p-8">
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {initialEvents
                        .filter(event => wishlist.includes(event.id))
                        .map(event => (
                          <div key={event.id} className="p-6 bg-white/5 border border-white/10 rounded-[2rem] hover:bg-white/10 transition-all shadow-lg">
                            <div className="flex gap-4 items-start">
                              <img 
                                src={event.image} 
                                alt={event.title}
                                className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <h4 className="text-lg font-black text-white uppercase leading-tight mb-2 line-clamp-2">{event.title}</h4>
                                <p className="text-[9px] text-slate-500 uppercase tracking-widest">{event.category}</p>
                                <p className="text-[9px] text-slate-500 mt-1">{formatINR(event.price)}</p>
                              </div>
                              <button 
                                onClick={() => toggleWishlist(event.id)}
                                className="p-2 rounded-lg hover:bg-white/20 transition-all flex-shrink-0"
                              >
                                <Star size={16} className="text-amber-400 fill-amber-400" />
                              </button>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Booking History Summary */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                <div className="p-10 border-b border-white/5 text-left">
                  <h3 className="text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-4 mb-2">
                    <History size={32} className={isElite ? 'text-blue-500' : 'text-cyan-400'}/>
                    Recent Bookings
                  </h3>
                  <p className="text-[10px] text-slate-500 uppercase tracking-[0.4em] font-black mt-2">{bookingHistory.length} Total Transactions</p>
                </div>

                {bookingHistory.length === 0 ? (
                  <div className="p-12 text-center text-slate-500">
                    <Ticket size={48} className="mx-auto mb-4 opacity-20" />
                    <p className="text-[10px] font-black uppercase tracking-widest">No bookings yet. Book your first event!</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead className="bg-white/5 border-b border-white/5">
                        <tr>
                          <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Event</th>
                          <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Price</th>
                          <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Ticket ID</th>
                          <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                          <th className="px-8 py-4 text-[9px] font-black text-slate-400 uppercase tracking-widest">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bookingHistory.map((booking, idx) => (
                          <tr key={idx} className="border-b border-white/5 hover:bg-white/5 transition-all">
                            <td className="px-8 py-4 text-sm font-black text-white uppercase">{booking.title}</td>
                            <td className="px-8 py-4 text-sm font-black text-cyan-400">{formatINR(booking.price)}</td>
                            <td className="px-8 py-4 text-[9px] font-mono text-slate-400 line-clamp-1">{booking.ticketId}</td>
                            <td className="px-8 py-4 text-[9px] text-slate-500">{booking.timestamp ? new Date(booking.timestamp).toLocaleDateString() : 'N/A'}</td>
                            <td className="px-8 py-4">
                              <button 
                                onClick={() => {
                                  setSelectedEventToCancel(booking)
                                  alert(`Cancel booking for ${booking.title}? Refund will be processed.`)
                                  handleCancelBooking(booking)
                                }}
                                className="px-4 py-2 bg-red-500/10 border border-red-500/30 text-red-400 text-[9px] font-black uppercase rounded-lg hover:bg-red-500/20 transition-all"
                              >
                                ✕ Cancel
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* PROFILE SECTION */}
          {activeSector === 'Profile' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                <div className="p-10 border-b border-white/5">
                  <h3 className="text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-4">
                    👤 Your Profile
                  </h3>
                </div>
                <div className="p-10">
                  <div className="grid md:grid-cols-3 gap-8 mb-8">
                    <div className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-3xl p-8 border border-cyan-500/30">
                      <p className="text-slate-400 text-sm uppercase tracking-widest mb-2">Total Bookings</p>
                      <p className="text-4xl font-black text-cyan-400">{bookingHistory.length}</p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-3xl p-8 border border-purple-500/30">
                      <p className="text-slate-400 text-sm uppercase tracking-widest mb-2">Total Spent</p>
                      <p className="text-3xl font-black text-purple-400">{formatINR(bookingHistory.reduce((sum, b) => sum + b.price, 0))}</p>
                    </div>
                    <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-3xl p-8 border border-yellow-500/30">
                      <p className="text-slate-400 text-sm uppercase tracking-widest mb-2">Member Status</p>
                      <p className="text-3xl font-black text-yellow-400">{isElite ? '👑 ELITE' : '⭐ STANDARD'}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl">
                      <span className="text-sm font-black text-slate-400">Username</span>
                      <span className="text-white font-bold">{authName}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl">
                      <span className="text-sm font-black text-slate-400">Email</span>
                      <span className="text-white font-bold">{authEmail}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl">
                      <span className="text-sm font-black text-slate-400">College</span>
                      <span className="text-white font-bold">{authCollege || 'Not Specified'}</span>
                    </div>
                    <div className="flex justify-between items-center p-4 bg-white/5 rounded-2xl">
                      <span className="text-sm font-black text-slate-400">Department</span>
                      <span className="text-white font-bold">{authDepartment || 'Not Specified'}</span>
                    </div>
                  </div>
                  <button onClick={() => setShowProfile(true)} className="mt-6 w-full py-3 bg-cyan-600 hover:bg-cyan-700 rounded-2xl text-white font-black uppercase tracking-widest transition-all">Edit Profile</button>
                </div>
              </div>
            </div>
          )}

          {/* ANALYTICS SECTION */}
          {activeSector === 'Analytics' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              {/* Key Metrics Cards */}
              <div className="grid md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/30 rounded-2xl p-6 shadow-lg">
                  <p className="text-xs text-cyan-400 font-black uppercase tracking-widest mb-2">Total Bookings</p>
                  <p className="text-4xl font-black text-white">{bookingHistory.length}</p>
                  <p className="text-xs text-slate-500 mt-2">Tickets Purchased</p>
                </div>
                <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-2xl p-6 shadow-lg">
                  <p className="text-xs text-green-400 font-black uppercase tracking-widest mb-2">Total Spent</p>
                  <p className="text-3xl font-black text-white">{formatINR(bookingHistory.reduce((sum, b) => sum + b.price, 0))}</p>
                  <p className="text-xs text-slate-500 mt-2">Cumulative Amount</p>
                </div>
                <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/30 rounded-2xl p-6 shadow-lg">
                  <p className="text-xs text-purple-400 font-black uppercase tracking-widest mb-2">Average Price</p>
                  <p className="text-3xl font-black text-white">{formatINR(bookingHistory.length > 0 ? Math.round(bookingHistory.reduce((sum, b) => sum + b.price, 0) / bookingHistory.length) : 0)}</p>
                  <p className="text-xs text-slate-500 mt-2">Per Ticket</p>
                </div>
                <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/30 rounded-2xl p-6 shadow-lg">
                  <p className="text-xs text-yellow-400 font-black uppercase tracking-widest mb-2">Elite Status</p>
                  <p className="text-4xl font-black text-white">{isElite ? '⭐' : '🎯'}</p>
                  <p className="text-xs text-slate-500 mt-2">{isElite ? 'Elite Member' : 'Rising Member'}</p>
                </div>
              </div>

              {/* Detailed Analytics */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                <div className="p-10 border-b border-white/5">
                  <h3 className="text-3xl font-black text-white uppercase tracking-tighter">📊 Detailed Breakdown</h3>
                </div>
                <div className="p-10">
                  <div className="grid md:grid-cols-2 gap-8">
                    {/* Booking Timeline */}
                    <div>
                      <h4 className="text-lg font-black text-white mb-6">📈 Booking Timeline</h4>
                      <div className="space-y-4">
                        {bookingHistory.length === 0 ? (
                          <p className="text-slate-500 text-sm">No bookings yet. Start booking to see your timeline!</p>
                        ) : (
                          bookingHistory.slice().reverse().map((booking, idx) => (
                            <div key={idx} className="flex items-center gap-4 p-3 bg-white/5 rounded-xl border border-white/10 hover:border-cyan-500/30 transition-all">
                              <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center text-lg">{idx + 1}</div>
                              <div className="flex-1">
                                <p className="text-sm font-bold text-white">{booking.title}</p>
                                <p className="text-xs text-slate-400">{booking.category}</p>
                              </div>
                              <p className="text-sm font-black text-cyan-400">{formatINR(booking.price)}</p>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Category Breakdown */}
                    <div>
                      <h4 className="text-lg font-black text-white mb-6">🎭 Category Distribution</h4>
                      <div className="space-y-4">
                        {['Tech', 'Music', 'Sports', 'Arts', 'Elite'].map(cat => {
                          const count = bookingHistory.filter(b => b.category === cat).length
                          const percentage = bookingHistory.length > 0 ? (count / bookingHistory.length) * 100 : 0
                          return (
                            <div key={cat} className="space-y-2">
                              <div className="flex justify-between items-center">
                                <span className="text-sm font-bold text-white">{cat}</span>
                                <span className="text-xs font-black bg-cyan-500/20 px-3 py-1 rounded-full text-cyan-300">{count} tickets • {Math.round(percentage)}%</span>
                              </div>
                              <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/10">
                                <div className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all" style={{ width: `${percentage}%` }} />
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Highest Spending Category */}
                  <div className="mt-8 pt-8 border-t border-white/5">
                    <h4 className="text-lg font-black text-white mb-4">💰 Spending Insights</h4>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 rounded-2xl p-6">
                        <p className="text-xs text-blue-400 font-black uppercase mb-2">Highest Single Purchase</p>
                        <p className="text-2xl font-black text-white">{formatINR(bookingHistory.length > 0 ? Math.max(...bookingHistory.map(b => b.price)) : 0)}</p>
                      </div>
                      <div className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-2xl p-6">
                        <p className="text-xs text-green-400 font-black uppercase mb-2">Lowest Single Purchase</p>
                        <p className="text-2xl font-black text-white">{formatINR(bookingHistory.length > 0 ? Math.min(...bookingHistory.map(b => b.price)) : 0)}</p>
                      </div>
                      <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-2xl p-6">
                        <p className="text-xs text-purple-400 font-black uppercase mb-2">Booking Frequency</p>
                        <p className="text-2xl font-black text-white">{bookingHistory.length > 0 ? (bookingHistory.length / 12).toFixed(1) : 0}/month</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* REVIEWS & RATINGS SECTION */}
          {activeSector === 'Reviews' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              {/* Reviews Header */}
              <div className="bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border border-yellow-500/20 rounded-[2.5rem] p-8 shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-4xl font-black text-white uppercase tracking-tighter">⭐ Event Reviews</h2>
                    <p className="text-sm text-slate-400 mt-2">Share your experience and help others decide</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-yellow-400 font-black uppercase">Total Reviews</p>
                    <p className="text-3xl font-black text-yellow-400">{reviews.length}</p>
                  </div>
                </div>
              </div>

              {bookingHistory.length === 0 ? (
                <div className="bg-white/[0.02] border border-dashed border-white/10 rounded-[3.5rem] p-16 flex flex-col items-center justify-center shadow-2xl">
                  <div className="text-6xl mb-4">📝</div>
                  <p className="text-center text-slate-500 text-lg font-black mb-2">No Reviews Yet</p>
                  <p className="text-center text-slate-600 text-sm">Book your first event to start leaving reviews!</p>
                </div>
              ) : (
                <>
                  {/* Review Stats Grid */}
                  <div className="grid md:grid-cols-4 gap-4">
                    <div className="bg-gradient-to-br from-yellow-500/20 to-amber-500/20 border border-yellow-500/30 rounded-2xl p-6">
                      <p className="text-xs text-yellow-400 font-black uppercase mb-2">Avg Rating</p>
                      <p className="text-3xl font-black text-yellow-400">{reviews.length > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1) : '0'}</p>
                      <p className="text-[10px] text-slate-500 mt-2">Based on {reviews.length} reviews</p>
                    </div>
                    <div className="bg-gradient-to-br from-orange-500/20 to-red-500/20 border border-orange-500/30 rounded-2xl p-6">
                      <p className="text-xs text-orange-400 font-black uppercase mb-2">5⭐ Reviews</p>
                      <p className="text-3xl font-black text-orange-400">{reviews.filter(r => r.rating === 5).length}</p>
                      <p className="text-[10px] text-slate-500 mt-2">{Math.round((reviews.filter(r => r.rating === 5).length / reviews.length) * 100)}% satisfaction</p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-2xl p-6">
                      <p className="text-xs text-purple-400 font-black uppercase mb-2">Events Reviewed</p>
                      <p className="text-3xl font-black text-purple-400">{new Set(reviews.map(r => r.eventId)).size}</p>
                      <p className="text-[10px] text-slate-500 mt-2">Unique events</p>
                    </div>
                    <div className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 rounded-2xl p-6">
                      <p className="text-xs text-cyan-400 font-black uppercase mb-2">Recent Reviews</p>
                      <p className="text-3xl font-black text-cyan-400">{reviews.length}</p>
                      <p className="text-[10px] text-slate-500 mt-2">Total written</p>
                    </div>
                  </div>

                  {/* Write Review Section */}
                  <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                    <div className="p-10 border-b border-white/5">
                      <h3 className="text-2xl font-black text-white">✍️ Write a Review</h3>
                      <p className="text-xs text-slate-500 mt-2">Share your feedback about your experience</p>
                    </div>
                    <div className="p-10 space-y-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        {/* Event Selection */}
                        <div>
                          <label className="text-xs text-yellow-400 font-black uppercase mb-3 block">Select Event</label>
                          <select className="w-full p-4 bg-black/40 border-2 border-yellow-500/20 rounded-2xl text-white outline-none focus:border-yellow-500 transition-all">
                            <option>Choose an event...</option>
                            {initialEvents.map(event => (
                              <option key={event.id} value={event.id}>{event.title}</option>
                            ))}
                          </select>
                        </div>
                        
                        {/* Rating Selection */}
                        <div className="md:col-span-2">
                          <label className="text-xs text-yellow-400 font-black uppercase mb-4 block">Select Rating</label>
                          <div className="grid grid-cols-5 gap-3">
                            {[1, 2, 3, 4, 5].map(rating => (
                              <button
                                key={rating}
                                onClick={() => setNewReview({...newReview, rating: rating})}
                                className={`p-4 rounded-2xl font-black uppercase text-sm transition-all transform hover:scale-105 active:scale-95 border-2 ${
                                  newReview.rating === rating
                                    ? 'bg-gradient-to-r from-yellow-500 to-amber-500 border-yellow-400 text-black shadow-lg shadow-yellow-500/50'
                                    : 'bg-black/40 border-yellow-500/20 text-yellow-400 hover:border-yellow-500 hover:bg-yellow-500/10'
                                }`}
                              >
                                <div className="text-2xl mb-1">{'⭐'.repeat(rating)}</div>
                                <div className="text-xs">{rating}</div>
                              </button>
                            ))}
                          </div>
                          <div className="mt-4 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl text-center">
                            <p className="text-sm font-black text-yellow-400">✨ Selected Rating: {newReview.rating}/5 ⭐</p>
                          </div>
                        </div>
                      </div>

                      {/* Review Comment */}
                      <div>
                        <label className="text-xs text-yellow-400 font-black uppercase mb-3 block">Your Review</label>
                        <textarea placeholder="Share your experience, what did you like? Any suggestions?" value={newReview.comment} onChange={(e) => setNewReview({...newReview, comment: e.target.value})} className="w-full p-4 bg-black/40 border-2 border-yellow-500/20 rounded-2xl text-white outline-none focus:border-yellow-500 resize-none transition-all" rows={4} />
                        <p className="text-[8px] text-slate-500 mt-2">{newReview.comment.length}/200 characters</p>
                      </div>

                      {/* Submit Button */}
                      <button onClick={() => {if(newReview.comment.trim()) {setReviews([...reviews, {eventId: bookingHistory[0]?.id || 0, ...newReview, reviewer: authName}]); setNewReview({rating: 5, comment: ''}); alert('✅ Review submitted successfully!')} else {alert('Please write a review')}}} className="w-full py-4 bg-gradient-to-r from-yellow-500 to-amber-500 hover:from-yellow-600 hover:to-amber-600 rounded-2xl text-black font-black uppercase text-sm transition-all transform hover:scale-105 shadow-lg">
                        📝 Submit Review
                      </button>
                    </div>
                  </div>

                  {/* Rating Distribution */}
                  <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                    <div className="p-10 border-b border-white/5">
                      <h3 className="text-2xl font-black text-white">Rating Distribution</h3>
                    </div>
                    <div className="p-10 space-y-4">
                      {[5, 4, 3, 2, 1].map(rating => {
                        const count = reviews.filter(r => r.rating === rating).length
                        const percentage = reviews.length > 0 ? (count / reviews.length) * 100 : 0
                        return (
                          <div key={rating} className="flex items-center gap-4">
                            <div className="flex items-center gap-2 w-12">
                              <span className="text-yellow-400 font-black">{rating}</span>
                              <span>⭐</span>
                            </div>
                            <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-yellow-500 to-amber-500 rounded-full transition-all" style={{width: `${percentage}%`}}></div>
                            </div>
                            <span className="text-sm font-black text-slate-400 w-8 text-right">{count}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {/* Reviews List */}
                  <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                    <div className="p-10 border-b border-white/5">
                      <h3 className="text-2xl font-black text-white">Recent Reviews ({reviews.length})</h3>
                    </div>
                    <div className="p-10 space-y-4">
                      {reviews.length === 0 ? (
                        <p className="text-center text-slate-500 py-8">No reviews yet. Be the first to review!</p>
                      ) : (
                        reviews.slice().reverse().map((review, idx) => (
                          <div key={idx} className="group bg-gradient-to-r from-white/[0.05] to-white/[0.02] border border-white/10 rounded-2xl p-6 hover:border-yellow-500/30 hover:bg-white/[0.08] transition-all duration-300">
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <p className="font-black text-white group-hover:text-yellow-400 transition-colors">{review.reviewer || 'Anonymous'}</p>
                                <p className="text-[10px] text-slate-500 mt-1">Event ID: #{review.eventId}</p>
                              </div>
                              <div className="text-right">
                                <div className="text-yellow-400 text-lg font-black">{'⭐'.repeat(review.rating)}</div>
                                <p className="text-[8px] text-slate-500">{review.rating}/5 Stars</p>
                              </div>
                            </div>
                            <p className="text-sm text-slate-300 leading-relaxed">{review.comment}</p>
                            <div className="mt-4 pt-4 border-t border-white/10 flex gap-2">
                              <button className="px-3 py-1 bg-green-500/20 hover:bg-green-500/30 rounded-lg text-green-400 font-black text-[8px] uppercase transition-all">👍 Helpful</button>
                              <button className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 rounded-lg text-red-400 font-black text-[8px] uppercase transition-all">👎 Not Helpful</button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* CALENDAR VIEW */}
          {activeSector === 'Calendar' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              {/* Calendar Header */}
              <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20 rounded-[2.5rem] p-8 shadow-xl">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-4xl font-black text-white uppercase tracking-tighter">📅 Event Calendar 2026</h2>
                    <p className="text-sm text-slate-400 mt-2">Plan and track your events</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-cyan-400 font-black uppercase">Total Booked</p>
                    <p className="text-3xl font-black text-cyan-400">{bookingHistory.length}</p>
                  </div>
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                <div className="p-10">
                  {/* Month/Year */}
                  <div className="text-center mb-8">
                    <h3 className="text-2xl font-black text-white">February 2026</h3>
                    <p className="text-xs text-slate-500 mt-2">Current month showing event bookings</p>
                  </div>

                  {/* Calendar Grid */}
                  <div className="grid grid-cols-7 gap-3 mb-10">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                      <div key={day} className="text-center font-black text-cyan-400 text-sm py-3 border-b border-white/10">{day}</div>
                    ))}
                    {Array.from({length: 35}).map((_, idx) => {
                      const day = idx - 6;
                      const isCurrentDay = day > 0 && day <= 28;
                      const bookedCount = isCurrentDay ? Math.floor(Math.random() * 3) : 0;
                      const hasEvent = bookedCount > 0;
                      return (
                        <button key={idx} className={`aspect-square flex flex-col items-center justify-center rounded-xl font-bold text-xs transition-all duration-300 transform hover:scale-105 ${
                          isCurrentDay ? (
                            hasEvent 
                              ? 'bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/50 border border-cyan-400' 
                              : 'bg-white/5 text-white hover:bg-white/10 border border-white/10'
                          ) : 'bg-transparent text-slate-700 cursor-default'
                        }`}>
                          {isCurrentDay && (
                            <>
                              <span className="text-lg">{day}</span>
                              {hasEvent && <span className="text-[10px] text-yellow-300 font-black">●</span>}
                            </>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Legend */}
                  <div className="flex gap-6 mb-8 p-4 bg-white/5 rounded-xl border border-white/10">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-lg bg-cyan-500"></div>
                      <span className="text-xs text-white font-bold">Events Booked</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 rounded-lg bg-white/10"></div>
                      <span className="text-xs text-slate-400 font-bold">No Events</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Upcoming Events List */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                <div className="p-10 border-b border-white/5">
                  <h3 className="text-2xl font-black text-white uppercase tracking-tighter">⏳ Upcoming Events This Month</h3>
                  <p className="text-xs text-slate-500 mt-2">{initialEvents.length} events scheduled</p>
                </div>
                <div className="p-10 space-y-3">
                  {initialEvents.slice(0, 8).map((event, idx) => {
                    const eventMonths: { [key: string]: number } = { 'JAN': 1, 'FEB': 2, 'MAR': 3, 'APR': 4, 'MAY': 5 }
                    const [month] = event.date.split(' ')
                    const isThisMonth = eventMonths[month] === 2
                    return (
                      <div key={event.id} className={`group flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 hover:scale-102 ${
                        isThisMonth 
                          ? 'bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-500/30 hover:border-cyan-500/50' 
                          : 'bg-white/5 border-white/10'
                      }`}>
                        <div className="flex-1">
                          <p className="font-black text-white group-hover:text-cyan-400 transition-colors">{event.title}</p>
                          <div className="flex items-center gap-3 mt-2">
                            <span className="text-xs px-2 py-1 rounded-lg bg-white/10 text-white font-bold uppercase">{event.category}</span>
                            <span className="text-xs text-slate-400">🕐 {event.time}</span>
                            <span className="text-xs text-cyan-400 font-black">📋 {event.seats} seats</span>
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          <p className="font-black text-cyan-400 text-lg">{formatINR(event.price)}</p>
                          <p className="text-xs text-slate-500 mt-1">{event.date}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* REFERRAL SYSTEM */}
          {activeSector === 'Referral' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              {/* Referral Header */}
              <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-[2.5rem] p-8 shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-4xl font-black text-white uppercase tracking-tighter">🎁 Referral Program</h2>
                    <p className="text-sm text-slate-400 mt-2">Earn rewards by sharing with friends</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-green-400 font-black uppercase">Total Earned</p>
                    <p className="text-3xl font-black text-green-400">₹{referralRewards}</p>
                  </div>
                </div>
              </div>

              {/* Referral Code Section */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                <div className="p-10 border-b border-white/5">
                  <h3 className="text-2xl font-black text-white">Your Referral Code</h3>
                  <p className="text-xs text-slate-500 mt-2">Share this code with friends to earn rewards</p>
                </div>
                <div className="p-10">
                  <div className="grid md:grid-cols-2 gap-6 mb-8">
                    {/* Referral Code Card */}
                    <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border-2 border-green-500/40 rounded-[2rem] p-8 hover:border-green-500/60 transition-all">
                      <p className="text-xs text-green-400 font-black uppercase mb-3 tracking-widest">Your Unique Code</p>
                      <div className="bg-black/40 rounded-xl p-6 mb-4 text-center border border-green-500/20">
                        <code className="font-mono font-black text-2xl text-green-400 break-all">{referralCode}</code>
                      </div>
                      <button onClick={() => {navigator.clipboard.writeText(referralCode); alert('✅ Referral code copied to clipboard!');}} className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-black font-black rounded-xl text-sm uppercase transition-all transform hover:scale-105 shadow-lg">
                        📋 Copy Code
                      </button>
                    </div>

                    {/* Share Options */}
                    <div className="space-y-3">
                      <p className="text-xs text-slate-400 font-black uppercase mb-4">Share On</p>
                      <button onClick={() => window.open(`https://wa.me/?text=Join my referral program! Use code: ${referralCode} to get ₹500 bonus on your first booking!`, '_blank')} className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-black text-sm uppercase transition-all transform hover:scale-105 flex items-center justify-center gap-2 shadow-lg">
                        💬 WhatsApp
                      </button>
                      <button onClick={() => window.open(`https://twitter.com/intent/tweet?text=Just got my referral code: ${referralCode} 🎁 Join me and get ₹500 bonus on your first booking! &hashtags=referral,ticketing,blockchain`, '_blank')} className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-gray-700 to-gray-800 hover:from-gray-800 hover:to-gray-900 text-white font-black text-sm uppercase transition-all transform hover:scale-105 flex items-center justify-center gap-2 shadow-lg">
                        𝕏 Twitter
                      </button>
                      <button onClick={() => window.location.href = `mailto:?subject=Join My Referral Program&body=Use my referral code: ${referralCode} to get ₹500 bonus on your first booking!`} className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-black text-sm uppercase transition-all transform hover:scale-105 flex items-center justify-center gap-2 shadow-lg">
                        ✉️ Email
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid md:grid-cols-4 gap-4">
                <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 rounded-2xl p-6">
                  <p className="text-xs text-blue-400 font-black uppercase mb-2">Total Referrals</p>
                  <p className="text-3xl font-black text-blue-400">{referrals}</p>
                  <p className="text-[10px] text-slate-500 mt-2">Friends joined</p>
                </div>
                <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-2xl p-6">
                  <p className="text-xs text-purple-400 font-black uppercase mb-2">Active Referrals</p>
                  <p className="text-3xl font-black text-purple-400">{Math.floor(referrals * 0.8)}</p>
                  <p className="text-[10px] text-slate-500 mt-2">Currently active</p>
                </div>
                <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-2xl p-6">
                  <p className="text-xs text-green-400 font-black uppercase mb-2">Bonus Earned</p>
                  <p className="text-3xl font-black text-green-400">₹{referralRewards}</p>
                  <p className="text-[10px] text-slate-500 mt-2">Referral rewards</p>
                </div>
                <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-2xl p-6">
                  <p className="text-xs text-yellow-400 font-black uppercase mb-2">Potential Earnings</p>
                  <p className="text-3xl font-black text-yellow-400">₹{(referrals - Math.floor(referrals * 0.8)) * 500}</p>
                  <p className="text-[10px] text-slate-500 mt-2">Pending rewards</p>
                </div>
              </div>

              {/* How It Works */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                <div className="p-10 border-b border-white/5">
                  <h3 className="text-2xl font-black text-white">How the Program Works</h3>
                </div>
                <div className="p-10">
                  <div className="grid md:grid-cols-4 gap-6">
                    <div className="text-center">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-2xl font-black mx-auto mb-4 shadow-lg">1</div>
                      <h4 className="font-black text-white mb-2">Share Code</h4>
                      <p className="text-xs text-slate-400">Give your unique referral code to friends</p>
                    </div>
                    <div className="text-center">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-2xl font-black mx-auto mb-4 shadow-lg">2</div>
                      <h4 className="font-black text-white mb-2">They Book</h4>
                      <p className="text-xs text-slate-400">They sign up & book using your code</p>
                    </div>
                    <div className="text-center">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-2xl font-black mx-auto mb-4 shadow-lg">3</div>
                      <h4 className="font-black text-white mb-2">Both Earn</h4>
                      <p className="text-xs text-slate-400">You & friend get ₹500 credit each</p>
                    </div>
                    <div className="text-center">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-500 to-orange-600 flex items-center justify-center text-2xl font-black mx-auto mb-4 shadow-lg">∞</div>
                      <h4 className="font-black text-white mb-2">Unlimited</h4>
                      <p className="text-xs text-slate-400">No limit on referrals you can make</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Referral Tier Benefits */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                <div className="p-10 border-b border-white/5">
                  <h3 className="text-2xl font-black text-white">🌟 Tier Benefits</h3>
                  <p className="text-xs text-slate-500 mt-2">Unlock bonuses as you refer more friends</p>
                </div>
                <div className="p-10">
                  <div className="space-y-3">
                    {[
                      { tier: 'Bronze', referrals: '0+', bonus: '₹0', reward: '5% bonus on first 10 referrals' },
                      { tier: 'Silver', referrals: '10+', bonus: '₹5,000', reward: '10% bonus + ₹100 per referral' },
                      { tier: 'Gold', referrals: '25+', bonus: '₹15,000', reward: '15% bonus + ₹200 per referral' },
                      { tier: 'Platinum', referrals: '50+', bonus: '₹50,000', reward: '20% bonus + ₹500 per referral' }
                    ].map((tier, idx) => {
                      const isCurrentTier = referrals >= parseInt(tier.referrals);
                      return (
                        <div key={idx} className={`flex items-center justify-between p-5 rounded-2xl border-2 transition-all ${
                          isCurrentTier
                            ? 'bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border-yellow-500/40 shadow-lg shadow-yellow-500/20'
                            : 'bg-white/5 border-white/10'
                        }`}>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-1">
                              <span className="text-2xl">{['🥉', '🥈', '🥇', '💎'][idx]}</span>
                              <div>
                                <p className="font-black text-white">{tier.tier}</p>
                                <p className="text-xs text-slate-400">{tier.referrals} referrals</p>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-black text-green-400 text-lg">{tier.bonus}</p>
                            <p className="text-[10px] text-slate-500">{tier.reward}</p>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Referral Rules */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                <div className="p-10 border-b border-white/5">
                  <h3 className="text-2xl font-black text-white">📋 Program Terms</h3>
                </div>
                <div className="p-10">
                  <ul className="space-y-3">
                    {[
                      'Both referrer and referee get ₹500 credit on first booking',
                      'Credits are valid for 90 days from issue date',
                      'Can refer unlimited friends - no cap on earnings',
                      'Referral bonus applies only to first booking of new user',
                      'Fraudulent referrals will be canceled without refund',
                      'Bonuses credited within 24 hours of their first booking'
                    ].map((term, idx) => (
                      <div key={idx} className="flex gap-3 p-3 bg-white/5 rounded-xl border border-white/10">
                        <span className="text-green-400 font-black flex-shrink-0">✓</span>
                        <span className="text-sm text-slate-300">{term}</span>
                      </div>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* ACHIEVEMENTS SECTION */}
          {activeSector === 'Achievements' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              {/* Achievements Header */}
              <div className="bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border border-yellow-500/20 rounded-[2.5rem] p-8 shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-4xl font-black text-white uppercase tracking-tighter">🏆 Achievements</h2>
                    <p className="text-sm text-slate-400 mt-2">Unlock badges by completing milestones</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-yellow-400 font-black uppercase">Progress</p>
                    <p className="text-3xl font-black text-yellow-400">{[
                      { icon: '🎟️', title: 'First Ticket', unlocked: bookingHistory.length >= 1 },
                      { icon: '🔥', title: '5 Tickets', unlocked: bookingHistory.length >= 5 },
                      { icon: '👑', title: 'Elite Member', unlocked: isElite },
                      { icon: '⚡', title: 'Speed Booker', unlocked: Math.random() > 0.7 },
                      { icon: '🏆', title: 'Event Master', unlocked: bookingHistory.length >= 10 },
                      { icon: '💎', title: 'VIP Status', unlocked: bookingHistory.length >= 15 }
                    ].filter(a => a.unlocked).length}/6</p>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-6 shadow-2xl">
                <div className="flex justify-between items-center mb-3">
                  <p className="text-xs font-black text-slate-400 uppercase">Overall Progress</p>
                  <p className="text-sm font-black text-yellow-400">{Math.round(([
                    { icon: '🎟️', title: 'First Ticket', unlocked: bookingHistory.length >= 1 },
                    { icon: '🔥', title: '5 Tickets', unlocked: bookingHistory.length >= 5 },
                    { icon: '👑', title: 'Elite Member', unlocked: isElite },
                    { icon: '⚡', title: 'Speed Booker', unlocked: Math.random() > 0.7 },
                    { icon: '🏆', title: 'Event Master', unlocked: bookingHistory.length >= 10 },
                    { icon: '💎', title: 'VIP Status', unlocked: bookingHistory.length >= 15 }
                  ].filter(a => a.unlocked).length / 6) * 100)}%</p>
                </div>
                <div className="h-3 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-yellow-500 to-amber-500 rounded-full transition-all" style={{width: `${Math.round(([
                    { icon: '🎟️', title: 'First Ticket', unlocked: bookingHistory.length >= 1 },
                    { icon: '🔥', title: '5 Tickets', unlocked: bookingHistory.length >= 5 },
                    { icon: '👑', title: 'Elite Member', unlocked: isElite },
                    { icon: '⚡', title: 'Speed Booker', unlocked: Math.random() > 0.7 },
                    { icon: '🏆', title: 'Event Master', unlocked: bookingHistory.length >= 10 },
                    { icon: '💎', title: 'VIP Status', unlocked: bookingHistory.length >= 15 }
                  ].filter(a => a.unlocked).length / 6) * 100)}%`}}></div>
                </div>
              </div>

              {/* Achievements Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {[
                  { icon: '🎟️', title: 'First Ticket', desc: 'Book your first event', unlocked: bookingHistory.length >= 1, requirement: '1 booking' },
                  { icon: '🔥', title: '5 Tickets', desc: 'Book 5 events', unlocked: bookingHistory.length >= 5, requirement: '5 bookings' },
                  { icon: '👑', title: 'Elite Member', desc: 'Reach elite status', unlocked: isElite, requirement: '5+ bookings' },
                  { icon: '⚡', title: 'Speed Booker', desc: 'Quick booking expert', unlocked: Math.random() > 0.7, requirement: 'Random' },
                  { icon: '🏆', title: 'Event Master', desc: 'Master of events', unlocked: bookingHistory.length >= 10, requirement: '10 bookings' },
                  { icon: '💎', title: 'VIP Status', desc: 'Ultimate VIP', unlocked: bookingHistory.length >= 15, requirement: '15 bookings' }
                ].map((ach, idx) => (
                  <div key={idx} className={`group relative p-6 rounded-2xl border-2 text-center transition-all transform hover:scale-105 cursor-pointer ${ 
                    ach.unlocked 
                      ? 'bg-gradient-to-br from-yellow-500/30 to-amber-500/20 border-yellow-500/50 shadow-lg shadow-yellow-500/30' 
                      : 'bg-white/5 border-white/10 opacity-70 hover:opacity-90'
                  }`}>
                    <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" style={{backgroundImage: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.1) 0%, transparent 50%)'}}></div>
                    <div className="relative z-10">
                      <div className="text-5xl mb-2">{ach.icon}</div>
                      <p className="text-xs font-black text-white uppercase mb-1">{ach.title}</p>
                      <p className="text-[9px] text-slate-400 mb-3">{ach.desc}</p>
                      {ach.unlocked ? (
                        <div className="flex items-center justify-center gap-1">
                          <span className="inline-block w-6 h-6 bg-yellow-500 rounded-full flex items-center justify-center text-white text-xs font-black">✓</span>
                          <span className="text-[9px] text-yellow-400 font-black">UNLOCKED</span>
                        </div>
                      ) : (
                        <p className="text-[8px] text-slate-500">{ach.requirement}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Next Milestones */}
              <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                <div className="p-10 border-b border-white/5">
                  <h3 className="text-2xl font-black text-white">🎯 Next Milestones</h3>
                </div>
                <div className="p-10 space-y-4">
                  <div className="p-4 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-2xl border border-cyan-500/20">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">📚</span>
                        <div>
                          <p className="font-black text-white">5 Event Bookings</p>
                          <p className="text-xs text-slate-400">{5 - bookingHistory.length} more needed</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="w-20 h-2 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-cyan-500 rounded-full transition-all" style={{width: `${Math.min(100, (bookingHistory.length / 5) * 100)}%`}}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-2xl border border-purple-500/20">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">🏆</span>
                        <div>
                          <p className="font-black text-white">10 Event Bookings</p>
                          <p className="text-xs text-slate-400">{Math.max(0, 10 - bookingHistory.length)} more needed</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="w-20 h-2 bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-purple-500 rounded-full transition-all" style={{width: `${Math.min(100, (bookingHistory.length / 10) * 100)}%`}}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* REMINDERS SECTION */}
          {activeSector === 'Reminders' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              {/* Reminders Header */}
              <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-[2.5rem] p-8 shadow-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-4xl font-black text-white uppercase tracking-tighter">🔔 Event Reminders</h2>
                    <p className="text-sm text-slate-400 mt-2">Never miss your booked events</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-purple-400 font-black uppercase">Active Reminders</p>
                    <p className="text-3xl font-black text-purple-400">{bookingHistory.length}</p>
                  </div>
                </div>
              </div>

              {bookingHistory.length === 0 ? (
                <div className="bg-white/[0.02] border border-dashed border-white/10 rounded-[3.5rem] p-16 flex flex-col items-center justify-center shadow-2xl">
                  <div className="text-6xl mb-4">🎪</div>
                  <p className="text-center text-slate-500 text-lg font-black mb-2">No Event Reminders Yet</p>
                  <p className="text-center text-slate-600 text-sm">Book your first event to start setting reminders!</p>
                </div>
              ) : (
                <>
                  {/* Reminder Settings Summary */}
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 rounded-2xl p-6">
                      <p className="text-xs text-blue-400 font-black uppercase mb-2">24 Hours Before</p>
                      <p className="text-2xl font-black text-white">{Math.floor(bookingHistory.length * 0.7)}</p>
                    </div>
                    <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 rounded-2xl p-6">
                      <p className="text-xs text-purple-400 font-black uppercase mb-2">1 Hour Before</p>
                      <p className="text-2xl font-black text-white">{Math.floor(bookingHistory.length * 0.5)}</p>
                    </div>
                    <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 rounded-2xl p-6">
                      <p className="text-xs text-green-400 font-black uppercase mb-2">Day Of Event</p>
                      <p className="text-2xl font-black text-white">{bookingHistory.length}</p>
                    </div>
                  </div>

                  {/* Reminders List */}
                  <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                    <div className="p-10 border-b border-white/5">
                      <h3 className="text-2xl font-black text-white">Your Booked Events</h3>
                      <p className="text-xs text-slate-500 mt-2">Manage reminders for each event</p>
                    </div>
                    <div className="p-10 space-y-4">
                      {bookingHistory.map((event, idx) => (
                        <div key={idx} className="group bg-gradient-to-r from-white/[0.05] to-white/[0.02] border border-white/10 rounded-2xl p-6 hover:border-purple-500/30 hover:bg-white/[0.08] transition-all duration-300">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <span className="text-2xl">🎭</span>
                                <div>
                                  <p className="font-black text-white group-hover:text-purple-400 transition-colors">{event.title}</p>
                                  <p className="text-xs text-slate-500">Ticket ID: {event.ticketId || `TKT-${idx + 1001}`}</p>
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-black text-2xl text-purple-400">{formatINR(event.price)}</p>
                              <p className="text-xs text-slate-400 font-bold">{event.category}</p>
                            </div>
                          </div>

                          {/* Event Details */}
                          <div className="grid grid-cols-3 gap-4 mb-4 p-4 bg-white/5 rounded-xl">
                            <div>
                              <p className="text-xs text-slate-400 font-bold uppercase mb-1">Date</p>
                              <p className="font-black text-white">{event.date}</p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-400 font-bold uppercase mb-1">Time</p>
                              <p className="font-black text-white">{event.time}</p>
                            </div>
                            <div>
                              <p className="text-xs text-slate-400 font-bold uppercase mb-1">Capacity</p>
                              <p className="font-black text-white">{event.maxMembers} Members</p>
                            </div>
                          </div>

                          {/* Reminder Options */}
                          <div className="flex flex-wrap gap-2">
                            <button onClick={() => {setReminders([...reminders, {eventId: event.id, eventName: event.title, date: event.date, reminderSet: true}]); alert(`✅ 24-hour reminder set for ${event.title}`);}} className="px-4 py-2 rounded-lg bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-black font-black text-xs uppercase transition-all transform hover:scale-105 shadow-lg">
                              🕐 24 Hours
                            </button>
                            <button onClick={() => {setReminders([...reminders, {eventId: event.id, eventName: event.title, date: event.date, reminderSet: true}]); alert(`✅ 1-hour reminder set for ${event.title}`);}} className="px-4 py-2 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-black text-xs uppercase transition-all transform hover:scale-105 shadow-lg">
                              ⏰ 1 Hour
                            </button>
                            <button onClick={() => {setReminders([...reminders, {eventId: event.id, eventName: event.title, date: event.date, reminderSet: true}]); alert(`✅ Day-of reminder set for ${event.title}`);}} className="px-4 py-2 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-black text-xs uppercase transition-all transform hover:scale-105 shadow-lg">
                              ☀️ Day Of
                            </button>
                            <button onClick={() => {alert('📧 Email notifications enabled for ' + event.title);}} className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-black text-xs uppercase transition-all border border-white/20">
                              📧 Email
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Notification Preferences */}
                  <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                    <div className="p-10 border-b border-white/5">
                      <h3 className="text-2xl font-black text-white">⚙️ Notification Preferences</h3>
                    </div>
                    <div className="p-10 space-y-4">
                      <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                        <div>
                          <p className="font-black text-white">Push Notifications</p>
                          <p className="text-xs text-slate-500 mt-1">Get notified on your device</p>
                        </div>
                        <input type="checkbox" defaultChecked className="w-6 h-6 cursor-pointer" />
                      </div>
                      <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                        <div>
                          <p className="font-black text-white">Email Notifications</p>
                          <p className="text-xs text-slate-500 mt-1">Receive email reminders</p>
                        </div>
                        <input type="checkbox" defaultChecked className="w-6 h-6 cursor-pointer" />
                      </div>
                      <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                        <div>
                          <p className="font-black text-white">SMS Alerts</p>
                          <p className="text-xs text-slate-500 mt-1">Text message reminders</p>
                        </div>
                        <input type="checkbox" className="w-6 h-6 cursor-pointer" />
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* PAYMENTS TRACKER */}
          {activeSector === 'Payments' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              {/* Main Header with Total */}
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-pink-600 rounded-[3rem] blur-2xl opacity-0 group-hover:opacity-20 transition-all"></div>
                <div className="relative bg-gradient-to-br from-purple-950/40 to-pink-950/40 border border-purple-500/30 rounded-[3rem] p-12 overflow-hidden">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -mr-48 -mt-48"></div>
                  <div className="relative z-10">
                    <p className="text-purple-300 text-sm font-black uppercase tracking-widest">Total Balance</p>
                    <h2 className="text-6xl font-black text-white mt-3 mb-2">₹{bookingHistory.reduce((sum, b) => sum + b.price, 0)}</h2>
                    <p className="text-purple-200 text-sm">{bookingHistory.length} transactions completed • 100% Success Rate</p>
                  </div>
                </div>
              </div>

              {/* Quick Stats - 3 Column */}
              <div className="grid grid-cols-3 gap-4">
                <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border border-blue-500/20 p-6 hover:border-blue-500/40 transition-all">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600/0 to-blue-600/0 group-hover:from-blue-600/5 group-hover:to-blue-600/5 transition-all"></div>
                  <div className="relative z-10">
                    <p className="text-blue-300 text-xs font-black uppercase mb-3">Total Spent</p>
                    <p className="text-3xl font-black text-white">₹{bookingHistory.reduce((sum, b) => sum + b.price, 0)}</p>
                    <p className="text-blue-200/60 text-[11px] mt-3">Across all bookings</p>
                  </div>
                </div>
                <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 p-6 hover:border-green-500/40 transition-all">
                  <div className="absolute inset-0 bg-gradient-to-r from-green-600/0 to-green-600/0 group-hover:from-green-600/5 group-hover:to-green-600/5 transition-all"></div>
                  <div className="relative z-10">
                    <p className="text-green-300 text-xs font-black uppercase mb-3">Transactions</p>
                    <p className="text-3xl font-black text-white">{bookingHistory.length}</p>
                    <p className="text-green-200/60 text-[11px] mt-3">All completed</p>
                  </div>
                </div>
                <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-orange-500/10 to-amber-500/10 border border-orange-500/20 p-6 hover:border-orange-500/40 transition-all">
                  <div className="absolute inset-0 bg-gradient-to-r from-orange-600/0 to-orange-600/0 group-hover:from-orange-600/5 group-hover:to-orange-600/5 transition-all"></div>
                  <div className="relative z-10">
                    <p className="text-orange-300 text-xs font-black uppercase mb-3">Average</p>
                    <p className="text-3xl font-black text-white">₹{bookingHistory.length > 0 ? Math.round(bookingHistory.reduce((sum, b) => sum + b.price, 0) / bookingHistory.length) : 0}</p>
                    <p className="text-orange-200/60 text-[11px] mt-3">Per transaction</p>
                  </div>
                </div>
              </div>

              {/* QR Code Payment Option */}
              <div className="bg-gradient-to-br from-white/[0.03] to-white/[0.01] border border-white/10 rounded-3xl p-10 text-center mb-8">
                <h3 className="text-2xl font-black text-white mb-4">Pay via QR Code</h3>
                <p className="text-slate-400 mb-4">Scan the QR code below with your UPI app to pay for your ticket. After payment, click the button below to confirm.</p>
                <div className="flex justify-center mb-6">
                  <QRCodeSVG value="upi://pay?pa=yourupi@bank&pn=TitanX%20Tickets&am=500" size={180} />
                </div>
                <button
                  className="bg-green-500 hover:bg-green-600 text-white font-black px-8 py-3 rounded-2xl text-lg shadow-xl transition-all"
                  onClick={() => {
                    setShowPaymentSuccess(true);
                    setTimeout(() => {
                      setShowPaymentSuccess(false);
                      // Simulate payment and ticket confirmation
                      setPayments(prev => [...prev, { date: new Date().toLocaleDateString(), eventName: 'Sample Event', amount: 500, status: 'Completed' }]);
                      setBookingHistory(prev => [...prev, { id: Date.now(), title: 'Sample Event', date: new Date().toLocaleDateString(), time: '7:00 PM', category: 'Tech', price: 500, seats: 1, maxMembers: 1, booked: true, image: '', ticketId: `TKT-${Date.now()}` }]);
                    }, 2000);
                  }}
                  disabled={showPaymentSuccess}
                >
                  {showPaymentSuccess ? 'Processing...' : 'I have paid, Confirm Ticket'}
                </button>
                {showPaymentSuccess && (
                  <div className="mt-6 text-green-400 font-black text-xl animate-pulse">Payment Successful! Ticket Confirmed.</div>
                )}
              </div>

              {/* Transactions List with Timeline */}
              {bookingHistory.length > 0 ? (
                <div className="space-y-3">
                  {bookingHistory.map((booking, idx) => (
                    <div key={idx} className="group relative">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-purple-500/0 via-purple-500/40 to-purple-500/0 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="bg-gradient-to-r from-white/[0.03] to-white/[0.01] hover:from-white/[0.06] hover:to-white/[0.03] border border-white/10 rounded-2xl p-5 transition-all pl-6 cursor-pointer">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            <div className="text-3xl flex-shrink-0">{['🎭', '🎪', '⚽', '🎸', '🎨'][idx % 5]}</div>
                            <div className="min-w-0 flex-1">
                              <p className="font-black text-white truncate">{booking.title}</p>
                              <p className="text-xs text-slate-400 mt-1">{booking.category} • {booking.timestamp ? new Date(booking.timestamp).toLocaleDateString() : booking.date}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-6 flex-shrink-0">
                            <div className="text-right">
                              <p className="font-black text-lg text-white">₹{booking.price}</p>
                              <div className="flex items-center gap-2 mt-1 justify-end">
                                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                                <p className="text-[10px] text-green-400 font-black">SUCCESS</p>
                              </div>
                            </div>
                            <button className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-purple-500/20 border border-white/10 hover:border-purple-500/30 text-slate-300 hover:text-purple-300 text-[11px] font-black transition-all opacity-0 group-hover:opacity-100">Receipt</button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-gradient-to-br from-white/[0.03] to-white/[0.01] border border-white/10 rounded-3xl p-16 text-center">
                  <p className="text-5xl mb-4">💳</p>
                  <p className="text-white font-black text-lg mb-2">No Payments Yet</p>
                  <p className="text-slate-400 text-sm">Book your first event to start your payment history</p>
                </div>
              )}
  // --- Payment Success State ---
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);

              {/* Category Breakdown */}
              <div className="bg-gradient-to-br from-white/[0.03] to-white/[0.01] border border-white/10 rounded-[2.5rem] p-8">
                <h3 className="text-lg font-black text-white mb-6">Spending by Category</h3>
                <div className="space-y-4">
                  {['Tech', 'Music', 'Sports', 'Arts', 'Elite'].map((cat, idx) => {
                    const catTotal = bookingHistory.filter(b => b.category === cat).reduce((sum, b) => sum + b.price, 0);
                    const total = bookingHistory.reduce((sum, b) => sum + b.price, 0);
                    const percent = total > 0 ? (catTotal / total) * 100 : 0;
                    const colors = ['from-blue-500 to-cyan-500', 'from-purple-500 to-pink-500', 'from-green-500 to-emerald-500', 'from-orange-500 to-amber-500', 'from-red-500 to-pink-500'];
                    return (
                      <div key={idx} className="group">
                        <div className="flex justify-between items-center mb-2">
                          <p className="text-white font-black">{cat}</p>
                          <p className="text-slate-300 text-sm">₹{catTotal}</p>
                        </div>
                        <div className="h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                          <div className={`h-full bg-gradient-to-r ${colors[idx]} rounded-full transition-all duration-500 group-hover:shadow-lg`} style={{width: `${percent}%`}}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* REWARDS/VIP STATUS SECTION */}
          {activeSector === 'Rewards' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-1000">
              <div className="bg-white/[0.02] border border-white/5 rounded-[3.5rem] overflow-hidden shadow-2xl">
                <div className="p-10 border-b border-white/5">
                  <h3 className="text-3xl font-black text-white uppercase tracking-tighter">🎁 Rewards & Points</h3>
                </div>
                <div className="p-10 space-y-6">
                  <div className={`p-8 rounded-3xl border-2 text-center ${isElite ? 'bg-blue-500/20 border-blue-500' : 'bg-cyan-500/20 border-cyan-500'}`}>
                    <p className="text-slate-400 text-sm uppercase font-black mb-2">Your Status</p>
                    <p className="text-4xl font-black mb-2">{isElite ? '👑 ELITE' : '⭐ STANDARD'}</p>
                    <p className="text-sm text-slate-300">{isElite ? 'You have unlocked exclusive benefits!' : `Book ${5 - bookingHistory.length} more events to reach ELITE status`}</p>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                      <h4 className="font-black text-white mb-3">Loyalty Points</h4>
                      <p className="text-3xl font-black text-cyan-400 mb-2">{bookingHistory.length * 100}</p>
                      <p className="text-xs text-slate-400">1 Point = ₹1 Discount</p>
                    </div>
                    <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
                      <h4 className="font-black text-white mb-3">Birthday Bonus</h4>
                      <p className="text-3xl font-black text-purple-400 mb-2">₹500</p>
                      <p className="text-xs text-slate-400">Valid next month</p>
                    </div>
                  </div>
                  <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                    <h4 className="font-black text-white mb-4">Tier Benefits</h4>
                    <ul className="space-y-2 text-sm text-slate-300">
                      <li>✓ 5% discount on all events</li>
                      <li>✓ Early access to new events</li>
                      <li>✓ Free squad member upgrades</li>
                      <li>✓ Monthly special offers</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </section>

      {/* REGISTRATION MODAL (FORGE) */}
      {regForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/98 backdrop-blur-3xl overflow-y-auto">
          <div className={`max-w-[1100px] w-full bg-[#0d1117] border p-8 lg:p-20 rounded-[5rem] grid lg:grid-cols-[1.3fr_1fr] gap-12 shadow-2xl relative transition-all duration-700 ${isElite ? 'border-amber-500/20 shadow-amber-500/10' : 'border-white/10 shadow-cyan-500/10'}`}>
             {isProcessing ? (
                <div className="col-span-2 text-center py-40 animate-pulse"><Cpu size={80} className="mx-auto mb-10 text-cyan-500"/><h3 className="text-3xl font-black italic uppercase text-white tracking-widest">FORGING IDENTITY NODE...</h3></div>
             ) : (
              <>
               <button onClick={() => {setRegForm(null); setTempSquad([]);}} className="absolute top-12 right-12 text-slate-600 hover:text-white transition-all hover:rotate-90 shadow-2xl"><X size={36}/></button>
               <div className="space-y-10 pr-6 max-h-[85vh] overflow-y-auto no-scrollbar pb-10 text-left">
                  <h3 className="text-4xl font-black italic uppercase text-white leading-none tracking-tighter">Syndicate <br/><span className={isElite ? 'text-amber-500' : 'text-cyan-400'}>Initialisation</span></h3>
                  <form onSubmit={handleForge} className="space-y-8">
                    <div className="bg-white/5 p-10 rounded-[3.5rem] border border-white/10 space-y-8 shadow-inner text-left">
                      <p className="text-[10px] font-black text-cyan-500 uppercase tracking-[0.4em] flex items-center gap-3"><User size={14}/> Lead commander Node</p>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="relative">
                          <input required value={rName} placeholder="Full Node Name" className="w-full p-6 bg-black/40 border-2 border-white/10 rounded-[1.5rem] outline-none text-white font-bold focus:border-cyan-500 focus:bg-black/60 transition-all shadow-inner placeholder-shown:border-white/5" onChange={(e) => setRName(e.target.value)} />
                          {rName && <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-emerald-400 font-black">✓</div>}
                        </div>
                        <div className="relative">
                          <select required value={rGender} className="w-full p-6 bg-black/40 border-2 border-white/10 rounded-[1.5rem] text-white text-sm outline-none transition-all focus:border-cyan-500 focus:bg-black/60 shadow-inner" onChange={(e) => setRGender(e.target.value)}>
                           <option value="" className="bg-black">Gender Node</option>
                           <option value="Male" className="bg-black">Male</option>
                           <option value="Female" className="bg-black">Female</option>
                        </select>
                          {rGender && <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-emerald-400 font-black pointer-events-none">✓</div>}
                        </div>
                      </div>
                      <div className="relative">
                        <input required type="email" value={rEmail} placeholder="Authorized email" className="w-full p-6 bg-black/40 border-2 border-white/10 rounded-[1.5rem] text-sm outline-none focus:border-cyan-500 focus:bg-black/60 shadow-inner placeholder-shown:border-white/5" onChange={(e) => setREmail(e.target.value)} />
                        {rEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rEmail) ? <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-emerald-400 font-black">✓</div> : rEmail ? <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-red-400 font-black">✗</div> : null}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="relative">
                          <input required type="password" value={rPassword} placeholder="Set a password" className="w-full p-6 bg-black/40 border-2 border-white/10 rounded-[1.5rem] text-sm outline-none focus:border-cyan-500 focus:bg-black/60 shadow-inner" onChange={(e) => setRPassword(e.target.value)} />
                          {rPassword && <div className={`absolute right-4 top-1/2 transform -translate-y-1/2 font-black ${rPassword.length >= 6 ? 'text-emerald-400' : 'text-orange-400'}`}>{rPassword.length >= 6 ? '✓' : '⚠'}</div>}
                        </div>
                        <div className="relative">
                          <input value={rCollege} placeholder="College / University" className="w-full p-6 bg-black/40 border-2 border-white/10 rounded-[1.5rem] text-sm outline-none focus:border-cyan-500 focus:bg-black/60 shadow-inner" onChange={(e) => setRCollege(e.target.value)} />
                          {rCollege && <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-emerald-400 font-black">✓</div>}
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="relative">
                          <select required value={rYear} onChange={(e) => setRYear(e.target.value)} className="w-full p-6 bg-black/40 border-2 border-white/10 rounded-[1.5rem] text-sm outline-none focus:border-cyan-500 focus:bg-black/60 shadow-inner transition-all">
                            <option value="">Select Year</option>
                            <option value="1st">1st</option>
                            <option value="2nd">2nd</option>
                            <option value="3rd">3rd</option>
                            <option value="4th">4th</option>
                          </select>
                          {rYear && <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-emerald-400 font-black pointer-events-none">✓</div>}
                        </div>
                        <div className="relative">
                          <select value={rDepartment} className="w-full p-6 bg-black/40 border-2 border-white/10 rounded-[1.5rem] text-white text-sm outline-none focus:border-cyan-500 focus:bg-black/60 shadow-inner transition-all" onChange={(e) => setRDepartment(e.target.value)}>
                            <option value="">Select Department</option>
                            <option>Computer Science</option>
                            <option>Information Technology</option>
                            <option>Electronics &amp; Communication</option>
                            <option>Electrical Engineering</option>
                            <option>Mechanical Engineering</option>
                            <option>Civil Engineering</option>
                            <option>Chemical Engineering</option>
                            <option>Biotechnology</option>
                            <option>Aerospace Engineering</option>
                            <option>Biomedical Engineering</option>
                            <option>Business Administration</option>
                            <option>Design</option>
                          </select>
                          {rDepartment && <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-emerald-400 font-black pointer-events-none">✓</div>}
                        </div>
                      </div>
                    </div>

                    {/* Referral Code Input */}
                    <div className="bg-blue-500/5 p-10 rounded-[3.5rem] border border-blue-500/10 space-y-4 shadow-inner">
                      <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em] flex items-center gap-3"><Gift size={14}/> Have a referral code?</p>
                      <div className="relative">
                        <input value={bookingReferralCode} placeholder="Enter referral code (optional)" className="w-full p-6 bg-black/40 border-2 border-blue-500/20 rounded-[1.5rem] text-sm outline-none focus:border-blue-500 focus:bg-black/60 shadow-inner placeholder-shown:border-blue-500/10 transition-all uppercase" onChange={(e) => setBookingReferralCode(e.target.value.toUpperCase())} />
                        {bookingReferralCode && <div className="absolute right-4 top-1/2 transform -translate-y-1/2 text-blue-400 font-black text-sm">✓</div>}
                      </div>
                      {bookingReferralCode && <p className="text-[8px] text-blue-400 font-black">💰 You'll get ₹500 bonus on this booking!</p>}
                    </div>

                      {(regForm.category === 'Tech' || regForm.category === 'Elite') && (
                       <div className="bg-emerald-500/5 p-10 rounded-[3.5rem] border border-emerald-500/10 space-y-6 shadow-inner">
                        <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.4em] flex items-center gap-3"><Users size={14}/> Deploy tactical squad ({tempSquad.length}/4)</p>
                        <div className="grid grid-cols-2 gap-4">
                          <input value={mName} placeholder="Member name" className="p-5 bg-black/40 border border-white/10 rounded-2xl text-xs text-white outline-none focus:border-emerald-500 transition-all shadow-inner" onChange={(e) => setMName(e.target.value)} />
                          <select value={mGender} className="p-5 bg-black/40 border border-white/10 rounded-2xl text-xs text-white outline-none focus:border-emerald-500 transition-all shadow-inner" onChange={(e) => setMGender(e.target.value)}>
                            <option value="" className="bg-black">Gender</option>
                            <option value="Male" className="bg-black">Male</option>
                            <option value="Female" className="bg-black">Female</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <input value={mEmail} placeholder="Member email" className="p-5 bg-black/40 border border-white/10 rounded-2xl text-xs text-white outline-none focus:border-emerald-500 transition-all shadow-inner" onChange={(e) => setMEmail(e.target.value)} />
                          <input value={mPhone} placeholder="Member phone" className="p-5 bg-black/40 border border-white/10 rounded-2xl text-xs text-white outline-none focus:border-emerald-500 transition-all shadow-inner" onChange={(e) => setMPhone(e.target.value)} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <input value={mPassword} placeholder="Password" type="password" className="p-5 bg-black/40 border border-white/10 rounded-2xl text-xs text-white outline-none focus:border-emerald-500 transition-all shadow-inner" onChange={(e) => setMPassword(e.target.value)} />
                          <input value={mCollege} placeholder="College / University" className="p-5 bg-black/40 border border-white/10 rounded-2xl text-xs text-white outline-none focus:border-emerald-500 transition-all shadow-inner" onChange={(e) => setMCollege(e.target.value)} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <select value={mYear} onChange={(e) => setMYear(e.target.value)} className="p-5 bg-black/40 border border-white/10 rounded-2xl text-xs text-white outline-none focus:border-emerald-500 transition-all shadow-inner">
                            <option value="">Year</option>
                            <option value="1st">1st</option>
                            <option value="2nd">2nd</option>
                            <option value="3rd">3rd</option>
                            <option value="4th">4th</option>
                          </select>
                          <select value={mDepartment} onChange={(e) => setMDepartment(e.target.value)} className="p-5 bg-black/40 border border-white/10 rounded-2xl text-xs text-white outline-none focus:border-emerald-500 transition-all shadow-inner">
                            <option value="">Department</option>
                            <option>Computer Science</option>
                            <option>Information Technology</option>
                            <option>Electronics &amp; Communication</option>
                            <option>Electrical Engineering</option>
                            <option>Mechanical Engineering</option>
                            <option>Civil Engineering</option>
                            <option>Chemical Engineering</option>
                            <option>Biotechnology</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-[1fr_60px] gap-4">
                          <div />
                          <button type="button" onClick={addSquadMember} className="bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-2xl hover:bg-emerald-500 transition-all active:scale-90"><Plus size={24}/></button>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-4">{tempSquad.map((m, i) => (<span key={i} className="bg-emerald-500/10 border border-emerald-500/20 px-4 py-2 rounded-full text-[9px] font-bold text-emerald-400 flex items-center gap-3 uppercase animate-in zoom-in">{m.name} <Trash2 size={12} className="text-red-500 cursor-pointer hover:scale-125 transition-transform shadow-xl" onClick={() => setTempSquad(tempSquad.filter((_, idx) => idx !== i))} /></span>))}</div>
                       </div>
                      )}

                    <button 
                      type="submit" 
                      disabled={!rName || !rEmail || !rPassword || !rGender || !rYear}
                      className={`w-full py-8 rounded-[3.5rem] font-black uppercase text-[12px] tracking-[0.6em] shadow-[0_20px_80px_rgba(0,0,0,0.4)] transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed ${isElite ? 'bg-amber-500 text-black shadow-amber-500/30 hover:shadow-amber-500/50 disabled:hover:shadow-amber-500/30' : 'bg-white text-black hover:bg-cyan-500 hover:text-white shadow-cyan-500/20 hover:shadow-cyan-500/40 disabled:hover:shadow-cyan-500/20'}`}
                    >
                      <Zap size={16} />
                      Execute Forge Protocol
                    </button>
                  </form>
               </div>
              </>
             )}
          </div>
        </div>
      )}

      {/* TICKET VIEWER MODAL - CERTIFICATE STYLE with Security Features */}
      {viewTicket && (
        <div className="fixed inset-0 z-[105] bg-black/98 backdrop-blur-3xl overflow-y-auto flex items-start justify-center pt-10 pb-20" onContextMenu={e => e.preventDefault()}>
          
          {/* FEATURE 3A: Screenshot Protection Warning Banner */}
          {isScreenshotDetected && (
            <div className="fixed top-0 left-0 right-0 z-[200] bg-red-600 text-white text-center py-5 shadow-2xl">
              <p className="font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3 animate-pulse">
                🛡️ SCREENSHOT DETECTED — QR CODE PERMANENTLY DESTROYED
              </p>
              <p className="text-[10px] text-red-200 mt-1 tracking-wider">This action is irreversible. The QR code for this ticket can never be recovered.</p>
            </div>
          )}

          {/* FEATURE 3B: Tamper Detection Warning */}
          {isTampered && (
            <div className="fixed top-0 left-0 right-0 z-[200] bg-orange-600 text-white text-center py-4 shadow-2xl">
              <p className="font-black text-sm uppercase tracking-widest flex items-center justify-center gap-3">
                ⚠️ {tamperWarning}
              </p>
            </div>
          )}

          <div ref={ticketRef} className={`max-w-4xl w-full relative animate-in zoom-in duration-500`}>
            
            {/* Outer Frame */}
            <div className={`border-8 rounded-[3rem] p-1 ${
              viewTicket.status === 'EXPIRED' ? 'border-red-500/60 shadow-2xl shadow-red-500/40' :
              viewTicket.status === 'INVALID' ? 'border-orange-500/60 shadow-2xl shadow-orange-500/40' :
              isElite ? 'border-amber-500/60 shadow-2xl shadow-amber-500/40' : 'border-cyan-400/60 shadow-2xl shadow-cyan-400/40'
            }`}>
              
              {/* Inner Certificate */}
              <div className="bg-gradient-to-br from-[#0a0e1a] via-[#0d1117] to-[#010409] p-12 lg:p-16 rounded-[2.5rem] relative overflow-hidden">
                
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-5">
                  <div className={`absolute top-0 right-0 w-96 h-96 ${isElite ? 'bg-amber-500' : 'bg-cyan-500'} blur-3xl rounded-full`}></div>
                  <div className={`absolute bottom-0 left-0 w-96 h-96 ${isElite ? 'bg-amber-500' : 'bg-cyan-500'} blur-3xl rounded-full`}></div>
                </div>

                {/* Close Button */}
                <button onClick={() => { setViewTicket(null); setQrBlurred(false); setIsTampered(false); setTamperWarning(''); setScanResult(null); }} className="absolute top-6 right-6 z-10 text-slate-600 hover:text-white transition-all hover:rotate-90 bg-white/5 p-2 rounded-full hover:bg-white/10">
                  <X size={24}/>
                </button>

                {/* ================== FEATURE 1: EXPIRY COUNTDOWN BANNER ================== */}
                {viewTicket.expiryTime && (
                  <div className={`relative z-10 mb-6 p-5 rounded-2xl border-2 flex items-center justify-between ${
                    viewTicket.status === 'EXPIRED' 
                      ? 'bg-red-500/10 border-red-500/40' 
                      : 'bg-cyan-500/5 border-cyan-500/20'
                  }`}>
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                        viewTicket.status === 'EXPIRED' ? 'bg-red-500/20' : 'bg-cyan-500/20'
                      }`}>
                        <Clock size={24} className={viewTicket.status === 'EXPIRED' ? 'text-red-400' : 'text-cyan-400'} />
                      </div>
                      <div>
                        <p className="text-[9px] font-black uppercase tracking-[0.3em] text-slate-500">
                          {viewTicket.status === 'EXPIRED' ? 'Self-Destruct Protocol Activated' : 'Time Until Self-Destruct'}
                        </p>
                        <p className={`text-2xl font-mono font-black ${
                          viewTicket.status === 'EXPIRED' ? 'text-red-400' : 'text-cyan-300'
                        }`}>
                          {viewTicket.status === 'EXPIRED' 
                            ? '⏰ TICKET EXPIRED — NO LONGER VALID' 
                            : expiryCountdowns[viewTicket.ticketId!] || 'Calculating...'
                          }
                        </p>
                      </div>
                    </div>
                    {viewTicket.status !== 'EXPIRED' && (
                      <div className="text-right hidden sm:block">
                        <p className="text-[8px] text-slate-500 font-mono uppercase">Expiry</p>
                        <p className="text-xs text-slate-400 font-mono">{new Date(viewTicket.expiryTime).toLocaleString()}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* ================== FEATURE 2: EVENT JOURNEY TIMELINE ================== */}
                {viewTicket.journey && (
                  <div className="relative z-10 mb-8 p-6 bg-white/[0.02] border border-white/10 rounded-2xl">
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-6">Event Journey Timeline</h4>
                    <div className="flex items-center justify-between relative">
                      {/* Progress line behind */}
                      <div className="absolute top-6 left-8 right-8 h-1 bg-white/10 rounded-full"></div>
                      <div className="absolute top-6 left-8 h-1 rounded-full transition-all duration-1000" style={{
                        width: viewTicket.journey.stages.rewarded.completed ? '100%' :
                               viewTicket.journey.stages.attended.completed ? '66%' :
                               viewTicket.journey.stages.confirmed.completed ? '33%' : '0%',
                        background: isElite ? 'linear-gradient(90deg, #f59e0b, #d97706)' : 'linear-gradient(90deg, #06b6d4, #3b82f6)'
                      }}></div>
                      
                      {/* Stage nodes */}
                      {[
                        { key: 'booked', label: 'Booked', icon: '🎫', desc: 'Payment confirmed' },
                        { key: 'confirmed', label: 'Confirmed', icon: '✅', desc: 'Blockchain verified' },
                        { key: 'attended', label: 'Attended', icon: '📍', desc: 'QR scanned at venue' },
                        { key: 'rewarded', label: 'Rewarded', icon: '🏆', desc: 'NFT/Reward issued' }
                      ].map((stage, idx) => {
                        const stageData = viewTicket.journey!.stages[stage.key as keyof typeof viewTicket.journey.stages]
                        const isCompleted = stageData?.completed
                        const isCurrent = viewTicket.journey!.currentStage === stage.key
                        return (
                          <div key={stage.key} className="flex flex-col items-center relative z-10 flex-1">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl transition-all duration-500 border-2 ${
                              isCompleted 
                                ? `${isElite ? 'bg-amber-500 border-amber-400' : 'bg-cyan-500 border-cyan-400'} shadow-lg` 
                                : isCurrent 
                                  ? `${isElite ? 'bg-amber-500/20 border-amber-500' : 'bg-cyan-500/20 border-cyan-500'} animate-pulse`
                                  : 'bg-white/5 border-white/20'
                            }`}>
                              {stage.icon}
                            </div>
                            <p className={`text-[9px] font-black uppercase tracking-wider mt-3 ${isCompleted ? 'text-white' : 'text-slate-600'}`}>
                              {stage.label}
                            </p>
                            <p className="text-[7px] text-slate-500 mt-1 text-center max-w-[80px]">{stage.desc}</p>
                            {isCompleted && stageData?.timestamp && (
                              <p className="text-[7px] text-slate-600 mt-1 font-mono">
                                {new Date(stageData.timestamp).toLocaleDateString()}
                              </p>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )}

                {/* Event Image Banner */}
                <div className="relative z-10 mb-8 rounded-3xl overflow-hidden h-64 border-4 border-white/20 shadow-2xl">
                  <img 
                    src={viewTicket.image} 
                    alt={viewTicket.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-transparent to-black/40"></div>
                  {/* Expired overlay */}
                  {viewTicket.status === 'EXPIRED' && (
                    <div className="absolute inset-0 bg-red-900/60 flex items-center justify-center">
                      <p className="text-4xl font-black text-white uppercase tracking-widest rotate-[-15deg] border-4 border-white/60 px-8 py-4 bg-red-600/80 rounded-xl">EXPIRED</p>
                    </div>
                  )}
                  {viewTicket.status === 'INVALID' && (
                    <div className="absolute inset-0 bg-orange-900/60 flex items-center justify-center">
                      <p className="text-4xl font-black text-white uppercase tracking-widest rotate-[-15deg] border-4 border-white/60 px-8 py-4 bg-orange-600/80 rounded-xl">INVALID</p>
                    </div>
                  )}
                </div>

                {/* Certificate Header */}
                <div className="relative z-10 text-center mb-12 pb-8 border-b-2 border-gradient-to-r from-transparent via-white/20 to-transparent">
                  <div className={`inline-block px-6 py-3 rounded-full border ${isElite ? 'border-amber-500/40 bg-amber-500/5' : 'border-cyan-500/40 bg-cyan-500/5'} mb-6`}>
                    <p className={`text-[10px] font-black uppercase tracking-[0.3em] ${isElite ? 'text-amber-400' : 'text-cyan-400'}`}>✓ Blockchain Verified</p>
                  </div>
                  <h2 className="text-5xl lg:text-6xl font-black italic uppercase text-white tracking-tighter mb-3">Event Ticket</h2>
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.4em]">Official Digital Pass</p>
                </div>

                {/* Main Content Grid */}
                <div className="relative z-10 space-y-12">
                  
                  {/* Event & QR Code Section */}
                  <div className="grid lg:grid-cols-[2fr_1fr] gap-12 items-start">
                    
                    {/* Event Details */}
                    <div className="space-y-10">
                      {/* Event Title */}
                      <div>
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] mb-4">Event Name</p>
                        <h3 className="text-4xl lg:text-5xl font-black text-white uppercase leading-tight break-words">{viewTicket.title}</h3>
                      </div>

                      {/* Event Details Grid */}
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl text-center">
                          <p className="text-[8px] font-black text-slate-500 uppercase tracking-wider mb-3">Category</p>
                          <p className={`text-lg font-black uppercase ${isElite ? 'text-amber-400' : 'text-cyan-400'}`}>{viewTicket.category}</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl text-center">
                          <p className="text-[8px] font-black text-slate-500 uppercase tracking-wider mb-3">Date</p>
                          <p className="text-lg font-black text-white">{viewTicket.date}</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl text-center">
                          <p className="text-[8px] font-black text-slate-500 uppercase tracking-wider mb-3">Time</p>
                          <p className="text-lg font-black text-cyan-400">{viewTicket.time}</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl text-center">
                          <p className="text-[8px] font-black text-slate-500 uppercase tracking-wider mb-3">Price</p>
                          <p className="text-xl font-black text-white">{formatINR(viewTicket.price)}</p>
                        </div>
                        <div className="bg-emerald-500/10 border border-emerald-500/30 p-6 rounded-2xl text-center">
                          <p className="text-[8px] font-black text-emerald-400 uppercase tracking-wider mb-3">Max Members</p>
                          <p className="text-lg font-black text-emerald-400">{viewTicket.maxMembers}</p>
                        </div>
                        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl text-center">
                          <p className="text-[8px] font-black text-slate-500 uppercase tracking-wider mb-3">Available Seats</p>
                          <p className="text-lg font-black text-white">{viewTicket.seats}</p>
                        </div>
                        {/* Dynamic Status Badge */}
                        {(() => {
                          const st = getTicketStatus(viewTicket)
                          return (
                            <div className={`${st.bg} border p-6 rounded-2xl text-center`}>
                              <p className={`text-[8px] font-black uppercase tracking-wider mb-3 ${st.color}`}>Status</p>
                              <p className={`text-lg font-black ${st.color}`}>{st.label === 'VALID' ? '✅' : st.label === 'EXPIRED' ? '⏰' : '⚠️'} {st.label}</p>
                            </div>
                          )
                        })()}
                      </div>
                    </div>

                    {/* QR Code - LARGE — with blur protection */}
                    <div className="flex flex-col items-center gap-6 bg-gradient-to-br from-white/10 to-black/20 p-12 rounded-3xl border-2 border-white/20 backdrop-blur relative">
                      
                      {/* FEATURE 3A: QR permanently destroyed on screenshot detection */}
                      {(qrBlurred || viewTicket.status === 'EXPIRED' || viewTicket.status === 'INVALID' || viewTicket.status === 'USED' || isTampered || (viewTicket.ticketId && qrDisabledTickets.has(viewTicket.ticketId))) ? (
                        <div className="flex flex-col items-center justify-center gap-6 py-12 px-8">
                          <div className="w-[320px] h-[320px] bg-black/60 border-4 border-red-500/40 rounded-3xl flex flex-col items-center justify-center gap-5 relative overflow-hidden">
                            {/* Diagonal strike-through lines */}
                            <div className="absolute inset-0">
                              <div className="absolute top-0 left-0 w-full h-full border-red-500/20">
                                <div className="absolute top-0 left-0 w-[150%] h-0.5 bg-red-500/40 origin-top-left rotate-45"></div>
                                <div className="absolute bottom-0 left-0 w-[150%] h-0.5 bg-red-500/40 origin-bottom-left -rotate-45"></div>
                              </div>
                            </div>
                            <ShieldAlert size={64} className={`${viewTicket.status === 'USED' ? 'text-blue-500' : 'text-red-500'} animate-pulse`} />
                            <div className="text-center space-y-2 relative z-10">
                              <p className={`text-lg font-black uppercase tracking-widest ${viewTicket.status === 'USED' ? 'text-blue-400' : 'text-red-400'}`}>
                                {viewTicket.status === 'USED' ? 'TICKET USED' : 'QR DESTROYED'}
                              </p>
                              <p className="text-[10px] text-red-400/70 uppercase tracking-wider font-bold">
                                {viewTicket.status === 'USED' ? `Scanned at ${viewTicket.scannedAt ? new Date(viewTicket.scannedAt).toLocaleString() : 'event'}` :
                                 viewTicket.status === 'EXPIRED' ? 'Ticket has expired — QR permanently invalidated' :
                                 (viewTicket.ticketId && qrDisabledTickets.has(viewTicket.ticketId)) ? 'Screenshot detected — QR permanently destroyed' :
                                 viewTicket.status === 'INVALID' ? 'Tamper detected — QR permanently invalidated' :
                                 isTampered ? 'Integrity compromised — QR permanently invalidated' :
                                 'Security violation — QR permanently destroyed'}
                              </p>
                              <p className="text-[8px] text-slate-600 mt-3">{viewTicket.status === 'USED' ? 'This ticket has been used for entry.' : 'This action is irreversible. Book a new ticket.'}</p>
                            </div>
                          </div>
                        </div>
                      ) : (
                      <div className="relative">
                        {/* QR Code Glow Effect */}
                        <div className={`absolute -inset-6 rounded-2xl blur-2xl opacity-50 ${isElite ? 'bg-amber-500/40' : 'bg-cyan-500/40'}`}></div>
                        
                        {/* QR Code Container with Dynamic Rotating QR */}
                        <div className={`relative bg-white p-8 rounded-3xl shadow-2xl border-4 ${isElite ? 'border-amber-500/50' : 'border-cyan-500/50'}`}>
                          <QRCodeSVG value={dynamicQrValue || viewTicket.ticketId!} size={320} level="H" includeMargin={true} />
                        </div>

                        {/* FEATURE 4: Dynamic QR Countdown Ring */}
                        {dynamicQrValue && (
                          <div className="absolute -top-4 -right-4 flex flex-col items-center">
                            <div className="relative w-16 h-16">
                              <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                                <circle cx="32" cy="32" r="28" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
                                <circle cx="32" cy="32" r="28" fill="none" stroke={qrRefreshCountdown <= 5 ? '#ef4444' : isElite ? '#f59e0b' : '#06b6d4'} strokeWidth="4"
                                  strokeDasharray={`${(qrRefreshCountdown / 30) * 175.93} 175.93`}
                                  strokeLinecap="round"
                                  className="transition-all duration-1000 ease-linear"
                                />
                              </svg>
                              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 rounded-full">
                                <span className={`text-sm font-black ${qrRefreshCountdown <= 5 ? 'text-red-400 animate-pulse' : isElite ? 'text-amber-400' : 'text-cyan-400'}`}>
                                  {qrRefreshCountdown}s
                                </span>
                              </div>
                            </div>
                            <p className="text-[7px] text-slate-400 font-black uppercase tracking-widest mt-1">Refresh</p>
                          </div>
                        )}

                        {/* Rate limit warning */}
                        {qrRateLimited && (
                          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-red-500/90 text-white text-[8px] font-bold px-4 py-1.5 rounded-full whitespace-nowrap">
                            ⚠️ Rate limited — suspicious activity
                          </div>
                        )}
                      </div>
                      )}
                      
                      <div className="text-center space-y-2">
                        <p className="text-xl font-black text-white uppercase tracking-widest">
                          {dynamicQrValue ? '🔄 DYNAMIC QR — ROTATING' : 'SCAN TO VERIFY'}
                        </p>
                        <p className={`text-lg font-mono font-black ${isElite ? 'text-amber-400' : 'text-cyan-400'}`}>{viewTicket.ticketId}</p>
                        {dynamicQrValue ? (
                          <p className="text-[10px] text-cyan-400/70 uppercase tracking-wider">QR refreshes every 30s • Cannot be screenshot-replayed</p>
                        ) : (
                          <p className="text-[10px] text-slate-400 uppercase tracking-wider">This QR code proves your ticket validity</p>
                        )}
                      </div>

                      {/* FEATURE 5: Scan Simulation Button */}
                      {viewTicket.status === 'CONFIRMED' && viewTicket.ticketId && (
                        <div className="w-full space-y-3">
                          <button
                            onClick={() => handleScanTicket(viewTicket.ticketId!)}
                            disabled={isScanning}
                            className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black uppercase tracking-widest rounded-2xl transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                          >
                            <Scan size={20} />
                            {isScanning ? 'Scanning...' : 'Simulate Entry Scan'}
                          </button>
                        </div>
                      )}

                      {/* Scan Result Display */}
                      {scanResult && (
                        <div className={`w-full p-5 rounded-2xl border-2 ${
                          scanResult.admitted ? 'bg-emerald-500/10 border-emerald-500/40' :
                          scanResult.reason === 'DUPLICATE_SCAN' ? 'bg-orange-500/10 border-orange-500/40' :
                          'bg-red-500/10 border-red-500/40'
                        }`}>
                          <div className="flex items-center gap-3 mb-2">
                            {scanResult.admitted ? (
                              <CheckCircle size={24} className="text-emerald-400" />
                            ) : scanResult.reason === 'DUPLICATE_SCAN' ? (
                              <AlertTriangle size={24} className="text-orange-400 animate-pulse" />
                            ) : (
                              <ShieldAlert size={24} className="text-red-400" />
                            )}
                            <p className={`text-sm font-black uppercase tracking-wider ${
                              scanResult.admitted ? 'text-emerald-400' : scanResult.reason === 'DUPLICATE_SCAN' ? 'text-orange-400' : 'text-red-400'
                            }`}>
                              {scanResult.admitted ? 'Entry Granted' : scanResult.reason === 'DUPLICATE_SCAN' ? 'Duplicate Detected!' : 'Entry Denied'}
                            </p>
                          </div>
                          <p className="text-xs text-slate-300">{scanResult.message}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* FEATURE 3B: Integrity Hash Display */}
                  {viewTicket.integrityHash && (
                    <div className={`p-6 rounded-2xl border-2 ${isTampered ? 'bg-red-500/10 border-red-500/30' : 'bg-emerald-500/5 border-emerald-500/20'}`}>
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <Shield size={18} className={isTampered ? 'text-red-400' : 'text-emerald-400'} />
                          <p className={`text-[9px] font-black uppercase tracking-[0.3em] ${isTampered ? 'text-red-400' : 'text-emerald-400'}`}>
                            {isTampered ? '✕ Integrity Check FAILED' : '✓ Integrity Verified'}
                          </p>
                        </div>
                        <Shield size={16} className={isTampered ? 'text-red-400' : 'text-emerald-400/40'} />
                      </div>
                      <div className="bg-black/40 p-3 rounded-xl border border-white/5">
                        <p className="text-[9px] font-mono text-slate-500 break-all">SHA-256: {viewTicket.integrityHash}</p>
                      </div>
                    </div>
                  )}

                  {/* Divider */}
                  <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>

                  {/* Ticket Information */}
                  <div className="grid lg:grid-cols-3 gap-6">
                    <div className="bg-white/5 border border-white/10 p-8 rounded-2xl space-y-4">
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">Ticket ID</p>
                      <p className="text-2xl font-mono font-black text-cyan-400 break-all">{viewTicket.ticketId}</p>
                      <p className="text-[8px] text-slate-600">Unique identifier</p>
                    </div>

                    <div className="bg-white/5 border border-white/10 p-8 rounded-2xl space-y-4">
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">Block #</p>
                      <p className="text-2xl font-mono font-black text-emerald-400">{viewTicket.blockNumber}</p>
                      <p className="text-[8px] text-slate-600">Blockchain verified</p>
                    </div>

                    <div className="bg-white/5 border border-white/10 p-8 rounded-2xl space-y-4">
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">Timestamp</p>
                      <p className="text-sm font-mono font-black text-slate-300 line-clamp-2">{viewTicket.timestamp ? new Date(viewTicket.timestamp).toLocaleString() : 'N/A'}</p>
                      <p className="text-[8px] text-slate-600">Transaction time</p>
                    </div>
                  </div>

                  {/* Transaction Hash */}
                  <div className="bg-slate-900/40 border border-white/10 p-8 rounded-2xl">
                    <p className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Transaction Hash</p>
                    <div className="bg-black/60 p-4 rounded-xl border border-white/5">
                      <p className="text-xs font-mono text-slate-400 break-all">{viewTicket.txHash}</p>
                    </div>
                  </div>

                  {/* Lead Details Card */}
                  {viewTicket.leadDetails && (
                    <div className={`border-2 rounded-2xl p-10 ${isElite ? 'bg-amber-500/5 border-amber-500/20' : 'bg-cyan-500/5 border-cyan-500/20'}`}>
                      <h4 className={`text-lg font-black uppercase tracking-wide mb-8 ${isElite ? 'text-amber-400' : 'text-cyan-400'}`}>Lead Passenger Details</h4>
                      
                      <div className="flex gap-8 items-start mb-8">
                        {/* Avatar */}
                        <img 
                          src={viewTicket.leadDetails.avatar} 
                          alt={viewTicket.leadDetails.name} 
                          className={`w-32 h-32 rounded-2xl border-4 shadow-2xl flex-shrink-0 ${isElite ? 'border-amber-500/40' : 'border-cyan-500/40'}`} 
                        />
                        
                        {/* Info */}
                        <div className="flex-1 space-y-6">
                          <div>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Full Name</p>
                            <p className="text-2xl font-black text-white uppercase">{viewTicket.leadDetails.name}</p>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-8">
                            <div>
                              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Email</p>
                              <p className="text-sm text-slate-300">{viewTicket.leadDetails.email}</p>
                            </div>
                            <div>
                              <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2">Gender</p>
                              <p className="text-sm text-slate-300 uppercase">{viewTicket.leadDetails.gender}</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Signature */}
                      {viewTicket.leadDetails.signature && (
                        <div className="border-t border-white/10 pt-8">
                          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Digital Signature</p>
                          <div className="bg-black/40 p-4 rounded-xl border border-white/10">
                            <img src={viewTicket.leadDetails.signature} alt="Signature" className="w-full h-24 object-contain" />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Squad Members */}
                  {viewTicket.teamMembers && viewTicket.teamMembers.length > 0 && (
                    <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-10">
                      <h4 className="text-lg font-black text-emerald-400 uppercase tracking-wide mb-8">Squad Members ({viewTicket.teamMembers.length})</h4>
                      <div className="grid lg:grid-cols-2 gap-6">
                        {viewTicket.teamMembers.map((member, idx) => (
                          <div key={idx} className="bg-black/40 border border-emerald-500/20 p-6 rounded-xl flex gap-4 items-start">
                            <img src={member.avatar} alt={member.name} className="w-14 h-14 rounded-lg border border-white/10 flex-shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="font-black text-white uppercase text-sm mb-1">{member.name}</p>
                              <p className="text-[9px] text-slate-400 break-all">{member.email}</p>
                              <p className="text-[9px] text-slate-500 mt-2 uppercase">{member.gender}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Footer - Actions */}
                  <div className="border-t border-white/10 pt-10 flex flex-col sm:flex-row gap-4 justify-center">
                    <button 
                      onClick={() => window.print()} 
                      className={`flex-1 px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest transition-all shadow-lg active:scale-95 ${isElite ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-black hover:from-amber-400 hover:to-amber-500' : 'bg-gradient-to-r from-cyan-500 to-blue-500 text-black hover:from-cyan-400 hover:to-blue-400'}`}
                    >
                      🖨️ Print Ticket
                    </button>
                    <button 
                      onClick={() => {
                        const text = `Ticket ID: ${viewTicket.ticketId}\nEvent: ${viewTicket.title}\nLead: ${viewTicket.leadDetails?.name}`;
                        navigator.share?.({ title: 'Event Ticket', text });
                      }} 
                      className="flex-1 px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest bg-white/10 text-white hover:bg-white/20 transition-all shadow-lg active:scale-95"
                    >
                      📤 Share
                    </button>
                    <button 
                      onClick={() => { setViewTicket(null); setQrBlurred(false); setIsTampered(false); setTamperWarning(''); setScanResult(null); }} 
                      className="flex-1 px-10 py-4 rounded-2xl font-black text-[11px] uppercase tracking-widest bg-white/5 text-white hover:bg-white/10 transition-all shadow-lg active:scale-95"
                    >
                      ✓ Close
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* FOOTER TICKER */}
      <footer className="fixed bottom-0 left-20 lg:left-64 right-0 bg-[#010409]/95 border-t border-white/5 backdrop-blur-3xl py-3.5 px-10 z-[100] flex justify-between items-center overflow-hidden shadow-[0_-10px_50px_rgba(0,0,0,1)]">
         <div className="flex gap-24 animate-marquee whitespace-nowrap text-[10px] font-mono text-emerald-500/60 uppercase italic font-black">
            <span>● SYNCING_BLOCK_#{currentBlock}...</span>
            <span>● STATUS: OPERATIONAL [99.9%]...</span>
            <span>● SECURITY_GATE: LINKED_TO_MASTER_PIN...</span>
            <span>● CURRENT_IDENTITY: {authName.toUpperCase()}...</span>
         </div>
      </footer>

      <style jsx global>{`
        @keyframes scan { 0% { top: 0%; opacity: 0.1; } 50% { opacity: 1; } 100% { top: 100%; opacity: 0.1; } }
        .animate-scan { animation: scan 3.5s linear infinite; }
        @keyframes marquee { 0% { transform: translateX(100%); } 100% { transform: translateX(-100%); } }
        .animate-marquee { animation: marquee 35s linear infinite; }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin-slow { animation: spin-slow 25s linear infinite; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        canvas { touch-action: none; }
        @media print {
          body { background: white; }
          * { box-shadow: none !important; }
        }
      `}</style>
    </main>
  )
}