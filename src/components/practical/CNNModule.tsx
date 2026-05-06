import { useState, useRef, ChangeEvent, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, ImageIcon, Search, Brain, CheckCircle2, AlertCircle, Loader2, Play, Target, Layers, Settings, Activity, RefreshCcw, Circle } from 'lucide-react';
import { cn } from '../../lib/utils';
import * as mobilenet from '@tensorflow-models/mobilenet';
import * as tf from '@tensorflow/tfjs';

export default function CNNModule() {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<{ prediction: string; confidence: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelReady, setModelReady] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modelRef = useRef<mobilenet.MobileNet | null>(null);

  const ensureModel = useCallback(async () => {
    if (modelRef.current) return modelRef.current;
    setModelLoading(true);
    try {
      await tf.ready();
      const model = await mobilenet.load();
      modelRef.current = model;
      setModelReady(true);
      return model;
    } catch (err) {
      console.error(err);
      setError('MODEL_LOAD_FAILED: Unable to initialize CNN weights.');
      throw err;
    } finally {
      setModelLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const warmup = async () => {
      try {
        await ensureModel();
      } catch {
        if (active) {
          setModelReady(false);
        }
      }
    };
    warmup();
    return () => {
      active = false;
    };
  }, [ensureModel]);

  const classifyCatsDogs = async (imgData: string): Promise<{ prediction: string; confidence: number }> => {
    const model = await ensureModel();
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Image load failed'));
      img.src = imgData;
      if (img.complete) {
        resolve();
      }
    });

    const predictions = await model.classify(img);
    const lowered = predictions.map((p) => ({
      className: p.className.toLowerCase(),
      probability: p.probability,
    }));

    const catKeywords = [
      'cat',
      'kitten',
      'tabby',
      'tiger cat',
      'persian',
      'siamese',
      'egyptian',
      'lynx',
    ];
    const dogKeywords = [
      'dog',
      'hound',
      'puppy',
      'retriever',
      'terrier',
      'shepherd',
      'poodle',
      'beagle',
      'bulldog',
      'spaniel',
      'dalmatian',
      'chihuahua',
      'husky',
      'malamute',
      'samoyed',
      'labrador',
      'pug',
      'mastiff',
      'collie',
      'doberman',
      'rottweiler',
      'boxer',
      'corgi',
      'akita',
      'shiba',
      'wolfhound',
      'schnauzer',
      'pinscher',
      'spitz',
      'newfoundland',
      'keeshond',
      'whippet',
      'greyhound',
      'vizsla',
      'weimaraner',
      'saluki',
      'setter',
    ];

    const isMatch = (label: string, keywords: string[]) => keywords.some((k) => label.includes(k));

    const bestCat = lowered.find((p) => isMatch(p.className, catKeywords));
    const bestDog = lowered.find((p) => isMatch(p.className, dogKeywords));

    if (bestCat && (!bestDog || bestCat.probability >= bestDog.probability)) {
      return { prediction: 'Cat', confidence: bestCat.probability };
    }

    if (bestDog) {
      return { prediction: 'Dog', confidence: bestDog.probability };
    }

    const top = lowered[0];
    return { prediction: 'Unknown', confidence: top ? top.probability : 0 };
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyze = async () => {
    if (!image) return;
    setIsAnalyzing(true);
    setError(null);
    try {
      const data = await classifyCatsDogs(image);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError('LOCAL_INFERENCE_HALT: Unable to classify image.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-8 pb-20 font-mono">
      <div className="grid lg:grid-cols-[1fr_350px] gap-8">
        <div className="space-y-6">
          {/* Main Stage */}
          <section 
            className={cn(
              "bg-black/40 rounded-lg border border-neon-blue/20 p-8 min-h-[500px] relative flex flex-col items-center justify-center overflow-hidden transition-all border-glow group/stage",
              !image && "hover:border-neon-blue/40 cursor-pointer"
            )}
            onClick={() => !image && !isAnalyzing && fileInputRef.current?.click()}
          >
             <div className="scanline opacity-10" />
             
             {!image ? (
               <div className="text-center space-y-8 relative z-10">
                  <div className="w-28 h-28 rounded bg-white/5 flex items-center justify-center text-neon-blue mx-auto relative group/icon border border-white/10 overflow-hidden">
                     <div className="absolute inset-0 bg-neon-blue/5 animate-pulse" />
                     <ImageIcon className="w-12 h-12 group-hover/icon:scale-110 transition-transform relative z-10" strokeWidth={1} />
                     <div className="absolute inset-x-0 bottom-0 h-1 bg-neon-blue/20" />
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-white font-black uppercase tracking-[0.4em] glow-blue">Cats vs Dogs Classifier</h3>
                    <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest max-w-xs mx-auto leading-relaxed">
                      Upload an image to identify whether it contains a cat or a dog.
                    </p>
                  </div>
                  <button className="px-10 py-4 bg-neon-blue text-black rounded font-black uppercase text-[10px] tracking-[0.2em] shadow-[0_0_15px_rgba(0,243,255,0.3)] hover:bg-white transition-all active:scale-95 flex items-center gap-3 mx-auto">
                    <Upload className="w-4 h-4" />
                    Load_Image_Buffer
                  </button>
               </div>
             ) : (
               <div className="w-full space-y-10 relative z-10">
                  <div className="flex items-center justify-between">
                     <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-neon-blue/10 rounded flex items-center justify-center text-neon-blue border border-neon-blue/20 shadow-[0_0_10px_rgba(0,243,255,0.2)]">
                           <Target className="w-5 h-5" />
                        </div>
                        <div>
                           <h3 className="font-black text-[10px] text-white/60 uppercase tracking-[0.3em] mb-1">Processing Pipeline</h3>
                           <div className="flex items-center gap-2">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              <span className="text-[8px] text-white/30 font-bold uppercase tracking-widest leading-none">CORE_X_ONLINE</span>
                           </div>
                        </div>
                     </div>
                     <button 
                       onClick={(e) => { e.stopPropagation(); setImage(null); setResult(null); }}
                       className="h-10 px-4 rounded border border-white/10 text-[9px] font-black text-white/30 hover:text-red-500 hover:border-red-500/40 uppercase tracking-widest transition-all"
                     >
                       RESET_STREAM
                     </button>
                  </div>

                  <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div className="relative group overflow-hidden rounded border border-white/10 bg-black/60 shadow-2xl">
                       <img src={image} alt="Input" className="w-full aspect-square object-cover opacity-80" />
                       <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(0,243,255,0.1)_0%,transparent_70%)]" />
                       
                       {isAnalyzing && (
                         <div className="absolute inset-0 bg-black/60 backdrop-blur-md flex flex-col items-center justify-center gap-6">
                            <div className="relative">
                               <Loader2 className="w-12 h-12 text-neon-blue animate-spin" />
                               <div className="absolute inset-0 blur-xl bg-neon-blue/20 animate-pulse" />
                            </div>
                            <span className="text-[10px] font-black text-neon-blue uppercase tracking-[0.4em] glow-blue">Mapping_Layers...</span>
                         </div>
                       )}

                       {/* Scanning Line */}
                       {isAnalyzing && (
                         <motion.div 
                           animate={{ top: ['0%', '100%'] }}
                           transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
                           className="absolute left-0 right-0 h-[2px] bg-neon-blue shadow-[0_0_20px_#00f3ff] z-10"
                         />
                       )}

                       {/* Corner Markings */}
                       <div className="absolute top-2 left-2 text-[8px] text-neon-blue font-bold tracking-widest opacity-40">RES_1024x1024</div>
                    </div>

                    <div className="space-y-8">
                       <div className="space-y-6">
                          <button 
                            onClick={analyze}
                            disabled={isAnalyzing || modelLoading || !modelReady}
                            className={cn(
                              "w-full h-16 rounded text-[11px] font-black uppercase tracking-[0.4em] transition-all flex items-center justify-center gap-4 active:scale-95",
                              !isAnalyzing && modelReady 
                                ? "bg-neon-blue text-black shadow-[0_0_20px_rgba(0,243,255,0.3)] hover:bg-white" 
                                : "bg-white/5 border border-white/10 text-white/20"
                            )}
                          >
                            {isAnalyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" strokeWidth={3} />}
                            {isAnalyzing ? 'RUNNING_SYNC...' : (modelLoading ? 'LOADING_MODEL' : 'RUN_INFERENCE')}
                          </button>
                          
                          <AnimatePresence>
                          {result && (
                            <motion.div 
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              className="p-6 bg-white/5 border border-neon-blue/20 rounded-lg shadow-[inset_0_0_20px_rgba(255,255,255,0.02)] border-glow"
                            >
                              <div className="flex justify-between items-center mb-6">
                                <p className="text-[10px] font-black text-neon-blue uppercase tracking-[0.3em] glow-blue">Prediction_Out</p>
                                <span className="text-sm font-black text-white uppercase tracking-widest">{result.prediction}</span>
                              </div>
                              <div className="space-y-3">
                                <div className="flex justify-between text-[9px] font-black uppercase tracking-widest">
                                  <span className="text-white/30">Confidence Score</span>
                                  <span className="text-neon-blue glow-blue">{(result.confidence * 100).toFixed(1)}%</span>
                                </div>
                                <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden p-[2px] border border-white/10">
                                   <motion.div 
                                     initial={{ width: 0 }}
                                     animate={{ width: `${result.confidence * 100}%` }}
                                     className="h-full bg-neon-blue shadow-[0_0_15px_#00f3ff]"
                                   />
                                </div>
                              </div>
                            </motion.div>
                          )}
                          </AnimatePresence>
                       </div>

                       <div className="p-5 rounded border border-white/5 bg-black/40">
                          <div className="flex items-center gap-3 mb-3">
                             <Layers className="w-4 h-4 text-emerald-500/40" />
                             <span className="text-[9px] font-black text-white/30 uppercase tracking-[0.3em]">Arch Signature</span>
                          </div>
                          <p className="text-[11px] font-mono font-bold text-white/60 tracking-wider">
                             X-CONV-V5 // Weights: ON_HOUSE_LOC
                          </p>
                       </div>
                    </div>
                  </div>
               </div>
             )}
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
          </section>
          
          <div className="grid grid-cols-3 gap-6">
             {[
               { icon: Target, label: 'Conv2D', desc: 'Feature Maps' },
               { icon: RefreshCcw, label: 'MaxPool', desc: 'Dimension Redux' },
               { icon: Circle, label: 'RELU', desc: 'Non-Linearity' }
             ].map((layer, i) => (
               <div key={i} className="p-5 rounded bg-black/40 border border-white/5 group hover:border-neon-blue/20 transition-colors">
                 <div className="p-3 bg-white/5 text-white/20 w-fit rounded mb-4 group-hover:text-neon-blue transition-colors">
                   <layer.icon className="w-5 h-5" strokeWidth={1.5} />
                 </div>
                 <p className="text-[10px] font-black text-white uppercase tracking-widest mb-1">{layer.label}</p>
                 <p className="text-[9px] text-white/30 font-bold uppercase tracking-tight">{layer.desc}</p>
               </div>
             ))}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
           <div className="p-8 rounded-lg bg-neutral-950 border border-white/10 space-y-8 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-neon-blue/20" />
              
              <div className="flex items-center gap-3">
                 <Settings className="w-4 h-4 text-neon-blue" />
                 <h4 className="font-black text-[10px] tracking-[0.3em] text-white/30 uppercase">Kernel Params</h4>
              </div>
              
              <div className="space-y-8">
                <div className="space-y-4">
                   <label className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em]">Filter Stride</label>
                   <div className="p-3 rounded bg-white/5 border border-white/10 text-[10px] font-bold text-white/60 uppercase tracking-widest">
                      3x3 Dynamic
                   </div>
                </div>
                <div className="space-y-4">
                   <div className="flex justify-between text-[9px] font-black text-white/20 uppercase tracking-[0.2em]">
                      <span>Entropy Threshold</span>
                      <span className="text-neon-blue">0.45</span>
                   </div>
                   <input type="range" className="w-full accent-neon-blue h-1 bg-white/10" defaultValue={45} />
                </div>
              </div>
           </div>

           <div className="p-8 rounded-lg bg-black border border-white/5 flex items-center justify-between group">
              <div>
                <p className="text-[9px] text-white/20 font-black uppercase tracking-[0.3em] mb-2 group-hover:text-neon-blue transition-colors">Edge Latency</p>
                <p className="text-2xl font-black tracking-tighter tabular-nums text-white group-hover:glow-blue transition-all">0.08<span className="text-neon-blue ml-2 uppercase text-[10px] tracking-widest">ms</span></p>
              </div>
              <Activity className="w-10 h-10 text-emerald-500/20 group-hover:text-emerald-500/40 transition-colors" />
           </div>

           {error && (
             <div className="p-5 rounded bg-red-500/5 border border-red-500/20 text-red-500 text-[10px] font-black uppercase tracking-widest flex gap-4">
               <AlertCircle className="w-5 h-5 flex-shrink-0" />
               <p>{error}</p>
             </div>
           )}

           <div className="p-6 rounded border border-white/5 bg-white/5 italic">
              <p className="text-[9px] text-white/20 leading-relaxed font-bold uppercase tracking-tight">
                CNN systems utilize spatial correlation to map visual stimuli onto discrete semantic vectors. Local inference ensures data sovereignty.
              </p>
           </div>
        </aside>
      </div>
    </div>
  );
}
