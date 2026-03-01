import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MoreVertical, X, Search, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { elements } from '../data';
import { balanceEquation } from '../lib/balancer';
import { StandardCalculator } from './StandardCalculator';
import { AnimatedThemeToggler } from './ui/animated-theme-toggler';

// Constants
const C = 299792458; // Speed of light in m/s
const H = 6.62607015e-34; // Planck constant in J s
const EV_TO_J = 1.602176634e-19;
const A_0 = 5.29177210903e-11; // Bohr radius in m
const M_P = 1.007276466812; // Proton mass in u
const M_N = 1.00866491588; // Neutron mass in u
const U_TO_MEV = 931.494; // 1 u in MeV/c^2

export const CalculationSystem = () => {
  const { t, i18n } = useTranslation();
  const [activeCategory, setActiveCategory] = useState('general');
  const [activeCalc, setActiveCalc] = useState('standard_calc');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Form states
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [result, setResult] = useState<React.ReactNode | null>(null);
  const [showElementSelector, setShowElementSelector] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUsageGuide, setShowUsageGuide] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputs({ ...inputs, [e.target.name]: e.target.value });
  };

  const handleElementSelect = (el: any) => {
    if (activeCalc === 'mass_defect') {
      setInputs({
        ...inputs,
        z: el.number.toString(),
        a: Math.round(parseFloat(el.mass)).toString(), // Approximation
        m_actual: el.mass.toString()
      });
    } else if (activeCalc === 'electron_config') {
      setInputs({
        ...inputs,
        z_config: el.number.toString()
      });
    }
    setShowElementSelector(false);
    setSearchQuery('');
  };

  const filteredElements = elements.filter(el => 
    el.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    el.nameTh.includes(searchQuery) ||
    el.symbol.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const calculate = async () => {
    try {
      if (activeCalc === 'mass_defect') {
        const z = parseFloat(inputs.z || '0');
        const a = parseFloat(inputs.a || '0');
        const m_actual = parseFloat(inputs.m_actual || '0');
        
        if (z > 0 && a >= z && m_actual > 0) {
          const neutrons = a - z;
          const expectedMass = (z * M_P) + (neutrons * M_N);
          const massDefect = expectedMass - m_actual;
          const bindingEnergy = massDefect * U_TO_MEV;
          const bePerNucleon = bindingEnergy / a;

          setResult(
            <div className="space-y-2">
              <p><strong>Δm (Mass Defect):</strong> {massDefect.toFixed(6)} u</p>
              <p><strong>Total Binding Energy:</strong> {bindingEnergy.toFixed(2)} MeV</p>
              <p><strong>Binding Energy per Nucleon:</strong> {bePerNucleon.toFixed(2)} MeV/nucleon</p>
            </div>
          );
        }
      } else if (activeCalc === 'half_life') {
        const n0 = parseFloat(inputs.n0 || '0');
        const t_half = parseFloat(inputs.t_half || '0');
        const time = parseFloat(inputs.time || '0');

        if (n0 > 0 && t_half > 0) {
          const lambda = Math.LN2 / t_half;
          const nt = n0 * Math.exp(-lambda * time);
          const activity = lambda * nt;

          setResult(
            <div className="space-y-2">
              <p><strong>Remaining Amount N(t):</strong> {nt.toExponential(4)}</p>
              <p><strong>Decay Constant (λ):</strong> {lambda.toExponential(4)}</p>
              <p><strong>Activity (A):</strong> {activity.toExponential(4)}</p>
            </div>
          );
        }
      } else if (activeCalc === 'energy_levels') {
        const n = parseFloat(inputs.n || '1');
        if (n > 0) {
          const energyEv = -13.6 / (n * n);
          const energyJ = energyEv * EV_TO_J;
          setResult(
            <div className="space-y-2">
              <p><strong>Energy Level (E_n):</strong> {energyEv.toFixed(4)} eV</p>
              <p><strong>Energy in Joules:</strong> {energyJ.toExponential(4)} J</p>
            </div>
          );
        }
      } else if (activeCalc === 'bohr_radius') {
        const n = parseFloat(inputs.n || '1');
        if (n > 0) {
          const r = n * n * A_0;
          setResult(
            <div className="space-y-2">
              <p><strong>Radius (r_n):</strong> {r.toExponential(4)} m</p>
              <p><strong>Radius in pm:</strong> {(r * 1e12).toFixed(2)} pm</p>
            </div>
          );
        }
      } else if (activeCalc === 'photon_energy') {
        const wl = parseFloat(inputs.wl || '0');
        if (wl > 0) {
          const wl_m = wl * 1e-9;
          const energyJ = (H * C) / wl_m;
          const energyEv = energyJ / EV_TO_J;
          setResult(
            <div className="space-y-2">
              <p><strong>Energy (E):</strong> {energyJ.toExponential(4)} J</p>
              <p><strong>Energy in eV:</strong> {energyEv.toFixed(4)} eV</p>
            </div>
          );
        }
      } else if (activeCalc === 'mass_energy') {
        const m = parseFloat(inputs.m || '0');
        if (m > 0) {
          const e = m * C * C;
          setResult(
            <div className="space-y-2">
              <p><strong>Energy (E = mc²):</strong> {e.toExponential(4)} J</p>
            </div>
          );
        }
      } else if (activeCalc === 'power_output') {
        const e = parseFloat(inputs.e || '0');
        const t_sec = parseFloat(inputs.t_sec || '0');
        if (e > 0 && t_sec > 0) {
          const p = e / t_sec;
          setResult(
            <div className="space-y-2">
              <p><strong>Power (P):</strong> {p.toExponential(4)} W</p>
            </div>
          );
        }
      } else if (activeCalc === 'equation_balancer') {
        const reactants = inputs.reactants || '';
        const products = inputs.products || '';
        if (reactants && products) {
          const eq = `${reactants}=${products}`;
          const balanced = balanceEquation(eq);
          if (balanced) {
            setResult(
              <div className="space-y-4">
                <p className="text-lg font-bold text-zinc-900 dark:text-zinc-50 bg-zinc-400/20 dark:bg-zinc-700/40 p-4 rounded-md border border-zinc-400/40 dark:border-zinc-700/80 text-center">{balanced}</p>
              </div>
            );
          } else {
            setResult(<p className="text-red-400">Could not balance equation. Please check the format (e.g., H2 + O2 and H2O).</p>);
          }
        } else {
          setResult(<p className="text-red-400">Please enter both reactants and products.</p>);
        }
      } else if (activeCalc === 'electron_config') {
        const z = parseInt(inputs.z_config || '0');
        if (z > 0) {
          try {
            const response = await fetch('/api/calc/electron-config', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ atomicNumber: z }),
            });
            const data = await response.json();
            if (data.result) {
              setResult(
                <div className="space-y-2">
                  <p><strong>Electron Configuration (Shells):</strong></p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {data.result.map((shell: any, i: number) => (
                      <div key={i} className="bg-zinc-400/30 dark:bg-zinc-700/50 border border-zinc-400/40 dark:border-zinc-700/80 px-3 py-1 rounded-md text-blue-300">
                        n={shell.shell}: {shell.electrons} e⁻
                      </div>
                    ))}
                  </div>
                </div>
              );
            } else {
              setResult(<p className="text-red-400">Error calculating configuration.</p>);
            }
          } catch (err) {
            setResult(<p className="text-red-400">Failed to fetch from server.</p>);
          }
        }
      }
    } catch (e) {
      setResult(<p className="text-red-400">Invalid input</p>);
    }
  };

  const categories = [
    { id: 'general', label: 'General', calcs: [
      { id: 'standard_calc', label: 'Standard Calculator' }
    ]},
    { id: 'nuclear', label: t('calc_nuclear'), calcs: [
      { id: 'mass_defect', label: t('mass_defect') },
      { id: 'half_life', label: t('half_life') }
    ]},
    { id: 'quantum', label: t('calc_quantum'), calcs: [
      { id: 'electron_config', label: t('electron_config') || 'Electron Configuration' },
      { id: 'energy_levels', label: t('energy_levels') },
      { id: 'bohr_radius', label: t('bohr_radius') },
      { id: 'photon_energy', label: t('photon_energy') }
    ]},
    { id: 'energy', label: t('calc_energy_power'), calcs: [
      { id: 'mass_energy', label: t('mass_energy') },
      { id: 'power_output', label: t('power_output') }
    ]},
    { id: 'chemistry', label: t('calc_chemistry') || '5. Chemical Reactions', calcs: [
      { id: 'equation_balancer', label: t('equation_balancer') || 'Equation Balancer' }
    ]}
  ];

  const MenuContent = () => (
    <div className="flex flex-col md:flex-row gap-4 md:gap-8 md:overflow-x-auto pb-4 custom-scrollbar">
      {categories.map(cat => (
        <div key={cat.id} className="space-y-2 min-w-[200px]">
          <h3 className="text-sm font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider whitespace-nowrap">{cat.label}</h3>
          <div className="flex flex-col space-y-1">
            {cat.calcs.map(calc => (
              <button
                key={calc.id}
                onClick={() => {
                  setActiveCategory(cat.id);
                  setActiveCalc(calc.id);
                  setResult(null);
                  setInputs({});
                  setIsMobileMenuOpen(false);
                }}
                className={`text-left px-3 py-2 rounded-md text-sm transition-colors whitespace-nowrap ${activeCalc === calc.id ? 'bg-zinc-400/30 dark:bg-zinc-700/50 text-zinc-900 dark:text-zinc-50 border border-zinc-400/40 dark:border-zinc-700/80' : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-400/10 dark:hover:bg-zinc-700/30'}`}
              >
                {calc.label}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex flex-col w-full max-w-6xl mx-auto mt-8 relative pb-32 md:pb-48">
      {/* Mobile Menu Toggle */}
      <div className="md:hidden fixed bottom-6 right-6 z-[300]">
        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="bg-zinc-400/30 dark:bg-zinc-700/50 text-zinc-900 dark:text-zinc-50 p-3 rounded-full shadow-lg hover:bg-zinc-400/40 dark:hover:bg-zinc-700/60 transition-colors"
        >
          <MoreVertical className="w-6 h-6" />
        </button>
      </div>

      {/* Mobile Slide-out Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="md:hidden fixed inset-0 bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-sm z-[310]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="md:hidden fixed top-0 right-0 bottom-0 w-4/5 max-w-sm bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-md border-l border-zinc-400/20 dark:border-zinc-700/50 p-6 z-[320] overflow-y-auto shadow-2xl"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Calculations</h2>
                <div className="flex items-center gap-4">
                  <AnimatedThemeToggler className="bg-zinc-400/10 dark:bg-zinc-700/30 p-2 rounded-md text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:text-zinc-50 hover:bg-zinc-400/20 dark:hover:bg-zinc-700/40 transition-colors" />
                  <button onClick={() => setIsMobileMenuOpen(false)} className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:text-zinc-50">
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>
              <MenuContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-md p-6 rounded-xl border border-zinc-400/20 dark:border-zinc-700/50 shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {categories.flatMap(c => c.calcs).find(c => c.id === activeCalc)?.label}
          </h2>
          <button 
            onClick={() => setShowUsageGuide(true)}
            className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:text-zinc-50 transition-colors flex items-center gap-2 text-sm bg-zinc-400/10 dark:bg-zinc-700/30 px-3 py-1.5 rounded-md border border-zinc-400/20 dark:border-zinc-700/50"
          >
            <Info className="w-4 h-4" />
            <span className="hidden sm:inline">Usage Guide</span>
          </button>
        </div>

        <div className="space-y-4 max-w-md relative">
          {activeCalc === 'standard_calc' && (
            <div className="w-full">
              <StandardCalculator />
            </div>
          )}

          {activeCalc === 'mass_defect' && (
            <>
              <div className="mb-4">
                <button
                  onClick={() => setShowElementSelector(!showElementSelector)}
                  className="w-full bg-zinc-400/10 dark:bg-zinc-700/30 backdrop-blur-md hover:bg-zinc-400/20 dark:hover:bg-zinc-700/40 backdrop-blur-md text-zinc-900 dark:text-zinc-50 py-2 px-4 rounded-md transition-colors border border-zinc-400/20 dark:border-zinc-700/50 flex items-center justify-between"
                >
                  <span>{t('select_element') || 'Select Element from Table'}</span>
                  <Search className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
                </button>
                
                <AnimatePresence>
                  {showElementSelector && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute z-50 w-full mt-2 bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md shadow-2xl overflow-hidden"
                    >
                      <div className="p-2 border-b border-zinc-400/20 dark:border-zinc-700/50">
                        <input
                          type="text"
                          placeholder="Search element..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-1.5 text-sm text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50"
                        />
                      </div>
                      <div className="max-h-60 overflow-y-auto custom-scrollbar">
                        {filteredElements.map(el => (
                          <button
                            key={el.number}
                            onClick={() => handleElementSelect(el)}
                            className="w-full text-left px-4 py-2 text-sm hover:bg-zinc-400/10 dark:hover:bg-zinc-700/30 transition-colors flex items-center justify-between"
                          >
                            <span>{el.symbol} - {i18n.language === 'th' ? el.nameTh : el.name}</span>
                            <span className="text-zinc-600 dark:text-zinc-400 text-xs">Z={el.number}</span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">{t('protons')}</label>
                <input type="number" name="z" value={inputs.z || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">{t('mass_number')}</label>
                <input type="number" name="a" value={inputs.a || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">{t('actual_mass')}</label>
                <input type="number" step="0.000001" name="m_actual" value={inputs.m_actual || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
            </>
          )}

          {activeCalc === 'half_life' && (
            <>
              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">{t('initial_amount')}</label>
                <input type="number" name="n0" value={inputs.n0 || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">{t('half_life_time')}</label>
                <input type="number" name="t_half" value={inputs.t_half || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">{t('time_elapsed')}</label>
                <input type="number" name="time" value={inputs.time || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
            </>
          )}

          {activeCalc === 'energy_levels' && (
            <>
              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">{t('quantum_n')}</label>
                <input type="number" min="1" name="n" value={inputs.n || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
            </>
          )}

          {activeCalc === 'bohr_radius' && (
            <>
              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">{t('quantum_n')}</label>
                <input type="number" min="1" name="n" value={inputs.n || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
            </>
          )}

          {activeCalc === 'photon_energy' && (
            <>
              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">{t('wavelength_nm')}</label>
                <input type="number" name="wl" value={inputs.wl || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
            </>
          )}

          {activeCalc === 'mass_energy' && (
            <>
              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">{t('mass_kg')}</label>
                <input type="number" name="m" value={inputs.m || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
            </>
          )}

          {activeCalc === 'power_output' && (
            <>
              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">{t('energy_joules')}</label>
                <input type="number" name="e" value={inputs.e || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">{t('time_sec')}</label>
                <input type="number" name="t_sec" value={inputs.t_sec || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
            </>
          )}

          {activeCalc === 'equation_balancer' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">Reactants (e.g., H2 + O2)</label>
                <input type="text" name="reactants" value={inputs.reactants || ''} onChange={handleInputChange} placeholder="H2 + O2" className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
              <div className="flex justify-center">
                <svg className="w-6 h-6 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </div>
              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">Products (e.g., H2O)</label>
                <input type="text" name="products" value={inputs.products || ''} onChange={handleInputChange} placeholder="H2O" className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
            </div>
          )}

          {activeCalc === 'electron_config' && (
            <>
              <div className="mb-4">
                <button
                  onClick={() => setShowElementSelector(!showElementSelector)}
                  className="w-full bg-zinc-400/10 dark:bg-zinc-700/30 backdrop-blur-md hover:bg-zinc-400/20 dark:hover:bg-zinc-700/40 backdrop-blur-md text-zinc-900 dark:text-zinc-50 py-2 px-4 rounded-md transition-colors border border-zinc-400/20 dark:border-zinc-700/50 flex items-center justify-between"
                >
                  <span>{t('select_element') || 'Select Element from Table'}</span>
                  <Search className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
                </button>
                
                <AnimatePresence>
                  {showElementSelector && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute z-50 w-full mt-2 bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md shadow-2xl overflow-hidden"
                    >
                      <div className="p-2 border-b border-zinc-400/20 dark:border-zinc-700/50">
                        <input
                          type="text"
                          placeholder="Search element..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-1.5 text-sm text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50"
                        />
                      </div>
                      <div className="max-h-60 overflow-y-auto custom-scrollbar">
                        {filteredElements.map(el => (
                          <button
                            key={el.number}
                            onClick={() => handleElementSelect(el)}
                            className="w-full text-left px-4 py-2 text-sm hover:bg-zinc-400/10 dark:hover:bg-zinc-700/30 transition-colors flex items-center justify-between"
                          >
                            <span>{el.symbol} - {i18n.language === 'th' ? el.nameTh : el.name}</span>
                            <span className="text-zinc-600 dark:text-zinc-400 text-xs">Z={el.number}</span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">Atomic Number (Z)</label>
                <input type="number" min="1" max="118" name="z_config" value={inputs.z_config || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
            </>
          )}

          {activeCalc !== 'standard_calc' && (
            <button
              onClick={calculate}
              className="w-full bg-zinc-400/30 dark:bg-zinc-700/50 hover:bg-zinc-400/40 dark:hover:bg-zinc-700/60 text-zinc-900 dark:text-zinc-50 font-medium py-2 px-4 rounded-md transition-colors mt-4"
            >
              {t('calculate')}
            </button>
          )}

          {result && activeCalc !== 'standard_calc' && (
            <div className="mt-6 p-4 bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md rounded-md border border-zinc-400/20 dark:border-zinc-700/50">
              <h4 className="text-sm text-zinc-600 dark:text-zinc-400 mb-3 uppercase tracking-wider">{t('result')}</h4>
              <div className="font-mono text-sm text-green-400">
                {result}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Bottom Menu */}
      <div className="hidden md:block fixed bottom-0 left-0 right-0 bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md/90 backdrop-blur-md border-t border-zinc-400/20 dark:border-zinc-700/50 p-4 z-[200]">
        <div className="max-w-6xl mx-auto">
          <MenuContent />
        </div>
      </div>

      {/* Usage Guide Modal */}
      <AnimatePresence>
        {showUsageGuide && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-zinc-300/80 dark:bg-zinc-950/80 backdrop-blur-sm"
          >
            <div className="bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-md p-6 md:p-8 rounded-xl max-w-2xl w-full relative border border-zinc-400/20 dark:border-zinc-700/50 shadow-2xl max-h-[80vh] flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <Info className="w-6 h-6 text-zinc-900 dark:text-zinc-50" />
                  Calculation Usage Guide
                </h2>
                <button 
                  onClick={() => setShowUsageGuide(false)}
                  className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:text-zinc-50"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              
              <div className="overflow-y-auto custom-scrollbar pr-2 space-y-6 text-zinc-700 dark:text-zinc-300 text-sm md:text-base">
                <section>
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-2 pb-1 border-b border-zinc-400/20 dark:border-zinc-700/50">Nuclear Physics</h3>
                  <ul className="list-disc pl-5 space-y-2">
                    <li><strong>Mass Defect:</strong> Select an element from the table using the search button. It auto-fills Protons (Z) and Mass Number (A). Enter the actual mass to calculate Mass Defect (Δm) and Binding Energy.</li>
                    <li><strong>Half-Life:</strong> Enter the initial amount of substance, its half-life, and the time elapsed to find the remaining amount and activity.</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-2 pb-1 border-b border-zinc-400/20 dark:border-zinc-700/50">Quantum Mechanics</h3>
                  <ul className="list-disc pl-5 space-y-2">
                    <li><strong>Electron Configuration:</strong> Enter the atomic number (Z) to calculate the electron distribution across shells.</li>
                    <li><strong>Energy Levels:</strong> Enter the principal quantum number (n) to calculate the energy level of an electron in a Hydrogen atom (in eV and Joules).</li>
                    <li><strong>Bohr Radius:</strong> Enter the principal quantum number (n) to find the radius of the electron orbit.</li>
                    <li><strong>Photon Energy:</strong> Enter the wavelength of light (in nm) to calculate the energy of a single photon.</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-2 pb-1 border-b border-zinc-400/20 dark:border-zinc-700/50">Energy & Power</h3>
                  <ul className="list-disc pl-5 space-y-2">
                    <li><strong>Mass-Energy Equivalence:</strong> Enter mass in kg to calculate the equivalent energy using E = mc².</li>
                    <li><strong>Power Output:</strong> Enter energy (Joules) and time (seconds) to calculate power in Watts.</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-2 pb-1 border-b border-zinc-400/20 dark:border-zinc-700/50">Chemical Reactions</h3>
                  <ul className="list-disc pl-5 space-y-2">
                    <li><strong>Equation Balancer:</strong> Enter a chemical equation (e.g., <code className="bg-zinc-400/30 dark:bg-zinc-700/50 px-1 rounded">H2 + O2 = H2O</code>) to automatically balance it. Note: Currently supports basic combustion and synthesis reactions.</li>
                  </ul>
                </section>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
