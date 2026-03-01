const fs = require('fs');
const path = require('path');

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  
  // Theme replacements
  content = content.replace(/bg-zinc-950\/80/g, 'bg-black/40');
  content = content.replace(/bg-zinc-900\/80/g, 'bg-black/60');
  content = content.replace(/border-zinc-800\/50/g, 'border-white/10');
  content = content.replace(/text-zinc-100/g, 'text-white');
  content = content.replace(/text-zinc-400/g, 'text-gray-400');
  content = content.replace(/hover:bg-zinc-700\/80/g, 'hover:bg-white/10');
  content = content.replace(/bg-zinc-950\/40/g, 'bg-black/50');
  content = content.replace(/focus:border-blue-500/g, 'focus:border-white/50');
  content = content.replace(/bg-blue-600/g, 'bg-white/20');
  content = content.replace(/hover:bg-blue-700/g, 'hover:bg-white/30');
  content = content.replace(/text-blue-400/g, 'text-white');
  content = content.replace(/text-blue-500/g, 'text-white');
  content = content.replace(/bg-blue-500\/10/g, 'bg-white/10');
  content = content.replace(/border-blue-500\/30/g, 'border-white/20');
  content = content.replace(/bg-blue-500/g, 'bg-white/20');
  content = content.replace(/bg-zinc-800\/80/g, 'bg-white/5');
  content = content.replace(/border-zinc-700\/50/g, 'border-white/10');
  content = content.replace(/text-zinc-300/g, 'text-gray-300');
  
  fs.writeFileSync(filePath, content, 'utf8');
}

replaceInFile(path.join(__dirname, 'src/App.tsx'));
replaceInFile(path.join(__dirname, 'src/components/CalculationSystem.tsx'));
replaceInFile(path.join(__dirname, 'src/components/StandardCalculator.tsx'));

console.log('Theme updated successfully');
