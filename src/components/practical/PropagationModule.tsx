import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, RotateCcw, Activity, ArrowRight, ArrowLeft, Target } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function PropagationModule() {
  const [step, setStep] = useState(0);
  const [isTraining, setIsTraining] = useState(false);
  const [epoch, setEpoch] = useState(0);
  const [loss, setLoss] = useState(0.5);
  
  // Weights and parameters
  const [w, setW] = useState(0.8);
  const [learningRate, setLearningRate] = useState(0.1);
  const target = 0.5;
  const input = 1.0;

  useEffect(() => {
    let interval: any;
    if (isTraining) {
      interval = setInterval(() => {
        setEpoch(e => e + 1);
        
        const prediction = w * input;
        const currentLoss = Math.pow(prediction - target, 2);
        const gradient = 2 * (prediction - target) * input;
        
        setW(prevW => prevW - learningRate * gradient);
        setLoss(currentLoss);
        
        if (currentLoss < 0.001) setIsTraining(false);
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isTraining, w, learningRate]);

  const reset = () => {
    setW(0.8);
    setEpoch(0);
    setLoss(0.5);
    setIsTraining(false);
  };

  const stepForward = () => {
    const prediction = w * input;
    const currentLoss = Math.pow(prediction - target, 2);
    setLoss(currentLoss);
    // Move particles visually or update epoch
    setEpoch(e => e + 1);
  };

  const stepBackward = () => {
    const prediction = w * input;
    const gradient = 2 * (prediction - target) * input;
    setW(prevW => prevW - learningRate * gradient);
    const currentLoss = Math.pow(w * input - target, 2);
    setLoss(currentLoss);
  };

  return (
    <div className="space-y-12 pb-20 font-mono">
      <div className="grid lg:grid-cols-[1fr_350px] gap-8">
        <div className="space-y-8">
          {/* Visual Simulation */}
          <div className="p-8 rounded-lg bg-black/40 border border-neon-blue/20 shadow-sm space-y-12 relative overflow-hidden border-glow">
            <div className="scanline !animation-duration-12s opacity-5" />
            
            <div className="flex items-center justify-between relative z-10">
              <h3 className="font-black text-[10px] uppercase tracking-[0.3em] text-white/30 flex items-center gap-3">
                <Activity className="w-5 h-5 text-neon-blue" />
                Training Protocol
              </h3>
              <div className="flex gap-2">
                <button 
                  onClick={stepForward}
                  disabled={isTraining}
                  className="px-4 py-2 rounded bg-neon-blue/10 text-neon-blue text-[9px] font-black uppercase tracking-widest border border-neon-blue/20 hover:bg-neon-blue/20 transition-all disabled:opacity-50"
                >
                  Forward Pulse
                </button>
                <button 
                  onClick={stepBackward}
                  disabled={isTraining}
                  className="px-4 py-2 rounded bg-neon-purple/10 text-neon-purple text-[9px] font-black uppercase tracking-widest border border-neon-purple/20 hover:bg-neon-purple/20 transition-all disabled:opacity-50"
                >
                  Back Prop
                </button>
                <div className="w-px h-8 bg-white/5 mx-1" />
                <button 
                  onClick={() => setIsTraining(!isTraining)}
                  className={cn(
                    "flex items-center gap-2 px-6 py-2 rounded text-[10px] font-black uppercase tracking-widest transition-all shadow-lg active:scale-95",
                    isTraining 
                      ? "bg-red-500 text-black shadow-[0_0_15px_rgba(239,68,68,0.4)]" 
                      : "bg-neon-blue text-black shadow-[0_0_15px_rgba(0,243,255,0.4)]"
                  )}
                >
                  <Play className={cn("w-3 h-3", isTraining && "fill-current")} />
                  {isTraining ? 'Abort' : 'Initiate'}
                </button>
                <button 
                  onClick={reset}
                  className="p-2 rounded bg-white/5 border border-white/10 text-white/40 hover:text-white transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Path Visualization */}
            <div className="relative h-64 border-b border-white/5 flex items-end justify-around px-12 pb-8 z-10">
              <div className="absolute inset-0 flex items-center justify-center opacity-10 pointer-events-none">
                 <svg width="100%" height="100%" viewBox="0 0 400 200">
                    <path d="M 50 150 Q 200 10 350 150" fill="none" stroke="#00f3ff" strokeWidth="1" strokeDasharray="5,5" />
                 </svg>
              </div>

              {/* Input Node */}
              <div className="flex flex-col items-center gap-4 relative z-10">
                <div className="w-14 h-14 rounded border-2 border-white/10 bg-black flex items-center justify-center font-black text-white/40">
                  {input.toFixed(1)}
                </div>
                <span className="text-[8px] font-black text-white/20 uppercase tracking-[0.2em]">Inp_Matrix</span>
              </div>

              {/* Weight Line & Particles */}
              <div className="relative flex-1 mx-8 h-[1px] bg-white/10 mt-[-28px] self-center">
                 {isTraining && (
                   <>
                     <motion.div 
                       animate={{ x: ['-20%', '120%'], opacity: [0, 1, 0] }}
                       transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                       className="absolute top-[-1px] w-12 h-[3px] bg-neon-blue shadow-[0_0_10px_#00f3ff]"
                     />
                     <motion.div 
                       animate={{ x: ['120%', '-20%'], opacity: [0, 1, 0] }}
                       transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                       className="absolute bottom-[-1px] w-16 h-[3px] bg-neon-purple shadow-[0_0_10px_#bc13fe]"
                     />
                   </>
                 )}
                 <motion.div 
                   animate={{ scale: isTraining ? [1, 1.05, 1] : 1 }}
                   className="absolute left-1/2 -translate-x-1/2 -translate-y-10 px-3 py-1 rounded border border-neon-blue/30 bg-black text-neon-blue text-[9px] font-black uppercase tracking-widest z-20 glow-blue"
                 >
                   ω: {w.toFixed(4)}
                 </motion.div>
              </div>

              {/* Prediction Node */}
              <div className="flex flex-col items-center gap-4 relative z-10">
                 <motion.div 
                   animate={{ 
                     borderColor: loss < 0.01 ? '#10b981' : '#00f3ff',
                     boxShadow: loss < 0.01 ? '0 0 15px rgba(16,185,129,0.3)' : '0 0 15px rgba(0,243,255,0.3)'
                   }}
                   className="w-20 h-20 rounded-full border-2 bg-black/40 flex items-center justify-center font-black text-xl transition-all text-white"
                 >
                   {(w * input).toFixed(2)}
                 </motion.div>
                 <span className="text-[8px] font-black text-white/20 uppercase tracking-[0.2em]">Pred_Vector</span>
              </div>

              {/* Target Indicator */}
              <div className="absolute right-12 top-0 flex flex-col items-center gap-2">
                 <Target className="w-5 h-5 text-red-500 animate-pulse drop-shadow-[0_0_5px_red]" />
                 <span className="text-[8px] font-black text-red-500 uppercase tracking-widest">Global_Min {target}</span>
              </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-3 gap-6 relative z-10">
               <div className="p-4 rounded border border-white/5 bg-white/5">
                  <p className="text-[8px] uppercase text-white/30 font-black mb-2 tracking-widest">Iter Epoch</p>
                  <p className="text-2xl font-black text-white tabular-nums">{epoch}</p>
               </div>
               <div className="p-4 rounded border border-white/5 bg-white/5">
                  <p className="text-[8px] uppercase text-white/30 font-black mb-2 tracking-widest">Entropy Loss</p>
                  <p className={cn("text-2xl font-black tabular-nums transition-colors", loss < 0.01 ? "text-emerald-500" : "text-red-500")}>
                    {loss.toFixed(6)}
                  </p>
               </div>
               <div className="p-4 rounded border border-white/5 bg-white/5">
                  <p className="text-[8px] uppercase text-white/30 font-black mb-2 tracking-widest">Gradient Δ</p>
                  <p className="text-2xl font-black text-neon-purple tabular-nums">
                    {(2 * (w * input - target) * input).toFixed(4)}
                  </p>
               </div>
            </div>
          </div>

          {/* Education Blocks */}
          <div className="grid md:grid-cols-2 gap-8">
             <div className="space-y-4">
                <h4 className="flex items-center gap-2 font-black text-[10px] uppercase tracking-[0.3em] text-neon-blue/60">
                  <ArrowRight className="w-3 h-3" />
                  Feed Forward
                </h4>
                <p className="text-[10px] text-white/40 leading-relaxed font-medium uppercase tracking-tight">
                  Synaptic signal propagation through weighted channels. Inputs are modulated by connection strengths to approximate the output manifold.
                </p>
             </div>
             <div className="space-y-4">
                <h4 className="flex items-center gap-2 font-black text-[10px] uppercase tracking-[0.3em] text-neon-purple/60">
                  <ArrowLeft className="w-3 h-3" />
                  Back-Propagation
                </h4>
                <p className="text-[10px] text-white/40 leading-relaxed font-medium uppercase tracking-tight">
                  Error signal reflection. Calculating the partial derivative of the loss function with respect to weights using the recursive chain rule.
                </p>
             </div>
          </div>
        </div>

        {/* Sidebar Controls */}
        <aside className="p-8 rounded-lg bg-neutral-950 border border-white/10 h-fit space-y-8 sticky top-24 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-1 h-full bg-neon-purple/20" />
           
           <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between">
                  <label className="text-[9px] font-black text-white/30 uppercase tracking-[0.2em]">Learning Rate (η)</label>
                  <span className="text-[10px] font-bold text-neon-blue glow-blue">{learningRate}</span>
                </div>
                <div className="flex gap-2">
                   {[0.01, 0.1, 0.5].map(lr => (
                     <button 
                       key={lr}
                       onClick={() => setLearningRate(lr)}
                       className={cn(
                         "flex-1 py-2 rounded text-[9px] font-black border transition-all uppercase tracking-widest scale-active",
                         learningRate === lr 
                          ? "bg-neon-blue text-black border-neon-blue shadow-[0_0_10px_rgba(0,243,255,0.3)]" 
                          : "bg-white/5 border-white/10 text-white/40 hover:text-white"
                       )}
                     >
                       {lr}
                     </button>
                   ))}
                </div>
              </div>

              <div className="p-4 rounded border border-white/5 bg-white/5 text-[9px] text-white/20 leading-relaxed font-medium uppercase tracking-tight">
                Parameter sensitivity optimization. High learning rates risk diverging from the local minima.
              </div>
           </div>

           <div className="pt-8 border-t border-white/5 space-y-4">
              <h4 className="font-black text-[10px] uppercase tracking-[0.3em] text-white/20">System Status</h4>
              <div className="space-y-3">
                 <div className="flex justify-between text-[10px]">
                   <span className="text-white/40 font-medium uppercase tracking-tight">Optimizer</span>
                   <span className="text-neon-blue font-black tracking-widest">X-GRAD-V4</span>
                 </div>
                 <div className="flex justify-between text-[10px]">
                   <span className="text-white/40 font-medium uppercase tracking-tight">Converge</span>
                   <span className={cn(
                     "font-black tracking-widest uppercase",
                     loss < 0.01 ? "text-emerald-500" : "text-cyber-yellow animate-pulse"
                   )}>
                      {loss < 0.01 ? 'LOCKED' : 'SEEKING'}
                   </span>
                 </div>
              </div>
           </div>
        </aside>
      </div>
    </div>
  );
}
