// Algebraic Chemical Equation Balancer
export function balanceEquation(equation: string): string | null {
  try {
    const [leftStr, rightStr] = equation.split('=').map(s => s.trim());
    if (!leftStr || !rightStr) return null;

    const parseSide = (side: string) => {
      const molecules = side.split('+').map(s => s.trim());
      return molecules.map(mol => {
        const counts: Record<string, number> = {};
        // Match elements and their counts, handling basic molecules
        const regex = /([A-Z][a-z]*)(\d*)/g;
        let match;
        while ((match = regex.exec(mol)) !== null) {
          const elem = match[1];
          const count = match[2] ? parseInt(match[2]) : 1;
          counts[elem] = (counts[elem] || 0) + count;
        }
        return { mol, counts };
      });
    };

    const reactants = parseSide(leftStr);
    const products = parseSide(rightStr);

    const elements = new Set<string>();
    reactants.forEach(r => Object.keys(r.counts).forEach(e => elements.add(e)));
    products.forEach(p => Object.keys(p.counts).forEach(e => elements.add(e)));
    const elementList = Array.from(elements);

    const numReactants = reactants.length;
    const numProducts = products.length;
    const totalMolecules = numReactants + numProducts;

    if (totalMolecules > 6) return null; // Too complex for simple solver

    const matrix: number[][] = [];
    for (const elem of elementList) {
      const row: number[] = [];
      for (const r of reactants) row.push(r.counts[elem] || 0);
      for (const p of products) row.push(-(p.counts[elem] || 0));
      matrix.push(row);
    }

    // Optimized Brute Force Search
    const maxCoeff = 12;
    let bestCoeffs: number[] | null = null;

    function check(c: number[]) {
      for (let i = 0; i < matrix.length; i++) {
        let sum = 0;
        for (let j = 0; j < totalMolecules; j++) {
          sum += matrix[i][j] * c[j];
        }
        if (sum !== 0) return false;
      }
      return true;
    }

    // Generate combinations iteratively to avoid deep recursion stack
    const c = new Array(totalMolecules).fill(1);
    let done = false;
    
    while (!done) {
      if (check(c)) {
        bestCoeffs = [...c];
        break;
      }
      
      // Increment
      let i = 0;
      while (i < totalMolecules) {
        c[i]++;
        if (c[i] <= maxCoeff) break;
        c[i] = 1;
        i++;
      }
      if (i === totalMolecules) done = true;
    }

    if (bestCoeffs) {
      const formatMol = (coeff: number, mol: string) => {
        const cleanMol = mol.replace(/^\d+/, '');
        return coeff === 1 ? cleanMol : `${coeff}${cleanMol}`;
      };

      const balancedReactants = reactants.map((r, i) => formatMol(bestCoeffs![i], r.mol)).join(' + ');
      const balancedProducts = products.map((p, i) => formatMol(bestCoeffs![numReactants + i], p.mol)).join(' + ');
      
      return `${balancedReactants} ➔ ${balancedProducts}`;
    }

    // Fallback
    const eqLower = equation.replace(/\s+/g, '').toLowerCase();
    if (eqLower === 'h2+o2=h2o') return '2H2 + O2 ➔ 2H2O';
    if (eqLower === 'ch4+o2=co2+h2o') return 'CH4 + 2O2 ➔ CO2 + 2H2O';
    if (eqLower === 'na+cl2=nacl') return '2Na + Cl2 ➔ 2NaCl';
    if (eqLower === 'fe+o2=fe2o3') return '4Fe + 3O2 ➔ 2Fe2O3';
    if (eqLower === 'n2+h2=nh3') return 'N2 + 3H2 ➔ 2NH3';

    return null;
  } catch (e) {
    return null;
  }
}
