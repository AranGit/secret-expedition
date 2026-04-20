import Link from 'next/link';

export default function TutorialPage() {
  return (
    <div className="min-h-screen bg-[#1a1410] text-[#b8a88c] font-mono p-4 sm:p-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-10 text-center border-b border-amber-700/30 pb-6">
          <p className="text-amber-600 text-sm tracking-[0.3em] uppercase mb-2">Ancient Scroll: Epsilon-Vector</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-[#e8dcc8] tracking-widest drop-shadow-[0_0_8px_rgba(212,164,55,0.8)]">
            THE QUEST SCROLL
          </h1>
          <p className="mt-4 text-[#8a7a60]">Standard Protocols for Asymmetric Dungeon Exploration</p>
        </header>

        <section className="space-y-12">
          {/* Directive */}
          <div className="bg-[#2a2018] border border-amber-700/20 p-6 rounded-lg relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-amber-600"></div>
            <h2 className="text-2xl text-amber-500 mb-4 flex items-center gap-2">
              <span className="text-xl">01</span> PRIMARY QUEST
            </h2>
            <p className="leading-relaxed mb-4">
              Brave adventurer, you are leading a blind expedition into a cursed labyrinth. The dungeon is ever-shifting, pitch-dark, and infested with deadly traps.
            </p>
            <p className="leading-relaxed text-amber-200/80">
              Your goal: <strong className="text-amber-400">Locate the Castle Gate (Exit) before your Torch Light is extinguished.</strong> Survival demands absolute trust between the Knight and the overwatch mages.
            </p>
          </div>

          {/* Classes */}
          <div>
            <h2 className="text-2xl text-amber-500 mb-6 flex items-center gap-2 border-b border-[#4a3a28] pb-2">
              <span className="text-xl">02</span> HERO CLASSES
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-[#2a2018]/50 p-5 border border-amber-600/20 rounded shadow-[0_0_10px_rgba(212,164,55,0.05)]">
                <h3 className="text-amber-500 font-bold mb-2">🛡️ KNIGHT</h3>
                <p className="text-sm leading-relaxed">
                  The boots on the ground. Only you can physically navigate the labyrinth. You are utterly blind to traps and treasure. You must trust your allies&apos; ravens to navigate safely.
                </p>
              </div>
              <div className="bg-[#2a2018]/50 p-5 border border-blue-500/20 rounded shadow-[0_0_10px_rgba(74,127,212,0.05)]">
                <h3 className="text-blue-400 font-bold mb-2">🧙 WIZARD</h3>
                <p className="text-sm leading-relaxed">
                  Arcane overwatch. You cannot move the party, but through your crystal ball, you can perceive deadly <strong className="text-red-400">Spike Traps</strong> in the darkness. It is your duty to warn the Knight.
                </p>
              </div>
              <div className="bg-[#2a2018]/50 p-5 border border-green-500/20 rounded shadow-[0_0_10px_rgba(76,175,80,0.05)]">
                <h3 className="text-green-400 font-bold mb-2">🗡️ ROGUE</h3>
                <p className="text-sm leading-relaxed">
                  Treasure overwatch. You cannot move the party, but your keen instincts detect hidden <strong className="text-yellow-400">Treasure Chests</strong>. Guide the Knight to these riches to restore the party&apos;s courage.
                </p>
              </div>
            </div>
          </div>

          {/* SP System */}
          <div className="bg-[#2a2018] border border-[#4a3a28] p-6 rounded-lg">
            <h2 className="text-2xl text-amber-500 mb-4 flex items-center gap-2">
              <span className="text-xl">03</span> STAMINA MANAGEMENT (SP)
            </h2>
            <p className="leading-relaxed mb-4">
              Every action costs Stamina Points (SP). Your party shares a strict budget of <strong className="text-[#e8dcc8]">10 SP per turn</strong>. If you run out of SP, you must &ldquo;Rest&rdquo; to recover.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mt-6">
              <li className="flex justify-between border-b border-[#4a3a28] py-2">
                <span>March (Move 1 Tile)</span> <span className="text-amber-500 font-bold">2 SP</span>
              </li>
              <li className="flex justify-between border-b border-[#4a3a28] py-2">
                <span>Shout (Aye!, Hold!...)</span> <span className="text-green-500 font-bold">0 SP (FREE)</span>
              </li>
              <li className="flex justify-between border-b border-[#4a3a28] py-2">
                <span>Battle Order (Foes!, Treasure!)</span> <span className="text-amber-500 font-bold">1 SP</span>
              </li>
              <li className="flex justify-between border-b border-[#4a3a28] py-2">
                <span>Break Seal (Read Scroll)</span> <span className="text-amber-500 font-bold">1 SP</span>
              </li>
              <li className="flex justify-between border-b border-[#4a3a28] py-2">
                <span>Send Ravens (Boost Link)</span> <span className="text-amber-500 font-bold">3 SP</span>
              </li>
            </ul>
          </div>

          {/* Vitals */}
          <div>
            <h2 className="text-2xl text-amber-500 mb-6 flex items-center gap-2 border-b border-[#4a3a28] pb-2">
              <span className="text-xl">04</span> SURVIVAL INSTINCTS
            </h2>
            <div className="space-y-6">
              <div className="bg-[#2a2018]/30 p-4 border-l-4 border-orange-600">
                <h3 className="text-orange-400 font-bold mb-2">TORCH LIGHT (🔥)</h3>
                <p className="text-sm">
                  Your lifeline. Every step burns 2 units of Torch Light. If it reaches 0%, total darkness consumes you — quest failed.
                </p>
              </div>
              <div className="bg-[#2a2018]/30 p-4 border-l-4 border-red-700">
                <h3 className="text-red-400 font-bold mb-2">COURAGE (🛡️ Morale)</h3>
                <p className="text-sm mb-3">
                  Traps inflict severe fear (-10 Courage). Collecting Treasure restores confidence (+5 Courage). Pay close attention.
                </p>
                <div className="bg-black/40 p-3 rounded text-xs space-y-2 border border-[#4a3a28]">
                  <p><strong className="text-orange-400">EXHAUSTION (Courage ≤ 20):</strong> Stamina recovery is crippled. Resting only grants 7 SP instead of 10. Ravens fly erratically.</p>
                  <p><strong className="text-red-500">PANIC (Courage = 0):</strong> Total breakdown. The Knight panics, burning 4 Torch Light per step instead of 2. Find treasure immediately.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Anomalies */}
          <div className="bg-[#2a2018] border border-[#4a3a28] p-6 rounded-lg">
            <h2 className="text-2xl text-amber-500 mb-4 flex items-center gap-2">
              <span className="text-xl">05</span> CURSED DUNGEON
            </h2>
            
            <div className="mb-6">
              <h3 className="text-red-400 font-bold mb-2 flex items-center gap-2">
                <span className="text-lg">⚔️</span> SPREADING CURSE
              </h3>
              <p className="text-sm text-[#8a7a60] leading-relaxed">
                The traps are alive. At the end of every turn, there is a 15% chance a trap will multiply and infect an adjacent floor tile. Lingering allows the dungeon to consume you.
              </p>
            </div>

            <div>
              <h3 className="text-amber-300 font-bold mb-2 flex items-center gap-2">
                <span className="text-lg">🔮</span> ANCIENT SHRINES
              </h3>
              <p className="text-sm text-[#8a7a60] leading-relaxed">
                Hidden deep in the labyrinth are Ancient Shrines. Stepping onto a shrine awakens the Oracle, permanently granting the Knight a compass direction toward the Castle Gate.
              </p>
            </div>
          </div>

          {/* Comms */}
          <div>
            <h2 className="text-2xl text-amber-500 mb-6 flex items-center gap-2 border-b border-[#4a3a28] pb-2">
              <span className="text-xl">06</span> RAVEN NETWORK
            </h2>
            <p className="text-sm leading-relaxed mb-4">
              Dungeon storms scatter your ravens. The Raven Link drains naturally every turn but can be restored by allies performing a <strong className="text-green-400">Send Ravens</strong> (3 SP).
            </p>
            <ul className="list-disc pl-5 text-sm space-y-2 text-[#8a7a60]">
              <li>If Raven Link is <strong className="text-green-400">&gt; 85%</strong>: Operations are smooth. Incoming battle orders are automatically unsealed and readable for free.</li>
              <li>If Raven Link is <strong className="text-red-400">≤ 85%</strong>: Scrolls arrive sealed. The Knight must manually spend 1 SP to break the seal and read the warning.</li>
            </ul>
          </div>
        </section>

        {/* Footer / Back btn */}
        <footer className="mt-16 flex justify-center pb-12">
          <Link 
            href="/" 
            className="px-8 py-3 bg-transparent border border-amber-600 text-amber-400 font-bold rounded hover:bg-amber-500/10 transition-colors shadow-[0_0_15px_rgba(212,164,55,0.1)] focus:outline-none"
          >
            ACKNOWLEDGE &amp; RETURN TO TAVERN
          </Link>
        </footer>
      </div>
    </div>
  );
}
