const fs = require('fs');

function makePureDarkTheme(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Remove light mode classes and keep only dark mode ones
  content = content.replace(/bg-white dark:bg-\[#101318\]/g, 'bg-zinc-950/80 backdrop-blur-md');
  content = content.replace(/bg-slate-50 dark:bg-\[#1a1f2e\]/g, 'bg-zinc-900/80 backdrop-blur-md');
  content = content.replace(/bg-slate-100 dark:bg-\[#2a3142\]/g, 'bg-zinc-800/80 backdrop-blur-md');
  content = content.replace(/bg-slate-200 dark:bg-\[#3a4152\]/g, 'bg-zinc-700/80 backdrop-blur-md');
  
  // Text
  content = content.replace(/text-slate-900 dark:text-white/g, 'text-zinc-100');
  content = content.replace(/text-slate-900 dark:text-zinc-400/g, 'text-zinc-400');
  content = content.replace(/text-slate-900 dark:text-zinc-300/g, 'text-zinc-300');
  content = content.replace(/text-slate-900 dark:text-zinc-200/g, 'text-zinc-200');
  content = content.replace(/text-slate-500 dark:text-white\/50/g, 'text-zinc-400');
  content = content.replace(/text-slate-600 dark:text-white\/70/g, 'text-zinc-300');
  content = content.replace(/text-slate-700 dark:text-white\/80/g, 'text-zinc-200');
  
  // Borders
  content = content.replace(/border-slate-200 dark:border-white\/10/g, 'border-zinc-800/50');
  content = content.replace(/border-slate-300 dark:border-white\/20/g, 'border-zinc-700/50');
  
  // Overlays / Alpha backgrounds
  content = content.replace(/bg-black\/5 dark:bg-white\/5/g, 'bg-white/5');
  content = content.replace(/bg-black\/10 dark:bg-white\/10/g, 'bg-white/10');
  content = content.replace(/bg-white\/60 dark:bg-black\/60/g, 'bg-black/60');
  content = content.replace(/bg-white\/80 dark:bg-black\/80/g, 'bg-black/80');
  
  // Fix hover states
  content = content.replace(/hover:bg-slate-200 dark:hover:bg-\[#2a3142\]/g, 'hover:bg-zinc-700/80');
  content = content.replace(/hover:bg-slate-200 dark:hover:bg-\[#3a4152\]/g, 'hover:bg-zinc-600/80');
  content = content.replace(/hover:bg-slate-100 dark:hover:bg-white\/5/g, 'hover:bg-white/10');
  content = content.replace(/hover:bg-slate-200 dark:hover:bg-white\/10/g, 'hover:bg-white/20');
  content = content.replace(/hover:text-slate-900 dark:hover:text-white/g, 'hover:text-white');
  
  // Remaining dark: classes
  content = content.replace(/dark:bg-\[#1a1f2e\]/g, 'bg-zinc-900/80 backdrop-blur-md');
  content = content.replace(/dark:bg-\[#2a3142\]/g, 'bg-zinc-800/80 backdrop-blur-md');
  content = content.replace(/dark:bg-\[#101318\]/g, 'bg-zinc-950/80 backdrop-blur-md');
  content = content.replace(/dark:text-white/g, 'text-white');
  content = content.replace(/dark:text-zinc-400/g, 'text-zinc-400');
  content = content.replace(/dark:text-zinc-300/g, 'text-zinc-300');
  content = content.replace(/dark:text-zinc-200/g, 'text-zinc-200');
  content = content.replace(/dark:border-white\/10/g, 'border-white/10');
  content = content.replace(/dark:border-white\/20/g, 'border-white/20');
  content = content.replace(/dark:hover:bg-\[#2a3142\]/g, 'hover:bg-zinc-800/80');
  content = content.replace(/dark:hover:bg-\[#3a4152\]/g, 'hover:bg-zinc-700/80');
  content = content.replace(/dark:hover:bg-white\/5/g, 'hover:bg-white/5');
  content = content.replace(/dark:hover:bg-white\/10/g, 'hover:bg-white/10');
  content = content.replace(/dark:hover:text-white/g, 'hover:text-white');
  content = content.replace(/dark:bg-black\/40/g, 'bg-black/40');
  content = content.replace(/dark:bg-black\/60/g, 'bg-black/60');
  content = content.replace(/dark:bg-black\/80/g, 'bg-black/80');
  content = content.replace(/dark:bg-white\/5/g, 'bg-white/5');
  content = content.replace(/dark:bg-white\/10/g, 'bg-white/10');
  content = content.replace(/dark:shadow-\[0_-10px_40px_rgba\(0,0,0,0\.5\)\]/g, 'shadow-[0_-10px_40px_rgba(0,0,0,0.5)]');
  content = content.replace(/dark:text-green-400/g, 'text-green-400');
  content = content.replace(/dark:text-blue-400/g, 'text-blue-400');
  
  // Clean up any double spaces or weird artifacts
  content = content.replace(/bg-slate-100 bg-zinc-900\/80 backdrop-blur-md/g, 'bg-zinc-900/80 backdrop-blur-md');
  content = content.replace(/bg-slate-100 bg-zinc-800\/80 backdrop-blur-md/g, 'bg-zinc-800/80 backdrop-blur-md');
  content = content.replace(/bg-white bg-zinc-950\/80 backdrop-blur-md/g, 'bg-zinc-950/80 backdrop-blur-md');
  content = content.replace(/bg-white bg-zinc-900\/80 backdrop-blur-md/g, 'bg-zinc-900/80 backdrop-blur-md');
  content = content.replace(/text-slate-900 text-zinc-400/g, 'text-zinc-400');
  content = content.replace(/text-slate-900 text-zinc-300/g, 'text-zinc-300');
  content = content.replace(/text-slate-900 text-white/g, 'text-white');
  content = content.replace(/border-slate-200 border-white\/10/g, 'border-white/10');
  content = content.replace(/border-slate-300 border-white\/20/g, 'border-white/20');
  content = content.replace(/bg-slate-50 bg-black\/40/g, 'bg-black/40');
  
  fs.writeFileSync(filePath, content);
  console.log(`Updated ${filePath}`);
}

makePureDarkTheme('src/App.tsx');
makePureDarkTheme('src/components/CalculationSystem.tsx');
