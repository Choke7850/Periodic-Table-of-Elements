const fs = require('fs');

const files = ['src/App.tsx', 'src/components/CalculationSystem.tsx'];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  content = content.replace(/bg-black\/40/g, 'bg-zinc-200/60 dark:bg-zinc-900/60');
  content = content.replace(/bg-black\/60/g, 'bg-zinc-300/60 dark:bg-zinc-950/60');
  content = content.replace(/bg-black\/80/g, 'bg-zinc-300/80 dark:bg-zinc-950/80');
  content = content.replace(/bg-black\/50/g, 'bg-zinc-200/50 dark:bg-zinc-900/50');
  content = content.replace(/text-white/g, 'text-zinc-900 dark:text-zinc-50');
  content = content.replace(/border-white\/10/g, 'border-zinc-400/20 dark:border-zinc-700/50');
  content = content.replace(/border-white\/20/g, 'border-zinc-400/40 dark:border-zinc-700/80');
  content = content.replace(/bg-white\/5/g, 'bg-zinc-400/10 dark:bg-zinc-700/30');
  content = content.replace(/bg-white\/10/g, 'bg-zinc-400/20 dark:bg-zinc-700/40');
  content = content.replace(/bg-white\/20/g, 'bg-zinc-400/30 dark:bg-zinc-700/50');
  content = content.replace(/hover:bg-white\/10/g, 'hover:bg-zinc-400/20 dark:hover:bg-zinc-700/40');
  content = content.replace(/hover:bg-white\/20/g, 'hover:bg-zinc-400/30 dark:hover:bg-zinc-700/50');
  content = content.replace(/hover:bg-white\/30/g, 'hover:bg-zinc-400/40 dark:hover:bg-zinc-700/60');
  content = content.replace(/text-gray-300/g, 'text-zinc-700 dark:text-zinc-300');
  content = content.replace(/text-gray-400/g, 'text-zinc-600 dark:text-zinc-400');
  
  // Fix the specific issue in App.tsx where it has bg-white/70 bg-zinc-200/60 dark:bg-zinc-900/60
  content = content.replace(/bg-white\/70 bg-zinc-200\/60 dark:bg-zinc-900\/60/g, 'bg-zinc-200/60 dark:bg-zinc-950/60');
  
  fs.writeFileSync(file, content);
});
console.log('Replacements done.');
