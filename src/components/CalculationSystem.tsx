import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

// Constants
const C = 299792458; // Speed of light in m/s
const H = 6.62607015e-34; // Planck constant in J s
const EV_TO_J = 1.602176634e-19;
const A_0 = 5.29177210903e-11; // Bohr radius in m
const M_P = 1.007276466812; // Proton mass in u
const M_N = 1.00866491588; // Neutron mass in u
const U_TO_MEV = 931.494; // 1 u in MeV/c^2

export const CalculationSystem = () => {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState('nuclear');
  const [activeCalc, setActiveCalc] = useState('mass_defect');

  // Form states
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [result, setResult] = useState<React.ReactNode | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputs({ ...inputs, [e.target.name]: e.target.value });
  };

  const calculate = () => {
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
      }
    } catch (e) {
      setResult(<p className="text-red-400">Invalid input</p>);
    }
  };

  const categories = [
    { id: 'nuclear', label: t('calc_nuclear'), calcs: [
      { id: 'mass_defect', label: t('mass_defect') },
      { id: 'half_life', label: t('half_life') }
    ]},
    { id: 'quantum', label: t('calc_quantum'), calcs: [
      { id: 'energy_levels', label: t('energy_levels') },
      { id: 'bohr_radius', label: t('bohr_radius') },
      { id: 'photon_energy', label: t('photon_energy') }
    ]},
    { id: 'energy', label: t('calc_energy_power'), calcs: [
      { id: 'mass_energy', label: t('mass_energy') },
      { id: 'power_output', label: t('power_output') }
    ]}
  ];

  return (
    <div className="flex flex-col md:flex-row gap-6 w-full max-w-6xl mx-auto mt-8">
      {/* Sidebar */}
      <div className="w-full md:w-64 flex-shrink-0 space-y-6">
        {categories.map(cat => (
          <div key={cat.id} className="space-y-2">
            <h3 className="text-sm font-semibold text-white/50 uppercase tracking-wider">{cat.label}</h3>
            <div className="flex flex-col space-y-1">
              {cat.calcs.map(calc => (
                <button
                  key={calc.id}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setActiveCalc(calc.id);
                    setResult(null);
                    setInputs({});
                  }}
                  className={`text-left px-3 py-2 rounded-md text-sm transition-colors ${activeCalc === calc.id ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' : 'text-white/70 hover:bg-white/5'}`}
                >
                  {calc.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="flex-1 bg-[#1a1f2e] p-6 rounded-xl border border-white/10">
        <h2 className="text-2xl font-semibold mb-6 text-white">
          {categories.flatMap(c => c.calcs).find(c => c.id === activeCalc)?.label}
        </h2>

        <div className="space-y-4 max-w-md">
          {activeCalc === 'mass_defect' && (
            <>
              <div>
                <label className="block text-sm text-white/70 mb-1">{t('protons')}</label>
                <input type="number" name="z" value={inputs.z || ''} onChange={handleInputChange} className="w-full bg-[#101318] border border-white/10 rounded-md px-3 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm text-white/70 mb-1">{t('mass_number')}</label>
                <input type="number" name="a" value={inputs.a || ''} onChange={handleInputChange} className="w-full bg-[#101318] border border-white/10 rounded-md px-3 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm text-white/70 mb-1">{t('actual_mass')}</label>
                <input type="number" step="0.000001" name="m_actual" value={inputs.m_actual || ''} onChange={handleInputChange} className="w-full bg-[#101318] border border-white/10 rounded-md px-3 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
            </>
          )}

          {activeCalc === 'half_life' && (
            <>
              <div>
                <label className="block text-sm text-white/70 mb-1">{t('initial_amount')}</label>
                <input type="number" name="n0" value={inputs.n0 || ''} onChange={handleInputChange} className="w-full bg-[#101318] border border-white/10 rounded-md px-3 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm text-white/70 mb-1">{t('half_life_time')}</label>
                <input type="number" name="t_half" value={inputs.t_half || ''} onChange={handleInputChange} className="w-full bg-[#101318] border border-white/10 rounded-md px-3 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm text-white/70 mb-1">{t('time_elapsed')}</label>
                <input type="number" name="time" value={inputs.time || ''} onChange={handleInputChange} className="w-full bg-[#101318] border border-white/10 rounded-md px-3 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
            </>
          )}

          {activeCalc === 'energy_levels' && (
            <>
              <div>
                <label className="block text-sm text-white/70 mb-1">{t('quantum_n')}</label>
                <input type="number" min="1" name="n" value={inputs.n || ''} onChange={handleInputChange} className="w-full bg-[#101318] border border-white/10 rounded-md px-3 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
            </>
          )}

          {activeCalc === 'bohr_radius' && (
            <>
              <div>
                <label className="block text-sm text-white/70 mb-1">{t('quantum_n')}</label>
                <input type="number" min="1" name="n" value={inputs.n || ''} onChange={handleInputChange} className="w-full bg-[#101318] border border-white/10 rounded-md px-3 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
            </>
          )}

          {activeCalc === 'photon_energy' && (
            <>
              <div>
                <label className="block text-sm text-white/70 mb-1">{t('wavelength_nm')}</label>
                <input type="number" name="wl" value={inputs.wl || ''} onChange={handleInputChange} className="w-full bg-[#101318] border border-white/10 rounded-md px-3 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
            </>
          )}

          {activeCalc === 'mass_energy' && (
            <>
              <div>
                <label className="block text-sm text-white/70 mb-1">{t('mass_kg')}</label>
                <input type="number" name="m" value={inputs.m || ''} onChange={handleInputChange} className="w-full bg-[#101318] border border-white/10 rounded-md px-3 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
            </>
          )}

          {activeCalc === 'power_output' && (
            <>
              <div>
                <label className="block text-sm text-white/70 mb-1">{t('energy_joules')}</label>
                <input type="number" name="e" value={inputs.e || ''} onChange={handleInputChange} className="w-full bg-[#101318] border border-white/10 rounded-md px-3 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-sm text-white/70 mb-1">{t('time_sec')}</label>
                <input type="number" name="t_sec" value={inputs.t_sec || ''} onChange={handleInputChange} className="w-full bg-[#101318] border border-white/10 rounded-md px-3 py-2 text-white focus:outline-none focus:border-blue-500" />
              </div>
            </>
          )}

          <button
            onClick={calculate}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors mt-4"
          >
            {t('calculate')}
          </button>

          {result && (
            <div className="mt-6 p-4 bg-[#101318] rounded-md border border-white/10">
              <h4 className="text-sm text-white/50 mb-3 uppercase tracking-wider">{t('result')}</h4>
              <div className="font-mono text-sm text-green-400">
                {result}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
