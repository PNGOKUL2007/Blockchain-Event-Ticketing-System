'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function EliteAuthPortal() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isHovered, setIsHovered] = useState(false)
  const router = useRouter()

  const handleEntry = (e: React.FormEvent) => {
    e.preventDefault()
    
    // Store data for the Dashboard to display in the top-right corner
    localStorage.setItem('isLoggedIn', 'true')
    localStorage.setItem('userName', name)
    localStorage.setItem('userEmail', email)
    
    // Smooth transition to Dashboard
    router.push('/')
  }

  return (
    <main className="min-h-screen bg-[#020617] flex items-center justify-center p-6 font-sans selection:bg-cyan-500/30">
      {/* Dynamic Background Glow */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full"></div>
      </div>

      <div 
        className={`w-full max-w-md bg-white/[0.02] border border-white/10 p-10 md:p-14 rounded-[4rem] backdrop-blur-3xl shadow-2xl transition-all duration-700 ${isHovered ? 'border-cyan-500/30 shadow-cyan-500/5' : ''}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-gradient-to-br from-cyan-400 to-blue-600 rounded-[1.5rem] mx-auto mb-6 flex items-center justify-center font-black italic text-3xl text-white shadow-xl shadow-cyan-500/20 rotate-6 hover:rotate-0 transition-transform duration-500">
            X
          </div>
          <h2 className="text-4xl font-black italic text-white tracking-tighter uppercase leading-none">
            Arena<span className="text-cyan-400">Entry</span>
          </h2>
          <p className="text-slate-500 text-[10px] font-black mt-4 uppercase tracking-[0.4em]">Initialize Your Identity</p>
        </div>

        <form onSubmit={handleEntry} className="space-y-6">
          {/* NAME INPUT */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Full Name</label>
            <input 
              required 
              type="text" 
              placeholder="Gokul Pro"
              className="w-full p-5 bg-white/5 border border-white/10 rounded-[1.5rem] outline-none focus:border-cyan-500 text-white transition-all placeholder:text-slate-700 font-medium"
              onChange={(e) => setName(e.target.value)} 
            />
          </div>

          {/* EMAIL INPUT */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Email Address</label>
            <input 
              required 
              type="email" 
              placeholder="gokul@arena.com"
              className="w-full p-5 bg-white/5 border border-white/10 rounded-[1.5rem] outline-none focus:border-cyan-500 text-white transition-all placeholder:text-slate-700 font-medium"
              onChange={(e) => setEmail(e.target.value)} 
            />
          </div>

          {/* PASSWORD INPUT */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Security Key</label>
            <input 
              required 
              type="password" 
              placeholder="••••••••"
              className="w-full p-5 bg-white/5 border border-white/10 rounded-[1.5rem] outline-none focus:border-cyan-500 text-white transition-all placeholder:text-slate-700 tracking-[0.3em]"
              onChange={(e) => setPassword(e.target.value)} 
            />
          </div>

          <div className="pt-4">
            <button 
              type="submit" 
              className="w-full py-6 bg-cyan-600 hover:bg-cyan-400 text-white hover:text-[#020617] rounded-[1.8rem] font-black uppercase text-xs tracking-[0.3em] transition-all duration-500 shadow-2xl shadow-cyan-500/10 hover:shadow-cyan-400/20 active:scale-95"
            >
              Verify & Enter
            </button>
          </div>
        </form>

        <p className="text-center text-slate-600 text-[9px] font-black uppercase tracking-widest mt-10">
          Secure Blockchain Authentication v4.0
        </p>
      </div>
    </main>
  )
}