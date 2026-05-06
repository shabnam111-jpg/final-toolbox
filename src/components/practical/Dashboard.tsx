import { motion } from 'motion/react';
import { Network, Zap, Target, Cpu, Brain, Database, ArrowRight, ShieldCheck, Activity, Terminal } from 'lucide-react';
import { STUDENT_INFO } from '../../constants';
import { cn } from '../../lib/utils';

export default function Dashboard({ setActiveTab }: { setActiveTab: (tab: any) => void }) {
  const cards = [
    { id: 'perceptron', title: 'Perceptron Models', icon: Cpu, color: 'text-neon-blue', border: 'border-neon-blue/20', bg: 'bg-neon-blue/5', module: '01', desc: 'Configuring SLP & MLP architectures for non-linear decision boundary computations.' },
    { id: 'propagation', title: 'Optimization Engine', icon: Activity, color: 'text-emerald-400', border: 'border-emerald-400/20', bg: 'bg-emerald-400/5', module: '02', desc: 'Real-time back-propagation visualizer utilizing stochastic gradient descent (SGD).' },
    { id: 'cnn', title: 'CNN Classifier', icon: Target, color: 'text-indigo-400', border: 'border-indigo-400/20', bg: 'bg-indigo-400/5', module: '03', desc: 'Deep feature extraction via multi-layer convolutional ResNet-50 architecture.' },
    { id: 'rnn', title: 'RNN-LSTM Pulse', icon: Network, color: 'text-neon-purple', border: 'border-neon-purple/20', bg: 'bg-neon-purple/5', module: '04', desc: 'Temporal sequence analysis and sentiment vectors for linguistic recognition.' },
    { id: 'opencv', title: 'Haar Face Scanner', icon: Database, color: 'text-rose-400', border: 'border-rose-400/20', bg: 'bg-rose-400/5', module: '05', desc: 'Live stream face detection using cascade classifiers and neural bounding boxes.' },
    { id: 'hopfield', title: 'Hopfield Matrix', icon: Brain, color: 'text-cyber-yellow', border: 'border-cyber-yellow/20', bg: 'bg-cyber-yellow/5', module: '06', desc: 'Auto-associative memory network for recursive pattern restoration and retrieval.' },
  ];

  return (
    <div className="space-y-8 font-mono relative">
      {/* HUD Header */}
      <section className="relative overflow-hidden rounded-lg border border-neon-blue/30 bg-black/40 backdrop-blur-md p-8 group border-glow">
         <div className="scanline" />
         <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-2">
                   <ShieldCheck className="w-4 h-4 text-neon-blue animate-pulse" />
                   <span className="text-[10px] font-bold text-neon-blue uppercase tracking-[0.3em]">Neural Core Authorization: Valid</span>
                </div>
                <h2 className="text-white font-black text-4xl tracking-tighter uppercase glow-blue">Neural Laboratory</h2>
                <p className="text-white/40 text-[11px] max-w-lg leading-relaxed font-medium uppercase tracking-tight italic">
                  Systems initializing. Synaptic weighting matrix synchronized. Explore the frontier of artificial cognition through high-fidelity interactive simulations.
                </p>
              </div>

              <div className="flex items-center gap-8 pt-4">
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-neon-blue/60 uppercase tracking-widest mb-1">Lead Scientist</span>
                  <span className="text-white text-xs font-bold uppercase tracking-tighter">{STUDENT_INFO.name}</span>
                </div>
                <div className="w-px h-10 bg-white/10" />
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-neon-blue/60 uppercase tracking-widest mb-1">Matrix ID</span>
                  <span className="text-white/80 text-xs font-bold tabular-nums tracking-tighter">{STUDENT_INFO.rollNo}</span>
                </div>
              </div>
            </div>
            
            {/* Tech Decoration */}
            <div className="relative hidden lg:block opacity-40">
               <div className="absolute inset-0 bg-neon-blue/10 blur-[50px] animate-pulse rounded-full" />
               <Terminal className="w-32 h-32 text-neon-blue" strokeWidth={0.5} />
               <div className="absolute -top-4 -right-4 w-12 h-12 border-t border-r border-neon-blue" />
               <div className="absolute -bottom-4 -left-4 w-12 h-12 border-b border-l border-neon-blue" />
            </div>
         </div>
      </section>

      {/* Grid HUD */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-12">
        {cards.map((card, i) => (
          <motion.button
            key={card.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => setActiveTab(card.id)}
            className={cn(
              "group relative p-6 bg-white/5 border rounded-lg transition-all active:scale-[0.98] text-left hover:bg-white/10",
              card.border,
              `hover:shadow-[0_0_20px_rgba(0,0,0,0.5),inset_0_0_10px_rgba(255,255,255,0.05)]`
            )}
          >
            <div className="scanline !animation-duration-5s" />
            
            <div className="flex justify-between items-start mb-6">
              <div className={cn("p-3 rounded-full border transition-all duration-500 group-hover:rotate-[360deg]", card.border)}>
                <card.icon className={cn("w-5 h-5", card.color)} />
              </div>
              <span className="text-[8px] font-black text-white/30 uppercase tracking-[0.2em] px-2 py-1 border border-white/10 rounded">SYSTEM://{card.module}</span>
            </div>

            <div className="space-y-2">
              <h3 className="font-black text-white text-base tracking-tight uppercase group-hover:text-neon-blue transition-colors">{card.title}</h3>
              <p className="text-[10px] text-white/40 leading-relaxed font-medium uppercase tracking-tight">
                {card.desc}
              </p>
            </div>

            <div className="mt-8 flex items-center justify-between pt-4 border-t border-white/5">
              <div className="flex items-center gap-2">
                 <div className="w-1.5 h-1.5 rounded-full bg-neon-blue animate-ping" />
                 <span className="text-[9px] font-black text-neon-blue uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all translate-x-[-10px] group-hover:translate-x-0">Engage Matrix</span>
              </div>
              <ArrowRight className="w-4 h-4 text-white/20 group-hover:text-neon-blue transition-all group-hover:translate-x-1" />
            </div>

            {/* Corner Decorative Dots */}
            <div className="absolute top-2 right-2 w-1 h-1 bg-white/10 rounded-full" />
            <div className="absolute bottom-2 left-2 w-1 h-1 bg-white/10 rounded-full" />
          </motion.button>
        ))}
      </section>
    </div>
  );
}
