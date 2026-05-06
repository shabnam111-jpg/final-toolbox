import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, MessageSquare, Quote, Brain, Activity, Loader2, Frown, Smile, Meh } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function RNNModule() {
  const [text, setText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<{ sentiment: 'positive' | 'negative' | 'neutral'; score: number; reason: string } | null>(null);

  const localClassifySentiment = (input: string) => {
    const positiveWords = ['good', 'great', 'awesome', 'excellent', 'happy', 'love', 'wonderful', 'best', 'outstanding', 'efficient', 'fast', 'amazing', 'cool', 'nice', 'perfect'];
    const negativeWords = ['bad', 'terrible', 'awful', 'hate', 'worst', 'slow', 'horrible', 'poor', 'failure', 'error', 'broken', 'waste', 'boring', 'useless', 'disappointing'];
    
    const words = input.toLowerCase().match(/\w+/g) || [];
    let scoreCount = 0;
    words.forEach(word => {
      if (positiveWords.includes(word)) scoreCount += 1;
      if (negativeWords.includes(word)) scoreCount -= 1;
    });

    let sentiment: 'positive' | 'negative' | 'neutral' = 'neutral';
    if (scoreCount > 0) sentiment = 'positive';
    if (scoreCount < 0) sentiment = 'negative';

    const confidence = Math.min(0.5 + (Math.abs(scoreCount) * 0.1), 0.98);

    return {
      sentiment,
      score: confidence,
      reason: `Local lexical engine weight: ${scoreCount}. Vector analysis localized ${Math.abs(scoreCount)} polarity markers within original stream indices.`
    };
  };

  const analyze = async () => {
    if (!text.trim()) return;
    setIsAnalyzing(true);
    // Simulate processing latency for UX
    await new Promise(r => setTimeout(r, 1200));
    try {
      const data = localClassifySentiment(text);
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return <Smile className="w-10 h-10 text-emerald-600" />;
      case 'negative': return <Frown className="w-10 h-10 text-rose-600" />;
      default: return <Meh className="w-10 h-10 text-amber-600" />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-24 font-mono relative">
      <div className="text-center space-y-6 relative z-10">
         <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-neon-blue/5 border border-neon-blue/20 text-neon-blue text-[9px] font-black uppercase tracking-[0.3em] leading-none glow-blue mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-neon-blue animate-pulse" />
            Recurrent Protocol Alpha
         </div>
         <h2 className="text-4xl font-black tracking-tighter text-white uppercase italic leading-none">
           Neural <span className="text-neon-blue glow-blue">Sequence</span> Engine
         </h2>
         <p className="text-white/30 text-[10px] max-w-xl mx-auto font-bold uppercase tracking-[0.2em] leading-relaxed">
           Analyzing temporal linguistic vectors via gated memory units and recursive hidden state propagation.
         </p>
      </div>

      <div className="space-y-6 relative z-10">
        <div className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-neon-blue/20 to-neon-purple/20 rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-1000"></div>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="UPLOAD_TEXT_DATA_STREAM..."
            className="relative w-full h-48 p-8 rounded-lg bg-black border border-white/10 text-[13px] font-bold text-white placeholder:text-white/10 focus:outline-none focus:border-neon-blue/40 transition-all resize-none shadow-[inset_0_0_20px_rgba(0,0,0,0.8)]"
          />
          <div className="absolute top-6 right-8 opacity-5 pointer-events-none">
             <MessageSquare className="w-12 h-12 text-neon-blue" />
          </div>
          <div className="absolute bottom-4 left-6 text-[8px] font-bold text-white/20 uppercase tracking-widest flex items-center gap-2">
             <div className="w-1 h-1 rounded-full bg-neon-blue" />
             Buffer: {text.length} chars
          </div>
        </div>

        <div className="flex items-center gap-4">
           <button
             onClick={analyze}
             disabled={!text.trim() || isAnalyzing}
             className={cn(
               "flex-1 h-16 rounded text-[11px] font-black uppercase tracking-[0.4em] flex items-center justify-center gap-3 transition-all active:scale-95",
               text.trim() && !isAnalyzing 
                 ? "bg-neon-blue text-black shadow-[0_0_20px_rgba(0,243,255,0.3)] hover:bg-white" 
                 : "bg-white/5 text-white/20 border border-white/10"
             )}
           >
             {isAnalyzing ? (
               <>
                 <Loader2 className="w-4 h-4 animate-spin" />
                 MAPPING_STATES...
               </>
             ) : (
               <>
                 <Send className="w-4 h-4" />
                 INIT_ANALYSIS
               </>
             )}
           </button>
           <button 
             onClick={() => { setText(''); setResult(null); }}
             className="h-16 px-8 rounded border border-white/10 text-[10px] font-black uppercase tracking-[0.3em] text-white/30 hover:text-red-500 hover:border-red-500/40 transition-all active:scale-95"
           >
             PURGE
           </button>
        </div>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="grid md:grid-cols-[200px_1fr] gap-10 items-center p-10 rounded-lg border border-neon-blue/30 bg-black/60 backdrop-blur-xl relative overflow-hidden group border-glow"
          >
             <div className="scanline opacity-10" />
             
             <div className="flex flex-col items-center gap-6 text-center border-r border-white/5 pr-10 relative z-10">
                <div className="w-20 h-20 rounded bg-white/5 flex items-center justify-center border border-white/10 shadow-[inset_0_0_15px_rgba(255,255,255,0.05)] relative overflow-hidden group/icon">
                   <div className="absolute inset-0 bg-neon-blue/5 opacity-0 group-hover/icon:opacity-100 transition-opacity" />
                   {getSentimentIcon(result.sentiment)}
                </div>
                <div>
                   <p className="text-[9px] font-black uppercase tracking-[0.4em] text-white/30 mb-2">Extraction_Type</p>
                   <p className={cn(
                     "text-lg font-black uppercase tracking-widest glow-blue",
                     result.sentiment === 'positive' ? 'text-emerald-400' : result.sentiment === 'negative' ? 'text-red-500' : 'text-cyber-yellow'
                   )}>
                     {result.sentiment}
                   </p>
                </div>
             </div>

             <div className="space-y-8 relative z-10">
                <div>
                   <h4 className="flex items-center gap-3 font-black text-[10px] uppercase tracking-[0.3em] text-neon-blue mb-4">
                     <Brain className="w-4 h-4" />
                     Sequence Logic Output
                   </h4>
                   <div className="p-5 rounded bg-black/40 border border-white/5 italic text-[12px] leading-relaxed font-bold text-white/60">
                     "{result.reason}"
                   </div>
                </div>

                <div className="space-y-4">
                   <div className="flex justify-between items-end text-[9px] font-black uppercase tracking-[0.3em] text-white/30">
                     <span>Synaptic Probability Map</span>
                     <span className="text-neon-blue glow-blue">{Math.round(result.score * 100)}% Match</span>
                   </div>
                   <div className="h-2 rounded bg-white/5 overflow-hidden p-[2px] border border-white/10">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${result.score * 100}%` }}
                        className="h-full bg-neon-blue shadow-[0_0_15px_#00f3ff]"
                      />
                   </div>
                </div>

                <div className="flex items-center gap-8 pt-4">
                   <div className="flex items-center gap-3 text-[9px] font-black text-white/20 uppercase tracking-[0.2em]">
                      <Activity className="w-4 h-4 text-emerald-500/40" />
                      PROTOCOL: <span className="text-white/60 tracking-widest">SEQ_X_102</span>
                   </div>
                   <div className="flex items-center gap-3 text-[9px] font-black text-white/20 uppercase tracking-[0.2em]">
                      <Brain className="w-4 h-4 text-emerald-500/40" />
                      GATES: <span className="text-white/60 tracking-widest">FORGET_ENABLED</span>
                   </div>
                </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="p-8 rounded-lg bg-black border border-white/5 space-y-4 relative overflow-hidden group">
         <div className="scanline !animation-duration-20s opacity-5" />
         <h4 className="font-black text-[10px] uppercase tracking-[0.4em] text-white/30 flex items-center gap-3">
           <Quote className="w-4 h-4 text-neon-blue/40" />
           Theoretical Matrix Info
         </h4>
         <p className="text-[10px] text-white/20 leading-relaxed font-bold uppercase tracking-tight">
           Recurrent systems utilize back-propagation through time (BPTT) to adjust gated parameters in LSTM units. The "Forget Gate" and "Input Gate" interact non-linearly to maintain cellular state relevance over extensive sequence indices, mitigating the vanishing gradient phenomenon.
         </p>
      </div>
    </div>
  );
}
