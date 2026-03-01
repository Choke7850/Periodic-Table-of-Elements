const fs = require('fs');

const files = ['src/App.tsx', 'src/components/CalculationSystem.tsx'];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  content = content.replace(/focus:border-white\/50/g, 'focus:border-zinc-400/50 dark:focus:border-zinc-500/50');
  
  fs.writeFileSync(file, content);
});
console.log('Replacements done.');
