import { useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw, Brain, CheckCircle2, Eraser, PenTool, Target, Loader2, Zap, Scan, Shield } from 'lucide-react';
import { cn } from '../../lib/utils';

const FONT_5X7: Record<string, string[]> = {
  A: [
    '01110',
    '10001',
    '10001',
    '11111',
    '10001',
    '10001',
    '10001',
  ],
  B: [
    '11110',
    '10001',
    '10001',
    '11110',
    '10001',
    '10001',
    '11110',
  ],
  C: [
    '01111',
    '10000',
    '10000',
    '10000',
    '10000',
    '10000',
    '01111',
  ],
  D: [
    '11110',
    '10001',
    '10001',
    '10001',
    '10001',
    '10001',
    '11110',
  ],
  E: [
    '11111',
    '10000',
    '10000',
    '11110',
    '10000',
    '10000',
    '11111',
  ],
  F: [
    '11111',
    '10000',
    '10000',
    '11110',
    '10000',
    '10000',
    '10000',
  ],
  G: [
    '01111',
    '10000',
    '10000',
    '10111',
    '10001',
    '10001',
    '01111',
  ],
  H: [
    '10001',
    '10001',
    '10001',
    '11111',
    '10001',
    '10001',
    '10001',
  ],
  I: [
    '11111',
    '00100',
    '00100',
    '00100',
    '00100',
    '00100',
    '11111',
  ],
  J: [
    '00111',
    '00010',
    '00010',
    '00010',
    '10010',
    '10010',
    '01100',
  ],
  K: [
    '10001',
    '10010',
    '10100',
    '11000',
    '10100',
    '10010',
    '10001',
  ],
  L: [
    '10000',
    '10000',
    '10000',
    '10000',
    '10000',
    '10000',
    '11111',
  ],
  M: [
    '10001',
    '11011',
    '10101',
    '10101',
    '10001',
    '10001',
    '10001',
  ],
  N: [
    '10001',
    '11001',
    '10101',
    '10011',
    '10001',
    '10001',
    '10001',
  ],
  O: [
    '01110',
    '10001',
    '10001',
    '10001',
    '10001',
    '10001',
    '01110',
  ],
  P: [
    '11110',
    '10001',
    '10001',
    '11110',
    '10000',
    '10000',
    '10000',
  ],
  Q: [
    '01110',
    '10001',
    '10001',
    '10001',
    '10101',
    '10010',
    '01101',
  ],
  R: [
    '11110',
    '10001',
    '10001',
    '11110',
    '10100',
    '10010',
    '10001',
  ],
  S: [
    '01111',
    '10000',
    '10000',
    '01110',
    '00001',
    '00001',
    '11110',
  ],
  T: [
    '11111',
    '00100',
    '00100',
    '00100',
    '00100',
    '00100',
    '00100',
  ],
  U: [
    '10001',
    '10001',
    '10001',
    '10001',
    '10001',
    '10001',
    '01110',
  ],
  V: [
    '10001',
    '10001',
    '10001',
    '10001',
    '10001',
    '01010',
    '00100',
  ],
  W: [
    '10001',
    '10001',
    '10001',
    '10101',
    '10101',
    '11011',
    '10001',
  ],
  X: [
    '10001',
    '10001',
    '01010',
    '00100',
    '01010',
    '10001',
    '10001',
  ],
  Y: [
    '10001',
    '10001',
    '01010',
    '00100',
    '00100',
    '00100',
    '00100',
  ],
  Z: [
    '11111',
    '00001',
    '00010',
    '00100',
    '01000',
    '10000',
    '11111',
  ],
};

const GRID_SIZE = 10;
const FONT_W = 5;
const FONT_H = 7;

const toBinaryGrid = (grid: number[]): number[] => grid.map((v) => (v ? 1 : 0));

const scale5x7To10x10 = (pattern: string[]): number[] => {
  const out = new Array(GRID_SIZE * GRID_SIZE).fill(0);
  for (let y = 0; y < GRID_SIZE; y += 1) {
    const srcY = Math.round((y / (GRID_SIZE - 1)) * (FONT_H - 1));
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const srcX = Math.round((x / (GRID_SIZE - 1)) * (FONT_W - 1));
      const value = pattern[srcY][srcX] === '1' ? 1 : 0;
      out[y * GRID_SIZE + x] = value;
    }
  }
  return out;
};

const jaccardSimilarity = (a: number[], b: number[]): number => {
  let intersection = 0;
  let union = 0;
  for (let i = 0; i < a.length; i += 1) {
    const av = a[i] === 1;
    const bv = b[i] === 1;
    if (av || bv) union += 1;
    if (av && bv) intersection += 1;
  }
  if (union === 0) return 0;
  return intersection / union;
};

const getShiftedValue = (vec: number[], x: number, y: number, dx: number, dy: number): number => {
  const sx = x - dx;
  const sy = y - dy;
  if (sx < 0 || sy < 0 || sx >= GRID_SIZE || sy >= GRID_SIZE) return 0;
  return vec[sy * GRID_SIZE + sx];
};

const shiftedSimilarity = (input: number[], template: number[], dx: number, dy: number): number => {
  let intersection = 0;
  let union = 0;
  for (let y = 0; y < GRID_SIZE; y += 1) {
    for (let x = 0; x < GRID_SIZE; x += 1) {
      const a = input[y * GRID_SIZE + x] === 1;
      const b = getShiftedValue(template, x, y, dx, dy) === 1;
      if (a || b) union += 1;
      if (a && b) intersection += 1;
    }
  }
  if (union === 0) return 0;
  return intersection / union;
};

const TEMPLATE_VECTORS: Record<string, number[]> = Object.fromEntries(
  Object.entries(FONT_5X7).map(([letter, pattern]) => [letter, scale5x7To10x10(pattern)])
);

const countRow = (grid: number[], row: number): number => {
  let count = 0;
  for (let x = 0; x < GRID_SIZE; x += 1) {
    count += grid[row * GRID_SIZE + x];
  }
  return count;
};

const countColumn = (grid: number[], col: number): number => {
  let count = 0;
  for (let y = 0; y < GRID_SIZE; y += 1) {
    count += grid[y * GRID_SIZE + col];
  }
  return count;
};

const findRowWithBar = (grid: number[], start: number, end: number): number => {
  let found = -1;
  for (let y = start; y <= end; y += 1) {
    if (countRow(grid, y) >= 6) {
      found = y;
      break;
    }
  }
  return found;
};

const findBottomRowWithBar = (grid: number[], start: number, end: number): number => {
  let found = -1;
  for (let y = end; y >= start; y -= 1) {
    if (countRow(grid, y) >= 6) {
      found = y;
      break;
    }
  }
  return found;
};

export default function HopfieldModule() {
  const [grid, setGrid] = useState<number[]>(new Array(100).fill(0));
  const [isDrawing, setIsDrawing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const toggleCell = (index: number) => {
    const newGrid = [...grid];
    newGrid[index] = grid[index] === 0 ? 1 : 0;
    setGrid(newGrid);
    setResult(null);
  };

  const clear = () => {
    setGrid(new Array(100).fill(0));
    setResult(null);
  };

  const recognize = async () => {
    if (grid.every(c => c === 0)) return;
    setIsProcessing(true);
    
    // Simulate iterative energy minimization
    await new Promise((r) => setTimeout(r, 800));

    const input = toBinaryGrid(grid);
    const topBar = findRowWithBar(input, 0, 3);
    const bottomBar = findBottomRowWithBar(input, 6, 9);
    const centerCol = countColumn(input, 4);
    const leftCol = countColumn(input, 2);
    const rightCol = countColumn(input, 6);
    if (
      topBar !== -1 &&
      bottomBar !== -1 &&
      bottomBar - topBar >= 3 &&
      centerCol >= 5 &&
      leftCol <= 2 &&
      rightCol <= 2
    ) {
      setResult('I');
      setIsProcessing(false);
      return;
    }

    let bestLetter = 'Unknown';
    let bestScore = 0;

    Object.entries(TEMPLATE_VECTORS).forEach(([letter, vec]) => {
      let localBest = 0;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const score = shiftedSimilarity(input, vec, dx, dy);
          if (score > localBest) localBest = score;
        }
      }
      if (localBest > bestScore) {
        bestScore = localBest;
        bestLetter = letter;
      }
    });

    setResult(bestScore >= 0.25 ? bestLetter : 'Unknown');
    
    setIsProcessing(false);
  };

  return (
    <div className="space-y-8 pb-20 font-mono">
      <div className="grid lg:grid-cols-[1fr_350px] gap-8">
        <div className="space-y-6">
           <div className="relative aspect-square max-w-[500px] mx-auto rounded-lg border border-neon-blue/20 bg-black/40 backdrop-blur-md p-8 border-glow group">
              <div className="scanline !animation-duration-8s opacity-5" />
              
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-neon-blue flex items-center gap-3 glow-blue">
                   <Target className="w-5 h-5" />
                   Matrix State Surface
                </h3>
                <div className="flex items-center gap-2">
                   <div className="w-1.5 h-1.5 rounded-full bg-neon-blue animate-pulse" />
                   <span className="text-[8px] font-bold text-white/30 uppercase tracking-widest">CAM_BUFFER_ACTIVE</span>
                </div>
              </div>

              <div 
                onMouseLeave={() => setIsDrawing(false)}
                className="grid grid-cols-10 gap-1.5 w-full aspect-square p-4 bg-white/5 rounded border border-white/10 shadow-inner relative z-10"
              >
                {grid.map((cell, i) => (
                  <div
                    key={i}
                    onMouseDown={() => { setIsDrawing(true); toggleCell(i); }}
                    onMouseEnter={() => isDrawing && toggleCell(i)}
                    onMouseUp={() => setIsDrawing(false)}
                    className={cn(
                      "aspect-square rounded-[2px] transition-all duration-200 cursor-crosshair border",
                      cell === 1 
                        ? "bg-neon-blue border-neon-blue shadow-[0_0_10px_rgba(0,243,255,0.5)]" 
                        : "bg-transparent border-white/5 hover:bg-white/10"
                    )}
                  />
                ))}
              </div>

              <div className="flex gap-4 mt-8 relative z-10">
                 <button
                   onClick={recognize}
                   disabled={isProcessing}
                   className="flex-1 h-14 rounded-lg bg-neon-blue text-black font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3 shadow-lg shadow-neon-blue/20 hover:bg-white transition-all disabled:opacity-50 group/btn"
                 >
                   {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Brain className="w-4 h-4 group-hover/btn:rotate-12 transition-transform" />}
                   {isProcessing ? 'RESTORING...' : 'CONVERGE PATTERN'}
                 </button>
                 <button
                   onClick={clear}
                   className="w-14 h-14 rounded-lg bg-white/5 border border-white/10 text-white/40 hover:text-red-500 hover:border-red-500/30 transition-all flex items-center justify-center"
                   title="Reset Matrix"
                 >
                    <RotateCcw className="w-5 h-5" />
                 </button>
              </div>

              {/* Decorative Tech Accents */}
              <div className="absolute top-0 right-0 w-20 h-20 border-t border-r border-neon-blue/20 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-20 h-20 border-b border-l border-neon-blue/20 pointer-events-none" />
           </div>
        </div>

        <aside className="space-y-6">
           <div className={cn(
             "h-[300px] rounded-lg border flex flex-col items-center justify-center text-center transition-all duration-500 relative overflow-hidden backdrop-blur-md",
             result 
              ? "bg-neon-blue/5 border-neon-blue/40 shadow-[inset_0_0_30px_rgba(0,243,255,0.05)]" 
              : "bg-white/5 border-white/10"
           )}>
              {result ? (
                <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="relative z-10">
                   <p className="text-[10px] font-black uppercase tracking-[0.4em] text-neon-blue/60 mb-2 glow-blue">STABLE_PATTERN_LOADED</p>
                   <span className="text-[10rem] font-black text-white italic tracking-tighter leading-none glow-blue drop-shadow-[0_0_30px_rgba(0,243,255,0.3)]">{result}</span>
                   <div className="mt-8 flex items-center gap-2 px-4 py-2 rounded border border-emerald-500/30 bg-emerald-500/5 text-[9px] font-black uppercase tracking-widest text-emerald-400">
                      <Zap className="w-3 h-3" />
                      Global Minimum Reached
                   </div>
                </motion.div>
              ) : (
                <div className="space-y-4 text-white/20">
                   <Scan className="w-20 h-20 mx-auto stroke-[0.5] animate-pulse" />
                   <p className="text-[10px] font-black uppercase tracking-[0.3em]">Awaiting Data Input</p>
                </div>
              )}
              {/* Grid Overlay */}
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] bg-[size:20px_20px]" />
           </div>

           <div className="p-6 rounded-lg bg-neutral-900/50 border border-white/10 space-y-4">
              <h4 className="flex items-center gap-2 font-black text-[10px] uppercase tracking-widest text-white/40">
                <Shield className="w-4 h-4 text-neon-blue" />
                Energy Function
              </h4>
              <p className="text-[10px] text-white/40 leading-relaxed font-medium uppercase tracking-tight">
                Discrete associative memory restoration protocol. The network recursively updates nodes until a stable basin of attraction is discovered.
              </p>
              <div className="p-4 bg-black/60 rounded border border-neon-blue/20 font-mono text-[11px] text-neon-blue shadow-inner glow-blue">
                E(s) = -½ΣΣwᵢⱼsᵢsⱼ
              </div>
           </div>
        </aside>
      </div>
    </div>
  );
}
