const fs = require('fs');

function forceDarkTheme(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Backgrounds
  content = content.replace(/bg-white dark:bg-\[#101318\]/g, 'bg-zinc-950/80 backdrop-blur-md');
  content = content.replace(/bg-slate-50 dark:bg-\[#1a1f2e\]/g, 'bg-zinc-900/80 backdrop-blur-md');
  content = content.replace(/bg-slate-100 dark:bg-\[#2a3142\]/g, 'bg-zinc-800/80 backdrop-blur-md');
  content = content.replace(/bg-slate-200 dark:bg-\[#3a4152\]/g, 'bg-zinc-700/80 backdrop-blur-md');
  
  // Text
  content = content.replace(/text-slate-900 dark:text-white/g, 'text-zinc-100');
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
  
  fs.writeFileSync(filePath, content);
  console.log(`Updated ${filePath}`);
}

forceDarkTheme('src/App.tsx');
forceDarkTheme('src/components/CalculationSystem.tsx');
