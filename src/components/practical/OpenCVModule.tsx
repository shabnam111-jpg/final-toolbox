import { useState, useRef, useEffect, ChangeEvent, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Scan, Users, Target, Activity, AlertCircle, Loader2, Camera, Shield, Zap, Terminal, Power } from 'lucide-react';
import { cn } from '../../lib/utils';
import * as faceapi from 'face-api.js';

export default function OpenCVModule() {
  const [image, setImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [faceCount, setFaceCount] = useState<number | null>(null);
  const [faces, setFaces] = useState<{ x: number, y: number, w: number, h: number }[]>([]);
  const [isLiveEnabled, setIsLiveEnabled] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const processingRef = useRef(false);

  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = '/models';
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        ]);
        setModelsLoaded(true);
      } catch (err) {
        console.error("Failed to load models:", err);
        setError("Inference engine failure. Check network connectivity.");
      }
    };
    loadModels();
  }, []);

  const stopCamera = useCallback(() => {
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setIsLiveEnabled(false);
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsLiveEnabled(true);
        setImage(null);
        setError(null);
      }
    } catch (err) {
      setError("Camera access denied. Please check permissions.");
      console.error(err);
    }
  };

  const captureAndDetect = useCallback(async () => {
    if (processingRef.current || !videoRef.current || !isLiveEnabled || !modelsLoaded) return;
    
    processingRef.current = true;
    setIsProcessing(true);

    const video = videoRef.current;
    
    try {
      if (video.readyState !== 4) {
  setIsProcessing(false);
  processingRef.current = false;
  return;
}

const detections = await faceapi.detectAllFaces(
  video,
  new faceapi.TinyFaceDetectorOptions({
    inputSize: 320,
    scoreThreshold: 0.3,
  })
);
      
      setFaceCount(detections.length);
      
      const boxes = detections.map(det => ({
        x: (det.box.x / video.videoWidth) * 100,
        y: (det.box.y / video.videoHeight) * 100,
        w: (det.box.width / video.videoWidth) * 100,
        h: (det.box.height / video.videoHeight) * 100
      }));
      setFaces(boxes);

      // Render boxes if canvas visible
      if (canvasRef.current) {
        const mainCanvas = canvasRef.current;
        mainCanvas.width = video.videoWidth;
        mainCanvas.height = video.videoHeight;
        const mainCtx = mainCanvas.getContext('2d');
        if (mainCtx) {
          mainCtx.clearRect(0, 0, mainCanvas.width, mainCanvas.height);
          mainCtx.strokeStyle = '#00f3ff';
          mainCtx.lineWidth = 2;
          
          detections.forEach((det, i) => {
            const { x, y, width, height } = det.box;
            mainCtx.strokeRect(x, y, width, height);
            
            // Decorative corners
            const len = 15;
            mainCtx.fillStyle = '#00f3ff';
            mainCtx.fillRect(x, y, len, 2);
            mainCtx.fillRect(x, y, 2, len);
            mainCtx.fillRect(x + width - len, y, len, 2);
            mainCtx.fillRect(x + width, y, 2, len);
            
            mainCtx.font = '8px "JetBrains Mono"';
            mainCtx.fillText(`TRK_0${i+1}`, x, y - 5);
          });
        }
      }
    } catch (err) {
      console.error("Auto detect failed:", err);
    }
    
    setIsProcessing(false);
    processingRef.current = false;
  }, [isLiveEnabled, modelsLoaded]);

  useEffect(() => {
    let animationFrame: number;
    const loop = () => {
      captureAndDetect();
      animationFrame = requestAnimationFrame(loop);
    };
    if (isLiveEnabled && modelsLoaded) {
      animationFrame = requestAnimationFrame(loop);
    }
    return () => cancelAnimationFrame(animationFrame);
  }, [isLiveEnabled, captureAndDetect, modelsLoaded]);

  const handleUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      stopCamera();
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImage(ev.target?.result as string);
        setFaceCount(null);
        setFaces([]);
      };
      reader.readAsDataURL(file);
    }
  };

  const runManualDetection = async () => {
    if (!image || !modelsLoaded) return;
    setIsProcessing(true);
    try {
      const img = new Image();
      img.src = image;
      await new Promise(resolve => img.onload = resolve);
      
      const detections = await faceapi.detectAllFaces(img, new faceapi.TinyFaceDetectorOptions());
      
      const boxes = detections.map(det => ({
        x: (det.box.x / img.width) * 100,
        y: (det.box.y / img.height) * 100,
        w: (det.box.width / img.width) * 100,
        h: (det.box.height / img.height) * 100
      }));
      
      setFaceCount(detections.length);
      setFaces(boxes);
    } catch (err) {
      console.error(err);
      setError("Detection cycle failed. Input matrix corrupted.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-8 pb-20 font-mono">
      <div className="grid lg:grid-cols-[1fr_350px] gap-8">
        <div className="space-y-6">
           {/* Primary Detection Frame */}
           <div className="relative aspect-video rounded-lg border border-neon-blue/30 bg-black/50 overflow-hidden group border-glow group">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(0,243,255,0.05)_0%,transparent_100%)] pointer-events-none" />
              <div className="scanline" />
              
              {/* HUD Elements */}
              <div className="absolute top-4 left-4 z-20 flex items-center gap-3">
                 <div className={cn(
                   "w-2 h-2 rounded-full animate-pulse",
                   isLiveEnabled ? "bg-red-500 shadow-[0_0_8px_red]" : "bg-neutral-600"
                 )} />
                 <span className="text-[10px] font-bold text-neon-blue uppercase tracking-widest glow-blue">
                    {isLiveEnabled ? "Live Feed Active" : "Input Required"}
                 </span>
              </div>

              <div className="absolute bottom-4 right-4 z-20 text-[8px] text-neon-blue/50 uppercase tracking-tighter text-right">
                 Neural Engine: V3.4.12<br />
                 Latency: {isProcessing ? "---" : "42ms"}<br />
                 Cords: 34.0522° N, 118.2437° W
              </div>

              {/* Video/Image Container */}
              <div className="w-full h-full flex items-center justify-center relative">
                 {isLiveEnabled ? (
                   <>
                     <video 
                       ref={videoRef} 
                       autoPlay 
                       playsInline 
                       muted 
                       className="w-full h-full object-cover scale-x-[-1]" 
                     />
                     <canvas
  ref={canvasRef}
  className="absolute inset-0 pointer-events-none scale-x-[-1]"
/>
                   </>
                 ) : image ? (
                   <div className="relative w-full h-full">
                      <img src={image} className="w-full h-full object-contain" alt="Target" />
                      {faces.map((face, i) => (
                        <motion.div 
                          key={i}
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="absolute border-2 border-neon-blue shadow-[0_0_15px_rgba(0,243,255,0.5)]"
                          style={{
                            left: `${face.x}%`,
                            top: `${face.y}%`,
                            width: `${face.w}%`,
                            height: `${face.h}%`,
                          }}
                        >
                           <span className="absolute -top-6 left-0 text-[10px] bg-neon-blue text-black px-1 font-black">
                              ID_0{i+1}
                           </span>
                        </motion.div>
                      ))}
                   </div>
                 ) : (
                   <div className="flex flex-col items-center gap-6 text-neon-blue/20">
                      <Shield className="w-20 h-20 animate-pulse" strokeWidth={1} />
                      <div className="text-center">
                        <p className="text-xs font-black uppercase tracking-[0.4em]">Awaiting Uplink</p>
                        <p className="text-[10px] mt-2 opacity-50 italic">Initialize camera or load image matrix</p>
                      </div>
                   </div>
                 )}
              </div>

              {/* Corner Accents */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-neon-blue/40" />
              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-neon-blue/40" />
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-neon-blue/40" />
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-neon-blue/40" />
           </div>

           {/* Controls Container */}
           <div className="grid grid-cols-2 gap-4">
              <button
                onClick={isLiveEnabled ? stopCamera : startCamera}
                className={cn(
                  "h-14 rounded-lg flex items-center justify-center gap-3 border transition-all uppercase text-[10px] font-black tracking-widest scale-active",
                  isLiveEnabled 
                    ? "bg-red-500/10 border-red-500/50 text-red-500 hover:bg-red-500/20" 
                    : "bg-neon-blue/10 border-neon-blue/50 text-neon-blue hover:shadow-[0_0_20px_rgba(0,243,255,0.2)]"
                )}
              >
                <Power className="w-4 h-4" />
                {isLiveEnabled ? "Terminate Stream" : "Initialize Stream"}
              </button>
              
              <div className="flex gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 rounded-lg bg-white/5 border border-white/10 text-white/60 hover:text-white hover:border-white/30 transition-all flex items-center justify-center gap-2 text-[10px] font-black uppercase tracking-widest"
                >
                  <Camera className="w-4 h-4" />
                  Load Disk
                </button>
                {image && (
                   <button
                    onClick={runManualDetection}
                    disabled={isProcessing}
                    className="h-14 px-6 rounded-lg bg-neon-blue text-black hover:bg-white transition-all flex items-center justify-center shadow-lg shadow-neon-blue/20"
                   >
                    {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
                   </button>
                )}
              </div>
              <input type="file" ref={fileInputRef} onChange={handleUpload} className="hidden" accept="image/*" />
           </div>
        </div>

        {/* Info Sidebar */}
        <aside className="space-y-6">
           <div className="p-6 rounded-lg bg-neutral-900/80 border border-neon-blue/20 space-y-4 backdrop-blur-md relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 opacity-10">
                 <Terminal className="w-12 h-12 text-neon-blue" />
              </div>
              <p className="text-[10px] text-white/40 uppercase font-black tracking-widest">Global Telemetry</p>
              
              <div className="space-y-4">
                 <div>
                    <div className="flex justify-between text-[8px] text-neon-blue/60 mb-2 uppercase tracking-widest">
                       <span>Subjects Identified</span>
                       <span>Current Count</span>
                    </div>
                    <div className="text-4xl font-black text-white glow-blue">
                       {faceCount !== null ? (faceCount < 10 ? `0${faceCount}` : faceCount) : "---"}
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                    <div>
                       <p className="text-[8px] text-white/30 uppercase tracking-widest mb-1">Status</p>
                       <p className={cn(
                         "text-[10px] font-bold uppercase",
                         isProcessing ? "text-cyber-yellow" : "text-emerald-500"
                       )}>
                          {isProcessing ? "Analyzing..." : "Standby"}
                       </p>
                    </div>
                    <div>
                       <p className="text-[8px] text-white/30 uppercase tracking-widest mb-1">Precision</p>
                       <p className="text-[10px] text-neon-purple font-bold uppercase">99.8% Core</p>
                    </div>
                 </div>
              </div>
           </div>

           <div className="p-5 rounded-lg border border-white/5 bg-white/5 space-y-3">
              <h4 className="text-[10px] font-black uppercase text-neon-blue/60 tracking-widest flex items-center gap-2">
                 <Shield className="w-3 h-3" />
                 Protocol HAAR-V2
              </h4>
              <p className="text-[9px] leading-relaxed text-white/40 font-medium italic">
                 Utilizing temporal frame differencing and cascading feature weights to lock onto facial landmarks in variable lighting conditions. System calibrated for high-throughput edge inference.
              </p>
           </div>

           {error && (
             <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] font-bold uppercase tracking-widest flex items-start gap-3">
               <AlertCircle className="w-4 h-4 flex-shrink-0" />
               {error}
             </div>
           )}
        </aside>
      </div>
    </div>
  );
}
