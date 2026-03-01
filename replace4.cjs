const fs = require('fs');

const files = ['src/App.tsx', 'src/components/CalculationSystem.tsx'];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  content = content.replace(/hover:bg-zinc-400\/20 dark:bg-zinc-700\/40/g, 'hover:bg-zinc-400/20 dark:hover:bg-zinc-700/40');
  
  fs.writeFileSync(file, content);
});
console.log('Replacements done.');
