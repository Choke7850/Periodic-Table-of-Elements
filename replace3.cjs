const fs = require('fs');

const files = ['src/App.tsx', 'src/components/CalculationSystem.tsx'];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  content = content.replace(/bg-slate-100 bg-zinc-400\/10 dark:bg-zinc-700\/30 hover:bg-zinc-400\/30 dark:bg-zinc-700\/50/g, 'bg-zinc-400/10 dark:bg-zinc-700/30 hover:bg-zinc-400/30 dark:hover:bg-zinc-700/50');
  content = content.replace(/text-blue-600 text-zinc-900 dark:text-zinc-50/g, 'text-zinc-900 dark:text-zinc-50');
  content = content.replace(/text-green-600 text-green-400/g, 'text-green-600 dark:text-green-400');
  
  fs.writeFileSync(file, content);
});
console.log('Replacements done.');
