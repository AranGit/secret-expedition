import React from 'react';
import Link from 'next/link';

export default function TutorialPage() {
  return (
    <div className="min-h-screen bg-[#050B14] text-gray-300 font-mono p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-10 text-center border-b border-cyan-500/30 pb-6">
          <p className="text-cyan-500 text-sm tracking-[0.3em] uppercase mb-2">Classified Document: Epsilon-Vector</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-widest drop-shadow-[0_0_8px_rgba(0,229,255,0.8)]">
            MISSION BRIEFING
          </h1>
          <p className="mt-4 text-gray-400">Standard Operating Procedures for Asymmetric Deep-Sector Extraction</p>
        </header>

        <section className="space-y-12">
          {/* Directive */}
          <div className="bg-[#0A1120] border border-cyan-500/20 p-6 rounded-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500"></div>
            <h2 className="text-2xl text-cyan-400 mb-4 flex items-center gap-2">
              <span className="text-xl">01 //</span> PRIMARY DIRECTIVE
            </h2>
            <p className="leading-relaxed mb-4">
              Welcome, Operative. You are leading a blind extraction mission into an anomalous labyrinth. The labyrinth is shifting, pitch-black, and saturated with hostile anomalies.
            </p>
            <p className="leading-relaxed text-cyan-100">
              Your goal: <strong className="text-cyan-400">Locate the Extraction Zone (Exit) before your life-support systems (Oxygen) completely fail.</strong> Survival requires absolute synchronization between the field leader and the overwatch specialists.
            </p>
          </div>

          {/* Classes */}
          <div>
            <h2 className="text-2xl text-cyan-400 mb-6 flex items-center gap-2 border-b border-gray-800 pb-2">
              <span className="text-xl">02 //</span> OPERATIVE CLASSES
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-900/50 p-5 border border-amber-500/20 rounded shadow-[0_0_10px_rgba(255,152,0,0.05)]">
                <h3 className="text-amber-500 font-bold mb-2">📡 COMMANDER</h3>
                <p className="text-sm leading-relaxed">
                  The boots on the ground. Only you can physically navigate the labyrinth. You are utterly blind to anomalies and supply caches. You must blindly trust your specialists&apos; pings to navigate safely.
                </p>
              </div>
              <div className="bg-gray-900/50 p-5 border border-emerald-500/20 rounded shadow-[0_0_10px_rgba(16,185,129,0.05)]">
                <h3 className="text-emerald-500 font-bold mb-2">👁️ SCOUT</h3>
                <p className="text-sm leading-relaxed">
                  Tactical overwatch. You cannot move the team, but through your neuro-link, you can perceive deadly <strong className="text-red-400">Hazards</strong> in the dark. It is your duty to steer the Commander away from traps.
                </p>
              </div>
              <div className="bg-gray-900/50 p-5 border border-purple-500/20 rounded shadow-[0_0_10px_rgba(168,85,247,0.05)]">
                <h3 className="text-purple-400 font-bold mb-2">📦 HOARDER</h3>
                <p className="text-sm leading-relaxed">
                  Logistics overwatch. You cannot move the team, but your thermal optics detect hidden <strong className="text-green-400">Supply Caches</strong>. Guide the Commander to these caches to restore team morale.
                </p>
              </div>
            </div>
          </div>

          {/* AP System */}
          <div className="bg-[#0A1120] border border-gray-800 p-6 rounded-lg">
            <h2 className="text-2xl text-cyan-400 mb-4 flex items-center gap-2">
              <span className="text-xl">03 //</span> TACTICAL BUDGET (ACTION POINTS)
            </h2>
            <p className="leading-relaxed mb-4">
              Every coordinated move costs Action Points (AP). Your squad shares a strict budget of <strong className="text-white">10 AP per turn</strong>. If you run out of AP, you are paralyzed until you execute an &ldquo;End Turn&rdquo; command.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mt-6">
              <li className="flex justify-between border-b border-gray-800 py-2">
                <span>Navigate (Move 1 Tile)</span> <span className="text-amber-500 font-bold">2 AP</span>
              </li>
              <li className="flex justify-between border-b border-gray-800 py-2">
                <span>Social Ping (Roger, Wait...)</span> <span className="text-cyan-500 font-bold">0 AP (FREE)</span>
              </li>
              <li className="flex justify-between border-b border-gray-800 py-2">
                <span>Tactical Ping (Danger, Loot)</span> <span className="text-amber-500 font-bold">1 AP</span>
              </li>
              <li className="flex justify-between border-b border-gray-800 py-2">
                <span>Decrypt Incoming Signal</span> <span className="text-amber-500 font-bold">1 AP</span>
              </li>
              <li className="flex justify-between border-b border-gray-800 py-2">
                <span>Deep Scan (Boost Signal)</span> <span className="text-amber-500 font-bold">3 AP</span>
              </li>
            </ul>
          </div>

          {/* Vitals */}
          <div>
            <h2 className="text-2xl text-cyan-400 mb-6 flex items-center gap-2 border-b border-gray-800 pb-2">
              <span className="text-xl">04 //</span> VITAL METRICS & PSYCHOLOGY
            </h2>
            <div className="space-y-6">
              <div className="bg-gray-900/30 p-4 border-l-4 border-cyan-500">
                <h3 className="text-cyan-400 font-bold mb-2">OXYGEN (O2)</h3>
                <p className="text-sm">
                  The mission clock. Every movement step burns 2 units of Oxygen. If Oxygen hits 0%, the mission is a catastrophic failure.
                </p>
              </div>
              <div className="bg-gray-900/30 p-4 border-l-4 border-blue-500">
                <h3 className="text-blue-400 font-bold mb-2">MORALE (Psychological Integrity)</h3>
                <p className="text-sm mb-3">
                  Traps inflict severe psychological trauma (-10 Morale). Collecting Supply Caches restores confidence (+5 Morale). Pay close attention to this metric.
                </p>
                <div className="bg-black/40 p-3 rounded text-xs space-y-2 border border-gray-800">
                  <p><strong className="text-orange-400">CRITICAL FATIGUE (Morale ≤ 20):</strong> AP restoration is severely handicapped. Ending a turn will only grant 7 AP instead of 10. Communication networks will stutter.</p>
                  <p><strong className="text-red-500">PANIC BREATHING (Morale = 0):</strong> Total psychological collapse. The Commander begins hyperventilating, burning 4 Oxygen per step instead of 2. Recover supplies immediately.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Anomalies */}
          <div className="bg-[#0A1120] border border-gray-800 p-6 rounded-lg">
            <h2 className="text-2xl text-cyan-400 mb-4 flex items-center gap-2">
              <span className="text-xl">05 //</span> ANOMALOUS ENVIRONMENT
            </h2>
            
            <div className="mb-6">
              <h3 className="text-amber-500 font-bold mb-2 flex items-center gap-2">
                <span className="text-lg">☢️</span> ORGANIC HAZARD SPREADING
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                The traps are alive. At the end of every turn, there is a 15% probability that an existing trap will multiply and infect an adjacent floor tile. Moving slowly allows the maze to suffocate you.
              </p>
            </div>

            <div>
              <h3 className="text-cyan-300 font-bold mb-2 flex items-center gap-2">
                <span className="text-lg">📡</span> DATA TERMINALS
              </h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                Hidden deep in the labyrinth are archaic Data Terminals. Stepping onto a terminal activates the Nav-Radar, permanently piercing the interference and providing the Commander with a compass direction straight to the Exit.
              </p>
            </div>
          </div>

          {/* Comms */}
          <div>
            <h2 className="text-2xl text-cyan-400 mb-6 flex items-center gap-2 border-b border-gray-800 pb-2">
              <span className="text-xl">06 //</span> ENCRYPTED COMMS & INTERFERENCE
            </h2>
            <p className="text-sm leading-relaxed mb-4">
              Labyrinth interference corrupts data. Global Signal Strength drains naturally every turn but can be temporarily boosted by Specialists executing a <strong className="text-purple-400">Deep Scan</strong> (3 AP).
            </p>
            <ul className="list-disc pl-5 text-sm space-y-2 text-gray-400">
              <li>If Global Signal Strength is <strong className="text-green-400">&gt; 85%</strong>: Operations are smooth. Incoming tactical pings are automatically decrypted and readable for free.</li>
              <li>If Global Signal Strength is <strong className="text-red-400">≤ 85%</strong>: Tactical pings arrive scrambled. The Commander must manually spend 1 AP per signal to decrypt and read the warning.</li>
            </ul>
          </div>
        </section>

        {/* Footer / Back btn */}
        <footer className="mt-16 flex justify-center pb-12">
          <Link 
            href="/" 
            className="px-8 py-3 bg-transparent border border-cyan-500 text-cyan-400 font-bold rounded hover:bg-cyan-500/10 transition-colors shadow-[0_0_15px_rgba(0,229,255,0.1)] focus:outline-none"
          >
            ACKNOWLEDGE & RETURN TO LOBBY
          </Link>
        </footer>
      </div>
    </div>
  );
}
