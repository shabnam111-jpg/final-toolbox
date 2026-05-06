/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Brain, 
  Network, 
  Cpu, 
  Image as ImageIcon, 
  MessageSquare, 
  User, 
  Scan, 
  PenTool,
  Home,
  ChevronRight,
  Github,
  GraduationCap
} from 'lucide-react';
import { cn } from './lib/utils';
import { STUDENT_INFO } from './constants';

// Internal Components
import Dashboard from './components/practical/Dashboard';
import PerceptronModule from './components/practical/PerceptronModule';
import PropagationModule from './components/practical/PropagationModule';
import CNNModule from './components/practical/CNNModule';
import RNNModule from './components/practical/RNNModule';
import OpenCVModule from './components/practical/OpenCVModule';
import HopfieldModule from './components/practical/HopfieldModule';

type ModuleId = 'home' | 'perceptron' | 'propagation' | 'cnn' | 'rnn' | 'opencv' | 'hopfield';

interface NavItem {
  id: ModuleId;
  label: string;
  icon: any;
  description: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Dashboard', icon: Home, description: 'Overview and Student Info' },
  { id: 'perceptron', label: 'Perceptron', icon: Cpu, description: 'Single & Multi-layer' },
  { id: 'propagation', label: 'Propagation', icon: MoveRightIcon, description: 'Forward / Backward / Gradient Descent' },
  { id: 'cnn', label: 'CNN Classifier', icon: ImageIcon, description: 'Cat vs Dog Image Recognition' },
  { id: 'rnn', label: 'RNN (LSTM)', icon: MessageSquare, description: 'Text Sentiment Analysis' },
  { id: 'opencv', label: 'OpenCV Detection', icon: Scan, description: 'Face Detection & Counting' },
  { id: 'hopfield', label: 'Hopfield Network', icon: PenTool, description: 'Character Recognition' },
];

function MoveRightIcon(props: any) {
  return (
    <div className="flex items-center">
      <ChevronRight {...props} />
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ModuleId>('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  return (
    <div className="min-h-screen bg-black text-white font-mono selection:bg-neon-blue selection:text-black">
      <div className="relative flex h-screen overflow-hidden">
        {/* Sidebar */}
        <aside 
          className={cn(
            "relative z-40 flex flex-col bg-neutral-950 border-r border-white/10 transition-all duration-300 shrink-0",
            isSidebarOpen ? "w-64" : "w-16"
          )}
        >
          <div className="p-6 border-b border-white/5 h-20 flex items-center gap-3 bg-black">
            <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-neon-blue flex items-center justify-center shadow-[0_0_15px_rgba(0,243,255,0.5)]">
              <Brain className="w-5 h-5 text-black" />
            </div>
            {isSidebarOpen && (
              <div className="flex flex-col">
                <span className="font-black text-lg tracking-tighter text-white leading-none glow-blue uppercase">NEURO-CORE</span>
                <span className="text-[8px] text-neon-blue/60 uppercase font-black tracking-widest mt-1">Experimental V4.0</span>
              </div>
            )}
          </div>

          <nav className="flex-1 px-3 space-y-2 py-6 overflow-y-auto custom-scrollbar">
            {isSidebarOpen && <div className="px-3 py-2 text-[9px] font-black text-white/20 uppercase tracking-[0.3em]">Foundations</div>}
            {NAV_ITEMS.slice(0, 3).map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    "flex items-center w-full gap-3 px-3 py-2.5 rounded transition-all duration-200 group relative overflow-hidden",
                    isActive 
                      ? "bg-neon-blue/20 text-neon-blue border border-neon-blue/30" 
                      : "text-white/40 hover:text-white hover:bg-white/5"
                  )}
                >
                  {isActive && <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-neon-blue shadow-[0_0_10px_#00f3ff]" />}
                  <Icon className={cn("w-4 h-4 flex-shrink-0", isActive && "glow-blue")} />
                  {isSidebarOpen && <span className="font-bold text-[11px] uppercase tracking-wider whitespace-nowrap">{item.label}</span>}
                </button>
              );
            })}

            {isSidebarOpen && <div className="px-3 py-4 text-[9px] font-black text-white/20 uppercase tracking-[0.3em]">Advanced</div>}
            {NAV_ITEMS.slice(3).map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={cn(
                    "flex items-center w-full gap-3 px-3 py-2.5 rounded transition-all duration-200 group relative overflow-hidden",
                    isActive 
                      ? "bg-neon-blue/20 text-neon-blue border border-neon-blue/30" 
                      : "text-white/40 hover:text-white hover:bg-white/5"
                  )}
                >
                  {isActive && <div className="absolute left-0 top-0 bottom-0 w-0.5 bg-neon-blue shadow-[0_0_10px_#00f3ff]" />}
                  <Icon className={cn("w-4 h-4 flex-shrink-0", isActive && "glow-blue")} />
                  {isSidebarOpen && <span className="font-bold text-[11px] uppercase tracking-wider whitespace-nowrap">{item.label}</span>}
                </button>
              );
            })}
          </nav>

          <div className="p-4 bg-black border-t border-white/5">
            {isSidebarOpen && (
              <div className="p-3 bg-white/5 border border-white/10 rounded mb-4">
                <p className="text-[8px] text-neon-blue/40 uppercase font-black tracking-widest mb-1">Authenticated</p>
                <p className="text-[10px] text-white font-bold tracking-tight uppercase">{STUDENT_INFO.name}</p>
                <p className="text-[9px] text-white/40 font-medium tracking-tighter">NODE_ID: {STUDENT_INFO.rollNo}</p>
              </div>
            )}
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="flex items-center justify-center w-full h-8 rounded hover:bg-white/5 text-white/20 hover:text-neon-blue transition-all"
            >
              <ChevronRight className={cn("w-5 h-5 transition-transform", isSidebarOpen && "rotate-180")} />
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 relative flex flex-col overflow-hidden bg-[radial-gradient(circle_at_center,rgba(0,243,255,0.02)_0%,transparent_100%)]">
          <header className="sticky top-0 z-30 h-16 px-8 flex items-center justify-between border-b border-white/10 bg-black/60 backdrop-blur-xl">
            <div className="flex items-center gap-4">
              <h1 className="text-xs font-black tracking-[0.2em] text-white flex items-center gap-3 uppercase">
                <span className="text-neon-blue/40">{`> `}</span>
                {NAV_ITEMS.find(i => i.id === activeTab)?.label}
                <span className="px-2 py-0.5 rounded text-[8px] font-black border border-neon-blue/30 text-neon-blue uppercase tracking-widest bg-neon-blue/5">
                  Secure Access
                </span>
              </h1>
            </div>
            <div className="flex items-center gap-6">
              <div className="hidden md:flex items-center gap-4 text-[9px] font-bold text-white/40 uppercase tracking-widest">
                 <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                    Engine Active
                 </div>
                 <div className="w-px h-4 bg-white/10" />
                 <span>Matrix Protocol 11.23</span>
              </div>
            </div>
          </header>

          <div className="flex-1 p-8 overflow-y-auto custom-scrollbar">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.02 }}
                transition={{ duration: 0.25, ease: "circOut" }}
                className="max-w-6xl mx-auto"
              >
                {activeTab === 'home' && <Dashboard setActiveTab={setActiveTab} />}
                {activeTab === 'perceptron' && <PerceptronModule />}
                {activeTab === 'propagation' && <PropagationModule />}
                {activeTab === 'cnn' && <CNNModule />}
                {activeTab === 'rnn' && <RNNModule />}
                {activeTab === 'opencv' && <OpenCVModule />}
                {activeTab === 'hopfield' && <HopfieldModule />}
              </motion.div>
            </AnimatePresence>
          </div>
          
          {/* Static Scanline Overlay */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-50 bg-[length:100%_2px,3px_100%]" />
        </main>
      </div>
    </div>
  );
}

