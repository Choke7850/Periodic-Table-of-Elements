const fs = require('fs');

const files = ['src/App.tsx', 'src/components/CalculationSystem.tsx'];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  content = content.replace(/bg-zinc-400\/30 dark:bg-zinc-700\/50\/20/g, 'bg-zinc-400/30 dark:bg-zinc-700/50');
  content = content.replace(/hover:bg-zinc-400\/10 dark:bg-zinc-700\/30/g, 'hover:bg-zinc-400/10 dark:hover:bg-zinc-700/30');
  
  fs.writeFileSync(file, content);
});
console.log('Replacements done.');
