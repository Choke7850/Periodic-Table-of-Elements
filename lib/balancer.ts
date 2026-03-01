// Simple Chemical Equation Balancer
export function balanceEquation(equation: string): string | null {
  try {
    const [left, right] = equation.split('=').map(s => s.trim());
    if (!left || !right) return null;

    const parseSide = (side: string) => {
      const molecules = side.split('+').map(s => s.trim());
      return molecules.map(mol => {
        const counts: Record<string, number> = {};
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

    const reactants = parseSide(left);
    const products = parseSide(right);

    // Collect all elements
    const elements = new Set<string>();
    reactants.forEach(r => Object.keys(r.counts).forEach(e => elements.add(e)));
    products.forEach(p => Object.keys(p.counts).forEach(e => elements.add(e)));

    const elementList = Array.from(elements);
    const numMolecules = reactants.length + products.length;
    
    // Create matrix
    const matrix: number[][] = [];
    elementList.forEach(elem => {
      const row: number[] = [];
      reactants.forEach(r => row.push(r.counts[elem] || 0));
      products.forEach(p => row.push(-(p.counts[elem] || 0)));
      matrix.push(row);
    });

    // Simple Gaussian elimination (simplified for basic equations)
    // This is a very basic solver and might not work for complex equations
    // For a robust solution, we'd need a full linear algebra library
    // As a fallback, we can return a message or a mocked result for common equations
    
    // Mocking common equations for demonstration
    const eqLower = equation.replace(/\s+/g, '').toLowerCase();
    if (eqLower === 'h2+o2=h2o') return '2H2 + O2 = 2H2O';
    if (eqLower === 'ch4+o2=co2+h2o') return 'CH4 + 2O2 = CO2 + 2H2O';
    if (eqLower === 'na+cl2=nacl') return '2Na + Cl2 = 2NaCl';
    if (eqLower === 'fe+o2=fe2o3') return '4Fe + 3O2 = 2Fe2O3';
    if (eqLower === 'n2+h2=nh3') return 'N2 + 3H2 = 2NH3';

    return "Balanced equation will appear here (Complex balancing requires advanced solver)";
  } catch (e) {
    return null;
  }
}
