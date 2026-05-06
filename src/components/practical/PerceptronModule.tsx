import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Settings, Play, RefreshCcw, Cpu, Layers, Zap, Terminal } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function PerceptronModule() {
  const [type, setType] = useState<'SLP' | 'MLP'>('SLP');
  const [inputs, setInputs] = useState<[number, number]>([0, 0]);
  const [weights, setWeights] = useState<[number, number]>([0.5, 0.5]);
  const [bias, setBias] = useState(-0.7);
  const [output, setOutput] = useState(0);

  // Simple step activation function
  const stepFunction = (x: number) => (x >= 0 ? 1 : 0);
  // Sigmoid for MLP representation
  const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));

  useEffect(() => {
    if (type === 'SLP') {
      const sum = inputs[0] * weights[0] + inputs[1] * weights[1] + bias;
      setOutput(stepFunction(sum));
    } else {
      // Simulated XOR-like MLP logic
      // Hidden layer nodes
      const h1 = sigmoid(inputs[0] * 20 + inputs[1] * -20 - 10);
      const h2 = sigmoid(inputs[0] * -20 + inputs[1] * 20 - 10);
      // Output node
      const z = sigmoid(h1 * 20 + h2 * 20 - 10);
      setOutput(z > 0.5 ? 1 : 0);
    }
  }, [inputs, weights, bias, type]);

  const setGate = (gate: 'AND' | 'OR' | 'NAND' | 'XOR') => {
    if (gate === 'AND') {
      setType('SLP');
      setWeights([0.5, 0.5]);
      setBias(-0.7);
    } else if (gate === 'OR') {
      setType('SLP');
      setWeights([0.5, 0.5]);
      setBias(-0.2);
    } else if (gate === 'NAND') {
      setType('SLP');
      setWeights([-0.5, -0.5]);
      setBias(0.7);
    } else if (gate === 'XOR') {
      setType('MLP');
    }
  };

  return (
    <div className="space-y-8 pb-12 font-mono">
      <div className="flex gap-2 p-1.5 bg-neutral-900 border border-white/10 rounded-lg w-fit">
        <button
          onClick={() => setType('SLP')}
          className={cn(
            "px-6 py-2 rounded text-[10px] font-black transition-all uppercase tracking-[0.2em]",
            type === 'SLP' ? "bg-neon-blue text-black shadow-[0_0_15px_rgba(0,243,255,0.4)]" : "text-white/40 hover:text-white"
          )}
        >
          Linear Logic
        </button>
        <button
          onClick={() => setType('MLP')}
          className={cn(
            "px-6 py-2 rounded text-[10px] font-black transition-all uppercase tracking-[0.2em]",
            type === 'MLP' ? "bg-neon-blue text-black shadow-[0_0_15px_rgba(0,243,255,0.4)]" : "text-white/40 hover:text-white"
          )}
        >
          Non-Linear
        </button>
      </div>

      <div className="grid lg:grid-cols-[1fr_350px] gap-8 items-start">
        <div className="space-y-6">
          {/* Visualization Area */}
          <section className="relative aspect-video rounded-lg bg-black/40 border border-neon-blue/20 flex items-center justify-center overflow-hidden p-8 border-glow group">
            <div className="scanline !animation-duration-10s opacity-5" />
            
            <div className="relative flex items-center justify-between w-full max-w-2xl px-12 z-10">
              {/* Inputs */}
              <div className="space-y-20">
                {[0, 1].map((i) => (
                  <div key={i} className="relative flex items-center gap-4 group">
                    <button
                      onClick={() => {
                        const newInputs = [...inputs] as [number, number];
                        newInputs[i] = inputs[i] === 0 ? 1 : 0;
                        setInputs(newInputs);
                      }}
                      className={cn(
                        "w-12 h-12 rounded border-2 flex items-center justify-center font-black text-xl transition-all cursor-pointer select-none relative z-10",
                        inputs[i] === 1 
                          ? "bg-neon-blue border-neon-blue text-black shadow-[0_0_20px_rgba(0,243,255,0.4)]" 
                          : "bg-white/5 border-white/10 text-white/20"
                      )}
                    >
                      {inputs[i]}
                    </button>
                    <div className="text-[9px] font-black uppercase tracking-[0.3em] text-white/30">X_0{i+1}</div>
                  </div>
                ))}
              </div>

              {/* Hidden Layer (only for MLP) */}
              {type === 'MLP' && (
                <div className="flex flex-col gap-12">
                   {[0, 1].map((i) => (
                     <div key={i} className="w-12 h-12 rounded-full border border-white/20 bg-white/5 flex items-center justify-center text-[9px] font-black text-neon-blue/60 shadow-[inset_0_0_10px_rgba(255,255,255,0.05)] relative z-10 animate-pulse">
                        H_0{i+1}
                     </div>
                   ))}
                </div>
              )}

              {/* Node (Output Layer Node) */}
              <div className="relative">
                <motion.div 
                  animate={{ 
                    scale: output === 1 ? [1, 1.05, 1] : 1,
                    shadowBlur: output === 1 ? [10, 30, 20] : 0
                  }}
                  className={cn(
                    "w-28 h-28 rounded-full border-2 flex items-center justify-center transition-all duration-500 relative z-10",
                    output === 1 ? "border-neon-blue bg-neon-blue/5 shadow-[0_0_30px_rgba(0,243,255,0.3)]" : "border-white/10 bg-black/40"
                  )}
                >
                  <div className="text-center">
                    <div className="text-[8px] uppercase font-black text-neon-blue/60 mb-1 tracking-widest">Syndicate</div>
                    <div className="text-4xl font-black text-white glow-blue leading-none">{output}</div>
                  </div>
                </motion.div>
                {type === 'SLP' && (
                  <div className="absolute -top-12 left-1/2 -translate-x-1/2 px-3 py-1 rounded border border-white/10 bg-black text-[8px] font-black text-white/40 uppercase tracking-[0.3em] whitespace-nowrap">
                    BIAS_LOAD: {bias.toFixed(1)}
                  </div>
                )}
              </div>

              {/* Lines Visualization */}
              <div className="absolute inset-0 pointer-events-none opacity-20">
                <svg width="100%" height="100%" className="w-full h-full">
                  <defs>
                    <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#00f3ff" stopOpacity="0.2" />
                      <stop offset="100%" stopColor="#00f3ff" stopOpacity="0.8" />
                    </linearGradient>
                  </defs>
                  {type === 'SLP' ? (
                    <>
                      <line x1="20%" y1="35%" x2="50%" y2="50%" stroke="url(#lineGrad)" strokeWidth="1" />
                      <line x1="20%" y1="65%" x2="50%" y2="50%" stroke="url(#lineGrad)" strokeWidth="1" />
                    </>
                  ) : (
                    <>
                      <line x1="20%" y1="35%" x2="40%" y2="35%" stroke="#00f3ff" strokeOpacity="0.3" strokeWidth="1" />
                      <line x1="20%" y1="35%" x2="40%" y2="65%" stroke="#00f3ff" strokeOpacity="0.3" strokeWidth="1" />
                      <line x1="20%" y1="65%" x2="40%" y2="35%" stroke="#00f3ff" strokeOpacity="0.3" strokeWidth="1" />
                      <line x1="20%" y1="65%" x2="40%" y2="65%" stroke="#00f3ff" strokeOpacity="0.3" strokeWidth="1" />
                      
                      <line x1="45%" y1="35%" x2="65%" y2="50%" stroke="#00f3ff" strokeOpacity="0.3" strokeWidth="1" />
                      <line x1="45%" y1="65%" x2="65%" y2="50%" stroke="#00f3ff" strokeOpacity="0.3" strokeWidth="1" />
                    </>
                  )}
                  <line x1="75%" y1="50%" x2="92%" y2="50%" stroke="#00f3ff" strokeWidth="1" strokeDasharray="4" className="animate-pulse" />
                </svg>
              </div>

              {/* Final Output */}
              <div className="flex flex-col items-center gap-4 relative z-10">
                <div className={cn(
                  "w-14 h-14 rounded-lg flex items-center justify-center border transition-all duration-700",
                  output === 1 ? "bg-emerald-500/10 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)]" : "bg-white/5 border-white/5 text-white/10"
                )}>
                  {output === 1 ? <Zap className="w-8 h-8 text-emerald-400" /> : <RefreshCcw className="w-6 h-6 animate-spin-slow opacity-20" />}
                </div>
                <div className="text-[8px] font-black uppercase tracking-[0.2em] text-white/20">Decision</div>
              </div>
            </div>
            
            {/* HUD Decoration */}
            <div className="absolute top-4 right-4 text-[8px] text-neon-blue/40 font-bold uppercase tracking-tighter text-right leading-relaxed">
               Uplink Status: OK<br />
               Protocol: 0x2A1<br />
               Layer Identification: Active
            </div>
          </section>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-6 rounded-lg bg-neutral-900 border border-white/5 shadow-sm">
              <h4 className="text-[10px] uppercase font-black tracking-[0.3em] text-white/30 mb-5 flex items-center gap-2">
                <Cpu className="w-3 h-3 text-neon-blue" />
                Logic Gate Presets
              </h4>
              <div className="flex gap-2">
                {['AND', 'OR', 'NAND', 'XOR'].map((gate) => (
                  <button
                    key={gate}
                    onClick={() => setGate(gate as any)}
                    className="flex-1 py-3 text-[9px] font-black bg-white/5 text-white/60 rounded border border-white/10 hover:bg-neon-blue hover:text-black hover:border-neon-blue transition-all uppercase tracking-widest scale-active"
                  >
                    {gate}
                  </button>
                ))}
              </div>
            </div>
            <div className="p-6 rounded-lg bg-black border border-white/10 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-2 opacity-5">
                 <Terminal className="w-12 h-12 text-neon-blue" />
              </div>
              <h4 className="text-[10px] uppercase font-black tracking-[0.3em] text-white/30 mb-5">Transfer Function</h4>
              <div className="p-4 rounded border border-neon-blue/20 bg-black/60 font-mono text-[11px] text-neon-blue shadow-inner glow-blue">
                {type === 'SLP' ? 'Σ(w·x + b) ≥ 0' : 'Sigmoid(ΣH(x)) > 0.5'}
              </div>
            </div>
          </div>
        </div>

        {/* Panel */}
        <aside className="p-8 rounded-lg bg-neutral-950 border border-white/10 space-y-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-neon-blue/20" />
          
          <div className="flex items-center gap-3 mb-6">
            <Settings className="w-4 h-4 text-neon-blue" />
            <h3 className="font-black text-[10px] uppercase tracking-[0.3em] text-white/60">Synaptic Controls</h3>
          </div>

          {[
            { label: 'Weight 1', val: weights[0], set: (v: number) => setWeights([v, weights[1]]) },
            { label: 'Weight 2', val: weights[1], set: (v: number) => setWeights([weights[0], v]) },
            { label: 'Network Bias', val: bias, set: setBias },
          ].map((slider, i) => (
            <div key={i} className="space-y-4">
              <div className="flex justify-between items-end">
                <label className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">{slider.label}</label>
                <span className="text-[10px] font-bold text-neon-blue glow-blue">{slider.val.toFixed(2)}</span>
              </div>
              <input 
                type="range" min="-1" max="1" step="0.1" 
                value={slider.val} 
                onChange={(e) => slider.set(parseFloat(e.target.value))}
                className="w-full accent-neon-blue h-1.5 bg-white/5 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          ))}

          <div className="pt-8 border-t border-white/5">
            <p className="text-[9px] text-white/20 italic font-medium leading-relaxed uppercase tracking-tight">
              Adjustment of synaptic weights will realign the hyper-plane boundary within the decision vector space. 
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
