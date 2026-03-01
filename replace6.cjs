const fs = require('fs');

const files = ['src/App.tsx', 'src/components/CalculationSystem.tsx'];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  content = content.replace(/text-zinc-200/g, 'text-zinc-700 dark:text-zinc-300');
  
  fs.writeFileSync(file, content);
});
console.log('Replacements done.');
