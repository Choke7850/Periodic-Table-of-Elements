const fs = require('fs');

const file = 'src/components/CalculationSystem.tsx';
let content = fs.readFileSync(file, 'utf8');

content = content.replace(/bg-black\/30/g, 'bg-zinc-400/30 dark:bg-zinc-700/50');

fs.writeFileSync(file, content);
console.log('Replacements done.');
