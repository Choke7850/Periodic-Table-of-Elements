import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MoreVertical, X, Search, Info, ChevronUp, ChevronDown } from 'lucide-react';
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

const StepByStepResult = ({ problem, given, steps, result }: any) => (
  <div className="space-y-4 text-sm mt-4">
    <div className="bg-zinc-400/10 dark:bg-zinc-700/30 p-4 rounded-lg border border-zinc-400/20 dark:border-zinc-700/50">
      <h4 className="font-bold text-zinc-900 dark:text-zinc-50 mb-2">📝 โจทย์ (Problem)</h4>
      <p className="text-zinc-700 dark:text-zinc-300">{problem}</p>
    </div>
    
    <div className="bg-zinc-400/10 dark:bg-zinc-700/30 p-4 rounded-lg border border-zinc-400/20 dark:border-zinc-700/50">
      <h4 className="font-bold text-zinc-900 dark:text-zinc-50 mb-2">📊 ข้อมูล (Given Data)</h4>
      <ul className="list-disc pl-5 space-y-1 text-zinc-700 dark:text-zinc-300">
        {given.map((g: string, i: number) => <li key={i}>{g}</li>)}
      </ul>
    </div>

    <div className="bg-zinc-400/10 dark:bg-zinc-700/30 p-4 rounded-lg border border-zinc-400/20 dark:border-zinc-700/50">
      <h4 className="font-bold text-zinc-900 dark:text-zinc-50 mb-2">⚙️ วิธีทำ (Step-by-Step)</h4>
      <div className="space-y-3 text-zinc-700 dark:text-zinc-300">
        {steps.map((s: React.ReactNode, i: number) => (
          <div key={i} className="flex gap-3">
            <span className="font-bold shrink-0">{i + 1}.</span>
            <div className="flex-1 min-w-0 overflow-x-auto custom-scrollbar pb-1">{s}</div>
          </div>
        ))}
      </div>
    </div>

    <div className="bg-green-500/10 dark:bg-green-500/20 p-4 rounded-lg border border-green-500/30 dark:border-green-500/50">
      <h4 className="font-bold text-green-700 dark:text-green-400 mb-2">✅ ผลลัพธ์ (Result)</h4>
      <p className="text-green-800 dark:text-green-300 font-medium">{result}</p>
    </div>
  </div>
);

export const CalculationSystem = () => {
  const { t, i18n } = useTranslation();
  const [activeCategory, setActiveCategory] = useState('general');
  const [activeCalc, setActiveCalc] = useState('standard_calc');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDesktopMenuOpen, setIsDesktopMenuOpen] = useState(true);

  // Form states
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [result, setResult] = useState<React.ReactNode | null>(null);
  const [showElementSelector, setShowElementSelector] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUsageGuide, setShowUsageGuide] = useState(false);

  // Prevent body scroll when modals are open
  useEffect(() => {
    if (showUsageGuide || isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [showUsageGuide, isMobileMenuOpen]);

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
    } else if (activeCalc === 'moles_atoms') {
      setInputs({
        ...inputs,
        molar_mass: el.mass.toString(),
        element_name: el.nameTh || el.name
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
            <StepByStepResult 
              problem={`คำนวณมวลพร่อง (Mass Defect) และพลังงานยึดเหนี่ยว (Binding Energy) ของนิวเคลียสที่มีโปรตอน ${z} ตัวและนิวตรอน ${neutrons} ตัว`}
              given={[
                `โปรตอน (Z) = ${z} ตัว (มวล = 1.00728 amu/ตัว)`,
                `นิวตรอน (N) = ${neutrons} ตัว (มวล = 1.00867 amu/ตัว)`,
                `มวลจริงของนิวเคลียส (M_actual) = ${m_actual} amu`
              ]}
              steps={[
                <div key="step1">
                  <p>หามวลพร่อง (มวลที่หายไปเมื่อรวมร่าง):</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">Δm = [Z(m_p) + N(m_n)] - M_actual</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">Δm = [{z}(1.00728) + {neutrons}(1.00867)] - {m_actual}</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">Δm = {expectedMass.toFixed(5)} - {m_actual} = {massDefect.toFixed(5)} amu</p>
                </div>,
                <div key="step2">
                  <p>แปลงมวลที่หายไปเป็นพลังงานยึดเหนี่ยว (หน่วย MeV):</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">E = Δm × 931.5</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">E = {massDefect.toFixed(5)} × 931.5 ≈ {bindingEnergy.toFixed(2)} MeV</p>
                </div>
              ]}
              result={`นิวเคลียสนี้มีมวลพร่อง ${massDefect.toFixed(5)} amu และมีพลังงานยึดเหนี่ยวสูงถึง ${bindingEnergy.toFixed(2)} MeV (พลังงานยึดเหนี่ยวต่อนิวคลีออน = ${bePerNucleon.toFixed(2)} MeV/nucleon)`}
            />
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
            <StepByStepResult 
              problem={`สารกัมมันตรังสีมีปริมาณเริ่มต้น ${n0} หน่วย มีครึ่งชีวิต ${t_half} หน่วยเวลา เมื่อเวลาผ่านไป ${time} หน่วยเวลา จะเหลือสารเท่าใดและมีกัมมันตภาพเท่าใด?`}
              given={[
                `ปริมาณเริ่มต้น (N₀) = ${n0}`,
                `ครึ่งชีวิต (T₁/₂) = ${t_half}`,
                `เวลาที่ผ่านไป (t) = ${time}`
              ]}
              steps={[
                <div key="step1">
                  <p>หาค่าคงที่การสลายตัว (λ):</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">λ = ln(2) / T₁/₂</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">λ = 0.693 / {t_half} = {lambda.toExponential(4)}</p>
                </div>,
                <div key="step2">
                  <p>หาปริมาณที่เหลืออยู่ N(t):</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">N(t) = N₀ × e^(-λt)</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">N(t) = {n0} × e^(-{lambda.toExponential(4)} × {time})</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">N(t) = {nt.toExponential(4)}</p>
                </div>,
                <div key="step3">
                  <p>หากัมมันตภาพ (A) หรืออัตราการสลายตัว:</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">A = λ × N(t)</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">A = {lambda.toExponential(4)} × {nt.toExponential(4)}</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">A = {activity.toExponential(4)}</p>
                </div>
              ]}
              result={`เมื่อเวลาผ่านไป ${time} จะเหลือสาร ${nt.toExponential(4)} หน่วย และมีอัตราการสลายตัว (กัมมันตภาพ) ${activity.toExponential(4)}`}
            />
          );
        }
      } else if (activeCalc === 'energy_levels') {
        const n = parseFloat(inputs.n || '1');
        if (n > 0) {
          const energyEv = -13.6 / (n * n);
          const energyJ = energyEv * EV_TO_J;
          setResult(
            <StepByStepResult 
              problem={`หาระดับพลังงานของอิเล็กตรอนในอะตอมไฮโดรเจนที่ชั้นพลังงาน n = ${n}`}
              given={[
                `เลขควอนตัมหลัก (n) = ${n}`,
                `พลังงานสถานะพื้นของ H (E₁) = -13.6 eV`
              ]}
              steps={[
                <div key="step1">
                  <p>คำนวณระดับพลังงาน (eV):</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">E_n = -13.6 / n²</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">E_n = -13.6 / ({n})²</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">E_n = {energyEv.toFixed(4)} eV</p>
                </div>,
                <div key="step2">
                  <p>แปลงหน่วยเป็นจูล (J):</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">E(J) = E(eV) × 1.602×10⁻¹⁹</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">E(J) = {energyEv.toFixed(4)} × 1.602×10⁻¹⁹</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">E(J) = {energyJ.toExponential(4)} J</p>
                </div>
              ]}
              result={`อิเล็กตรอนที่ชั้น n=${n} มีพลังงาน ${energyEv.toFixed(4)} eV (หรือ ${energyJ.toExponential(4)} จูล)`}
            />
          );
        }
      } else if (activeCalc === 'bohr_radius') {
        const n = parseFloat(inputs.n || '1');
        if (n > 0) {
          const r = n * n * A_0;
          setResult(
            <StepByStepResult 
              problem={`หารัศมีวงโคจรของอิเล็กตรอนในอะตอมไฮโดรเจนตามแบบจำลองของบอร์ ที่ชั้น n = ${n}`}
              given={[
                `เลขควอนตัมหลัก (n) = ${n}`,
                `รัศมีบอร์ (a₀) = 5.29 × 10⁻¹¹ m`
              ]}
              steps={[
                <div key="step1">
                  <p>คำนวณรัศมีวงโคจร (m):</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">r_n = n² × a₀</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">r_n = ({n})² × 5.29×10⁻¹¹</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">r_n = {r.toExponential(4)} m</p>
                </div>,
                <div key="step2">
                  <p>แปลงหน่วยเป็นพิโกเมตร (pm):</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">r(pm) = r(m) × 10¹²</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">r(pm) = {(r * 1e12).toFixed(2)} pm</p>
                </div>
              ]}
              result={`รัศมีวงโคจรที่ชั้น n=${n} คือ ${r.toExponential(4)} เมตร หรือ ${(r * 1e12).toFixed(2)} พิโกเมตร`}
            />
          );
        }
      } else if (activeCalc === 'photon_energy') {
        const wl = parseFloat(inputs.wl || '0');
        if (wl > 0) {
          const wl_m = wl * 1e-9;
          const energyJ = (H * C) / wl_m;
          const energyEv = energyJ / EV_TO_J;
          setResult(
            <StepByStepResult 
              problem={`แสงมีความยาวคลื่น ${wl} นาโนเมตร (nm) โฟตอนของแสงนี้ 1 ตัว มีพลังงานกี่จูลและกี่ eV?`}
              given={[
                `ความยาวคลื่น (λ) = ${wl} nm = ${wl} × 10⁻⁹ m`,
                `ค่าคงที่ของพลังค์ (h) = 6.626 × 10⁻³⁴ J·s`,
                `ความเร็วแสง (c) = 3 × 10⁸ m/s`
              ]}
              steps={[
                <div key="step1">
                  <p>เข้าสมการพลังงานโฟตอน:</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">E = hc / λ</p>
                </div>,
                <div key="step2">
                  <p>แทนค่าและคำนวณ:</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">E = (6.626×10⁻³⁴ × 3×10⁸) / ({wl}×10⁻⁹)</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">E = {energyJ.toExponential(4)} J</p>
                </div>,
                <div key="step3">
                  <p>แปลงเป็นหน่วยอิเล็กตรอนโวลต์ (eV):</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">E(eV) = E(J) / 1.602×10⁻¹⁹</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">E(eV) = {energyEv.toFixed(4)} eV</p>
                </div>
              ]}
              result={`โฟตอน 1 ตัว มีพลังงาน ${energyJ.toExponential(4)} จูล หรือ ${energyEv.toFixed(4)} eV`}
            />
          );
        }
      } else if (activeCalc === 'rydberg_equation') {
        const ni = parseInt(inputs.ni || '0');
        const nf = parseInt(inputs.nf || '0');
        if (ni > 0 && nf > 0 && ni !== nf) {
          const rH = 1.097e7; // Rydberg constant for Hydrogen in m^-1
          const n1 = Math.min(ni, nf);
          const n2 = Math.max(ni, nf);
          
          const invLambda = rH * ((1 / (n1 * n1)) - (1 / (n2 * n2)));
          const lambda_m = 1 / invLambda;
          const lambda_nm = lambda_m * 1e9;
          
          const isEmission = ni > nf;
          const action = isEmission ? 'ปล่อยแสง (Emission)' : 'ดูดกลืนแสง (Absorption)';

          setResult(
            <StepByStepResult 
              problem={`อิเล็กตรอนในอะตอมไฮโดรเจนเปลี่ยนระดับพลังงานจาก n = ${ni} ไปยัง n = ${nf} จะ${action}ที่มีความยาวคลื่นเท่าใด?`}
              given={[
                `ระดับพลังงานเริ่มต้น (n_i) = ${ni}`,
                `ระดับพลังงานสุดท้าย (n_f) = ${nf}`,
                `ค่าคงที่ริดเบิร์ก (R_H) = 1.097 × 10⁷ m⁻¹`
              ]}
              steps={[
                <div key="step1">
                  <p>ใช้สมการริดเบิร์ก (Rydberg Equation):</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">1/λ = R_H × |(1/n_f²) - (1/n_i²)|</p>
                </div>,
                <div key="step2">
                  <p>แทนค่าและคำนวณ:</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">1/λ = 1.097×10⁷ × |(1/{nf}²) - (1/{ni}²)|</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">1/λ = {invLambda.toExponential(4)} m⁻¹</p>
                </div>,
                <div key="step3">
                  <p>หาความยาวคลื่น (λ):</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">λ = 1 / {invLambda.toExponential(4)}</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">λ = {lambda_m.toExponential(4)} m</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">λ = {lambda_nm.toFixed(2)} nm</p>
                </div>
              ]}
              result={`อิเล็กตรอนจะ${action}ที่มีความยาวคลื่น ${lambda_nm.toFixed(2)} นาโนเมตร (nm)`}
            />
          );
        }
      } else if (activeCalc === 'mass_energy') {
        const m = parseFloat(inputs.m || '0');
        if (m > 0) {
          const e = m * C * C;
          setResult(
            <StepByStepResult 
              problem={`หากมวล ${m} กิโลกรัม เปลี่ยนเป็นพลังงานทั้งหมด จะได้พลังงานเท่าใด?`}
              given={[
                `มวล (m) = ${m} kg`,
                `ความเร็วแสง (c) = 3 × 10⁸ m/s`
              ]}
              steps={[
                <div key="step1">
                  <p>ใช้สมการความสมมูลมวล-พลังงานของไอน์สไตน์:</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">E = mc²</p>
                </div>,
                <div key="step2">
                  <p>แทนค่าและคำนวณ:</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">E = {m} × (3×10⁸)²</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">E = {e.toExponential(4)} J</p>
                </div>
              ]}
              result={`มวล ${m} kg สามารถเปลี่ยนเป็นพลังงานได้มหาศาลถึง ${e.toExponential(4)} จูล`}
            />
          );
        }
      } else if (activeCalc === 'power_output') {
        const e = parseFloat(inputs.e || '0');
        const t_sec = parseFloat(inputs.t_sec || '0');
        if (e > 0 && t_sec > 0) {
          const p = e / t_sec;
          setResult(
            <StepByStepResult 
              problem={`หากมีการปลดปล่อยพลังงาน ${e} จูล ภายในเวลา ${t_sec} วินาที ระบบนี้มีกำลังงาน (วัตต์) เท่าไหร่?`}
              given={[
                `พลังงานรวม (E) = ${e} J`,
                `เวลา (t) = ${t_sec} s`
              ]}
              steps={[
                <div key="step1">
                  <p>หากำลังวัตต์ (P) จากสมการ:</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">P = E / t</p>
                </div>,
                <div key="step2">
                  <p>แทนค่าและคำนวณ:</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">P = {e} / {t_sec}</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">P = {p.toFixed(2)} W</p>
                </div>
              ]}
              result={`ระบบนี้กำลังรับโหลดหรือปลดปล่อยพลังงานในอัตรา ${p.toFixed(2)} วัตต์ (W)`}
            />
          );
        }
      } else if (activeCalc === 'moles_atoms') {
        const mass_g = parseFloat(inputs.mass_g || '0');
        const molar_mass = parseFloat(inputs.molar_mass || '0');
        const element_name = inputs.element_name || 'ธาตุ';
        if (mass_g > 0 && molar_mass > 0) {
          const moles = mass_g / molar_mass;
          const atoms = moles * 6.022e23;
          
          setResult(
            <StepByStepResult 
              problem={`หากเรามี ${element_name} บริสุทธิ์น้ำหนัก ${mass_g} กรัม จะมีอะตอมอยู่กี่ตัว?`}
              given={[
                `มวลของสาร (m) = ${mass_g} g`,
                `มวลโมลาร์ (M) ≈ ${molar_mass} g/mol`,
                `เลขอาโวกาโดร (N_A) = 6.022 × 10²³`
              ]}
              steps={[
                <div key="step1">
                  <p>แปลงน้ำหนักกรัมให้เป็นโมล:</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">n = m / M</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">n = {mass_g} / {molar_mass} = {moles.toFixed(4)} mol</p>
                </div>,
                <div key="step2">
                  <p>แปลงจำนวนโมลให้เป็นจำนวนอะตอม:</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">N = n × N_A</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">N = {moles.toFixed(4)} × (6.022 × 10²³)</p>
                  <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1">N = {atoms.toExponential(4)} atoms</p>
                </div>
              ]}
              result={`สารนี้ ${mass_g} กรัม ประกอบด้วยอะตอมมหาศาลถึง ${atoms.toExponential(4)} อะตอม`}
            />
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
              const getSubshells = (atomicNumber: number) => {
                const order = [
                  { shell: 1, sub: 's', max: 2 },
                  { shell: 2, sub: 's', max: 2 },
                  { shell: 2, sub: 'p', max: 6 },
                  { shell: 3, sub: 's', max: 2 },
                  { shell: 3, sub: 'p', max: 6 },
                  { shell: 4, sub: 's', max: 2 },
                  { shell: 3, sub: 'd', max: 10 },
                  { shell: 4, sub: 'p', max: 6 },
                  { shell: 5, sub: 's', max: 2 },
                  { shell: 4, sub: 'd', max: 10 },
                  { shell: 5, sub: 'p', max: 6 },
                  { shell: 6, sub: 's', max: 2 },
                  { shell: 4, sub: 'f', max: 14 },
                  { shell: 5, sub: 'd', max: 10 },
                  { shell: 6, sub: 'p', max: 6 },
                  { shell: 7, sub: 's', max: 2 },
                  { shell: 5, sub: 'f', max: 14 },
                  { shell: 6, sub: 'd', max: 10 },
                  { shell: 7, sub: 'p', max: 6 }
                ];
                let remaining = atomicNumber;
                const config = [];
                for (const orb of order) {
                  if (remaining <= 0) break;
                  const fill = Math.min(remaining, orb.max);
                  config.push(`${orb.shell}${orb.sub}${fill}`);
                  remaining -= fill;
                }
                
                const maxShell = Math.max(...config.map(c => parseInt(c[0])));
                const valenceElectrons = config.filter(c => parseInt(c[0]) === maxShell).reduce((acc, c) => acc + parseInt(c.slice(2)), 0);
                
                return { configStr: config.join(' → '), maxShell, valenceElectrons };
              };
              
              const { configStr, maxShell, valenceElectrons } = getSubshells(z);
              const elName = elements.find(e => e.number === z)?.nameTh || `ธาตุ Z=${z}`;

              setResult(
                <StepByStepResult 
                  problem={`จงหาการจัดเรียงอิเล็กตรอนและวาเลนซ์อิเล็กตรอนของธาตุ ${elName}`}
                  given={[
                    `เลขอะตอม = ${z} (มีอิเล็กตรอน ${z} ตัว)`
                  ]}
                  steps={[
                    <div key="step1">
                      <p>จัดเรียงตามหลัก Aufbau (จากระดับพลังงานต่ำไปสูง):</p>
                      <p>ใส่ทีละชั้นจนครบ {z} ตัว จะได้:</p>
                      <p className="font-mono bg-zinc-400/20 dark:bg-zinc-800/50 p-2 rounded mt-1 text-blue-600 dark:text-blue-400">{configStr}</p>
                    </div>,
                    <div key="step2">
                      <p>หาวาเลนซ์อิเล็กตรอน (วงนอกสุด):</p>
                      <p>ดูที่ชั้นพลังงานหลักที่สูงที่สุด คือ n={maxShell}</p>
                      <p>จำนวนวาเลนซ์อิเล็กตรอน = {valenceElectrons} ตัว</p>
                    </div>
                  ]}
                  result={`ธาตุ ${elName} มีวาเลนซ์อิเล็กตรอน ${valenceElectrons} ตัว (อยู่ในระดับพลังงานชั้นที่ ${maxShell})`}
                />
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
      { id: 'photon_energy', label: t('photon_energy') },
      { id: 'rydberg_equation', label: 'Rydberg Equation (การกระโดดของอิเล็กตรอน)' }
    ]},
    { id: 'energy', label: t('calc_energy_power'), calcs: [
      { id: 'mass_energy', label: t('mass_energy') },
      { id: 'power_output', label: t('power_output') }
    ]},
    { id: 'chemistry', label: t('calc_chemistry') || '5. Chemical Reactions', calcs: [
      { id: 'equation_balancer', label: t('equation_balancer') || 'Equation Balancer' },
      { id: 'moles_atoms', label: 'Moles & Atoms (ปริมาณสารสัมพันธ์)' }
    ]}
  ];

  const MenuContent = () => (
    <div className="flex flex-col md:flex-row gap-4 md:gap-6 md:overflow-x-auto pb-4 custom-scrollbar">
      {categories.map(cat => (
        <div key={cat.id} className="space-y-1 min-w-[160px] flex-1">
          <h3 className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider break-words mb-2">{cat.label}</h3>
          <div className="flex flex-col space-y-0.5">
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
                className={`text-left px-2 py-1.5 rounded-md text-sm transition-colors break-words ${activeCalc === calc.id ? 'bg-zinc-400/30 dark:bg-zinc-700/50 text-zinc-900 dark:text-zinc-50 border border-zinc-400/40 dark:border-zinc-700/80' : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-400/10 dark:hover:bg-zinc-700/30'}`}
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
    <div className="flex flex-col w-full max-w-6xl mx-auto mt-8 relative pb-32 lg:pb-64">
      {/* Mobile Menu Toggle */}
      <div className="lg:hidden fixed bottom-6 right-6 z-[300]">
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
              className="lg:hidden fixed inset-0 bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-sm z-[310]"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="lg:hidden fixed top-0 right-0 bottom-0 w-4/5 max-w-sm bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-md border-l border-zinc-400/20 dark:border-zinc-700/50 p-6 z-[320] overflow-y-auto shadow-2xl custom-scrollbar"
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
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Calculator Form */}
        <div className="flex-1 bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-md p-6 rounded-xl border border-zinc-400/20 dark:border-zinc-700/50 shadow-xl lg:max-w-md">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
              {categories.flatMap(c => c.calcs).find(c => c.id === activeCalc)?.label}
            </h2>
            <button 
              onClick={() => setShowUsageGuide(true)}
              className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:text-zinc-50 transition-colors flex items-center gap-2 text-sm bg-zinc-400/10 dark:bg-zinc-700/30 px-3 py-1.5 rounded-md border border-zinc-400/20 dark:border-zinc-700/50"
            >
              <Info className="w-4 h-4" />
              <span className="hidden sm:inline">คู่มือการใช้งาน</span>
            </button>
          </div>

          <div className="space-y-4 relative w-full">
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

          {activeCalc === 'rydberg_equation' && (
            <>
              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">Initial Energy Level (n_i)</label>
                <input type="number" step="1" min="1" name="ni" value={inputs.ni || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">Final Energy Level (n_f)</label>
                <input type="number" step="1" min="1" name="nf" value={inputs.nf || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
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

          {activeCalc === 'moles_atoms' && (
            <>
              <div className="mb-4">
                <button
                  onClick={() => setShowElementSelector(!showElementSelector)}
                  className="w-full bg-zinc-400/10 dark:bg-zinc-700/30 backdrop-blur-md hover:bg-zinc-400/20 dark:hover:bg-zinc-700/40 backdrop-blur-md text-zinc-900 dark:text-zinc-50 py-2 px-4 rounded-md transition-colors border border-zinc-400/20 dark:border-zinc-700/50 flex items-center justify-between"
                >
                  <span>{inputs.element_name || t('select_element') || 'Select Element from Table'}</span>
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
                            <span className="text-zinc-600 dark:text-zinc-400 text-xs">M={el.mass}</span>
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">Molar Mass (g/mol)</label>
                <input type="number" step="0.001" name="molar_mass" value={inputs.molar_mass || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
              </div>
              <div>
                <label className="block text-sm text-zinc-700 dark:text-zinc-300 mb-1">Mass (g)</label>
                <input type="number" step="0.001" name="mass_g" value={inputs.mass_g || ''} onChange={handleInputChange} className="w-full bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-zinc-400/20 dark:border-zinc-700/50 rounded-md px-3 py-2 text-zinc-900 dark:text-zinc-50 focus:outline-none focus:border-zinc-400/50 dark:focus:border-zinc-500/50" />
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

          {/* Mobile Result Display (Hidden on lg screens) */}
          {result && activeCalc !== 'standard_calc' && (
            <div className="mt-6 p-4 bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md rounded-md border border-zinc-400/20 dark:border-zinc-700/50 lg:hidden">
              <h4 className="text-sm text-zinc-600 dark:text-zinc-400 mb-3 uppercase tracking-wider">{t('result')}</h4>
              <div className="font-mono text-sm text-green-400">
                {result}
              </div>
            </div>
          )}
        </div>
        </div>

        {/* Desktop/Tablet Result Display (Hidden on small screens) */}
        {result && activeCalc !== 'standard_calc' && (
          <div className="hidden lg:block flex-1 bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-md p-6 rounded-xl border border-zinc-400/20 dark:border-zinc-700/50 shadow-xl overflow-y-auto max-h-[calc(100vh-200px)] custom-scrollbar">
             <h4 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-4 uppercase tracking-wider border-b border-zinc-400/20 dark:border-zinc-700/50 pb-2">{t('result')}</h4>
             <div className="font-mono text-sm text-green-400">
               {result}
             </div>
          </div>
        )}
      </div>

      {/* Desktop Bottom Menu */}
      <AnimatePresence>
        {isDesktopMenuOpen && (
          <motion.div 
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="hidden lg:block fixed bottom-0 left-0 right-0 bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md/90 backdrop-blur-md border-t border-zinc-400/20 dark:border-zinc-700/50 p-4 z-[200]"
          >
            <div className="max-w-6xl mx-auto relative">
              <button 
                onClick={() => setIsDesktopMenuOpen(false)}
                className="absolute -top-12 right-0 bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-b-0 border-zinc-400/20 dark:border-zinc-700/50 px-4 py-2 rounded-t-lg text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:text-zinc-50 flex items-center gap-2 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]"
              >
                <ChevronDown className="w-4 h-4" />
                {t('hide_menu') || 'ซ่อนเมนู'}
              </button>
              <MenuContent />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Menu Toggle (when closed) */}
      <AnimatePresence>
        {!isDesktopMenuOpen && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            className="hidden lg:block fixed bottom-0 right-8 z-[200]"
          >
            <button 
              onClick={() => setIsDesktopMenuOpen(true)}
              className="bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md border border-b-0 border-zinc-400/20 dark:border-zinc-700/50 px-6 py-3 rounded-t-xl text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:text-zinc-50 flex items-center gap-2 shadow-[0_-4px_10px_-1px_rgba(0,0,0,0.1)]"
            >
              <ChevronUp className="w-5 h-5" />
              {t('calculators') || 'เครื่องคิดเลขทั้งหมด'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Usage Guide Modal */}
      <AnimatePresence>
        {showUsageGuide && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-zinc-300/80 dark:bg-zinc-950/80 backdrop-blur-sm"
          >
            <div className="bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-md p-6 md:p-8 rounded-xl max-w-3xl w-full relative border border-zinc-400/20 dark:border-zinc-700/50 shadow-2xl max-h-[85dvh] flex flex-col">
              <div className="flex justify-between items-center mb-6 shrink-0">
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 flex items-center gap-2">
                  <Info className="w-6 h-6 text-zinc-900 dark:text-zinc-50" />
                  {i18n.language === 'th' ? 'คู่มือการคำนวณและสูตร' : 'Formulas & Usage Guide'}
                </h2>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => i18n.changeLanguage(i18n.language === 'th' ? 'en' : 'th')}
                    className="px-3 py-1 rounded-md bg-zinc-200 dark:bg-zinc-800 text-sm font-medium hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors"
                  >
                    {i18n.language === 'th' ? 'EN' : 'TH'}
                  </button>
                  <button 
                    onClick={() => setShowUsageGuide(false)}
                    className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:text-zinc-50"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>
              
              <div className="overflow-y-auto custom-scrollbar pr-2 space-y-8 text-zinc-700 dark:text-zinc-300 text-sm md:text-base">
                
                {i18n.language === 'th' ? (
                  <>
                    {/* Section 0: How to use */}
                    <section>
                      <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-2 pb-1 border-b border-zinc-400/20 dark:border-zinc-700/50">
                        วิธีใช้งานเครื่องคิดเลข
                      </h3>
                      <ol className="list-decimal pl-5 space-y-2 mb-4">
                        <li><strong>เลือกหมวดหมู่การคำนวณ</strong> จากเมนูด้านซ้าย (หรือด้านล่างในมือถือ)</li>
                        <li><strong>เลือกสูตรที่ต้องการคำนวณ</strong> จากเมนูย่อย</li>
                        <li><strong>กรอกตัวเลข</strong> ลงในช่องว่างที่กำหนดให้ครบถ้วน (หากมีช่องค้นหาธาตุ สามารถพิมพ์ชื่อหรือสัญลักษณ์ธาตุเพื่อดึงค่ามวลหรือเลขอะตอมมาใส่ให้โดยอัตโนมัติ)</li>
                        <li>กดปุ่ม <strong>"คำนวณ" (Calculate)</strong></li>
                        <li>ระบบจะแสดงผลลัพธ์พร้อมวิธีทำอย่างละเอียด (Step-by-Step) ด้านล่าง</li>
                      </ol>
                    </section>

                    {/* Section 1 */}
                    <section>
                      <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-2 pb-1 border-b border-zinc-400/20 dark:border-zinc-700/50">
                        1. หมวดกลศาสตร์โครงสร้างอะตอม (เลขควอนตัม และ Subshell s,p,d,f)
                      </h3>
                      <p className="mb-2">การจัดเรียงอิเล็กตรอนไม่ได้ใช้สมการคำนวณหาค่าเป็นตัวเลขโดยตรง แต่ใช้ <strong>เลขควอนตัม (Quantum Numbers) 4 ตัว</strong> เพื่อระบุ "พิกัดและสถานะพลังงาน" ของอิเล็กตรอนแต่ละตัว</p>
                      <ul className="list-disc pl-5 space-y-2 mb-4">
                        <li><strong>n (Principal):</strong> ระบุระดับพลังงานหลัก (Shell) ค่าที่เป็นไปได้: n=1,2,3,… สูตรจำนวนอิเล็กตรอนสูงสุดในชั้น n: 2n² ตัว</li>
                        <li><strong>l (Azimuthal):</strong> ระบุรูปร่างของออร์บิทัล (s,p,d,f) ค่าที่เป็นไปได้: l=0 ถึง n−1 (l=0 คือ s, l=1 คือ p, l=2 คือ d, l=3 คือ f)</li>
                        <li><strong>m_l (Magnetic):</strong> ระบุทิศทางการจัดเรียงตัวของออร์บิทัลในสนามแม่เหล็ก ค่าที่เป็นไปได้: −l ถึง +l</li>
                        <li><strong>m_s (Spin):</strong> ทิศทางการหมุนสปินของอิเล็กตรอน ค่าที่เป็นไปได้: +1/2 (Spin-up) หรือ −1/2 (Spin-down)</li>
                      </ul>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-4 rounded-lg border border-zinc-400/20 dark:border-zinc-700/50">
                        <p className="font-bold text-zinc-900 dark:text-zinc-50 mb-1">💡 ตัวอย่างการใช้งานจริง:</p>
                        <p><strong>โจทย์:</strong> จงหาการจัดเรียงอิเล็กตรอนและวาเลนซ์อิเล็กตรอนของธาตุ ซิลิกอน (Si) ซึ่งเป็นสารกึ่งตัวนำที่เป็นหัวใจหลักของชิปประมวลผล (เลขอะตอม = 14)</p>
                        <p className="mt-2"><strong>วิธีทำ:</strong> จัดเรียงตามหลัก Aufbau ใส่ทีละชั้นจนครบ 14 ตัว จะได้:</p>
                        <p className="font-mono text-blue-600 dark:text-blue-400 my-1">1s² → 2s² → 2p⁶ → 3s² → 3p²</p>
                        <p><strong>ผลลัพธ์:</strong> ซิลิกอนมีวาเลนซ์อิเล็กตรอน 4 ตัว (ชั้น n=3 มี 2+2=4) จึงอยู่ในหมู่ 4 สามารถสร้างพันธะโคเวเลนต์ได้ 4 แขน ซึ่งเป็นคุณสมบัติสำคัญที่ทำให้มันเป็นสารกึ่งตัวนำชั้นยอด</p>
                      </div>
                    </section>

                    {/* Section 2 */}
                    <section>
                      <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-2 pb-1 border-b border-zinc-400/20 dark:border-zinc-700/50">
                        2. หมวดปริมาณสารสัมพันธ์ (โมล มวล และการรวมธาตุ)
                      </h3>
                      <p className="mb-2">เมื่อนำธาตุหลายตัวมารวมกัน การคำนวณทั้งหมดจะเชื่อมโยงกันด้วย <strong>"โมล (Mole)"</strong> ซึ่งเป็นศูนย์กลางของการแปลงหน่วย</p>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-3 rounded mb-4 font-mono text-center text-lg">
                        n = m / M = N / N_A = V / V_STP
                      </div>
                      <ul className="list-disc pl-5 space-y-1 mb-4">
                        <li><strong>n:</strong> จำนวนโมล (mol)</li>
                        <li><strong>m:</strong> มวลของสารที่ชั่งได้จริง (g)</li>
                        <li><strong>M:</strong> มวลโมลาร์ หรือน้ำหนักอะตอมจากตารางธาตุ (g/mol)</li>
                        <li><strong>N:</strong> จำนวนอนุภาค (อะตอม, โมเลกุล, หรือไอออน)</li>
                        <li><strong>N_A:</strong> เลขอาโวกาโดร (Avogadro's Number) = 6.022 × 10²³ mol⁻¹</li>
                      </ul>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-4 rounded-lg border border-zinc-400/20 dark:border-zinc-700/50">
                        <p className="font-bold text-zinc-900 dark:text-zinc-50 mb-1">💡 ตัวอย่างการใช้งานจริง:</p>
                        <p><strong>โจทย์:</strong> หากเรามีแผ่นทองแดง (Cu) บริสุทธิ์ที่ใช้ทำฮีตซิงก์ระบายความร้อน น้ำหนัก 127 กรัม แผ่นทองแดงนี้มีอะตอมอยู่กี่ตัว? (มวลอะตอม Cu ≈ 63.5 g/mol)</p>
                        <p className="mt-2"><strong>วิธีทำ:</strong></p>
                        <p>1. แปลงน้ำหนักเป็นโมล: n = 127 / 63.5 = 2 mol</p>
                        <p>2. แปลงโมลเป็นอะตอม: N = 2 × (6.022 × 10²³) = 1.2044 × 10²⁴ atoms</p>
                        <p className="mt-2"><strong>ผลลัพธ์:</strong> แผ่นทองแดง 127 กรัม ประกอบด้วยอะตอมทองแดงมหาศาลถึง 1.2044 × 10²⁴ อะตอม</p>
                      </div>
                    </section>

                    {/* Section 3 */}
                    <section>
                      <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-2 pb-1 border-b border-zinc-400/20 dark:border-zinc-700/50">
                        3. หมวดกลศาสตร์ควอนตัมเชิงแสง (การกระโดดของอิเล็กตรอน)
                      </h3>
                      <p className="mb-2">เมื่ออิเล็กตรอนดูดกลืนพลังงานและกระโดดข้ามวงโคจร หรือตกลงมาแล้วปล่อยแสง (โฟตอน)</p>
                      
                      <p className="font-semibold mt-3">สมการริดเบิร์ก (Rydberg Equation): หาความยาวคลื่นแสงที่ปล่อยออกมา</p>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-3 rounded mb-4 font-mono text-center text-lg">
                        1/λ = R_H (1/n_f² - 1/n_i²)
                      </div>
                      <ul className="list-disc pl-5 space-y-1 mb-4">
                        <li><strong>λ:</strong> ความยาวคลื่นของแสง (m)</li>
                        <li><strong>R_H:</strong> ค่าคงที่ริดเบิร์กสำหรับไฮโดรเจน = 1.097 × 10⁷ m⁻¹</li>
                        <li><strong>n_i, n_f:</strong> ชั้นพลังงานเริ่มต้นและชั้นพลังงานสุดท้าย</li>
                      </ul>

                      <p className="font-semibold mt-3">สมการพลังงานโฟตอน (Planck-Einstein Relation):</p>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-3 rounded mb-4 font-mono text-center text-lg">
                        E = hf = hc / λ
                      </div>
                      <ul className="list-disc pl-5 space-y-1 mb-4">
                        <li><strong>E:</strong> พลังงานของโฟตอน 1 ตัว (J หรือ eV โดย 1 eV = 1.602 × 10⁻¹⁹ J)</li>
                        <li><strong>h:</strong> ค่าคงที่ของพลังค์ (Planck's constant) = 6.626 × 10⁻³⁴ J·s</li>
                        <li><strong>c:</strong> ความเร็วแสงในสุญญากาศ = 3 × 10⁸ m/s</li>
                        <li><strong>λ:</strong> ความยาวคลื่นของแสง (m)</li>
                      </ul>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-4 rounded-lg border border-zinc-400/20 dark:border-zinc-700/50">
                        <p className="font-bold text-zinc-900 dark:text-zinc-50 mb-1">💡 ตัวอย่างการใช้งานจริง:</p>
                        <p><strong>โจทย์:</strong> หลอดไฟ LED สีแดงบนบอร์ดปล่อยแสงที่มีความยาวคลื่น 662.6 นาโนเมตร (nm) โฟตอนของแสงนี้ 1 ตัว มีพลังงานกี่จูล?</p>
                        <p className="mt-2"><strong>วิธีทำ:</strong></p>
                        <p>E = hc / λ = (6.626×10⁻³⁴ × 3×10⁸) / (662.6×10⁻⁹)</p>
                        <p>E = 19.878×10⁻²⁶ / 662.6×10⁻⁹ = 3 × 10⁻¹⁹ J</p>
                        <p className="mt-2"><strong>ผลลัพธ์:</strong> โฟตอนสีแดง 1 ตัว มีพลังงาน 3 × 10⁻¹⁹ จูล (พลังงานน้อยมากๆ ในระดับ 1 อนุภาค)</p>
                      </div>
                    </section>

                    {/* Section 4 */}
                    <section>
                      <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-2 pb-1 border-b border-zinc-400/20 dark:border-zinc-700/50">
                        4. หมวดฟิสิกส์นิวเคลียร์ (มวลพร่อง พลังงานยึดเหนี่ยว และครึ่งชีวิต)
                      </h3>
                      <p className="mb-2">หมวดนี้คือแก่นของการคำนวณพลังงานมหาศาลจากแกนกลางอะตอม</p>
                      <p className="font-semibold mt-3">1. สมการมวลพร่อง (Mass Defect) และ พลังงานยึดเหนี่ยว (Binding Energy):</p>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-3 rounded mb-4 font-mono text-center text-lg">
                        Δm = [Z·m_p + (A-Z)·m_n] - M_nucleus<br/>
                        E = Δm · c²
                      </div>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">* ทางลัดในหน่วยฟิสิกส์นิวเคลียร์: มักใช้ Δm ในหน่วย amu คูณด้วย 931.5 จะได้พลังงานในหน่วย MeV (Mega-electron Volts) ทันที</p>
                      
                      <p className="font-semibold mt-3">2. สมการการสลายตัวและเวลาครึ่งชีวิต (Radioactive Decay):</p>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-3 rounded mb-4 font-mono text-center text-lg">
                        N(t) = N_0 · e^(-λt)<br/>
                        λ = ln(2) / t_1/2
                      </div>

                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-4 rounded-lg border border-zinc-400/20 dark:border-zinc-700/50">
                        <p className="font-bold text-zinc-900 dark:text-zinc-50 mb-1">💡 ตัวอย่างการใช้งานจริง:</p>
                        <p><strong>โจทย์:</strong> คำนวณพลังงานความเสถียรของนิวเคลียสธาตุ ฮีเลียม-4 (⁴He) ซึ่งมี 2 โปรตอน 2 นิวตรอน (M_nucleus = 4.00150 amu)</p>
                        <p className="mt-2"><strong>วิธีทำ:</strong></p>
                        <p>1. หามวลพร่อง: Δm = [2(1.00728) + 2(1.00867)] - 4.00150 = 0.03040 amu</p>
                        <p>2. แปลงเป็นพลังงาน: E = 0.03040 × 931.5 ≈ 28.32 MeV</p>
                        <p className="mt-2"><strong>ผลลัพธ์:</strong> นิวเคลียสของฮีเลียมมีพลังงานยึดเหนี่ยวสูงถึง 28.32 MeV (เสถียรมาก)</p>
                      </div>
                    </section>

                    {/* Section 5 */}
                    <section>
                      <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-2 pb-1 border-b border-zinc-400/20 dark:border-zinc-700/50">
                        5. หมวดพลังงานความร้อนและกำลังไฟฟ้า (Thermodynamics & Power)
                      </h3>
                      <p className="mb-2">เมื่อต้องการแปลงพลังงานระดับอะตอมออกมาเป็นสเปกทางวิศวกรรม</p>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-3 rounded mb-4 font-mono text-center text-lg">
                        Q = mcΔT<br/>
                        P = E / t
                      </div>
                      <ul className="list-disc pl-5 space-y-1 mb-4">
                        <li><strong>Q:</strong> พลังงานความร้อน (J)</li>
                        <li><strong>c:</strong> ความจุความร้อนจำเพาะของสาร (J/g·°C)</li>
                        <li><strong>P:</strong> กำลัง (W หรือ J/s)</li>
                      </ul>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-4 rounded-lg border border-zinc-400/20 dark:border-zinc-700/50">
                        <p className="font-bold text-zinc-900 dark:text-zinc-50 mb-1">💡 ตัวอย่างการใช้งานจริง:</p>
                        <p><strong>โจทย์:</strong> หากเราต้องการคำนวณการระบายความร้อน โดยสมมติว่าฮีตซิงก์ทองแดงมวล 100 กรัม ดูดซับความร้อนจนอุณหภูมิเพิ่มขึ้น 50°C ภายในเวลา 10 วินาที ฮีตซิงก์นี้รับกำลังงาน (วัตต์) ไปเท่าไหร่? (c_Cu = 0.385 J/g·°C)</p>
                        <p className="mt-2"><strong>วิธีทำ:</strong></p>
                        <p>1. หาพลังงานความร้อน: Q = 100 × 0.385 × 50 = 1,925 J</p>
                        <p>2. หากำลังวัตต์: P = 1925 / 10 = 192.5 W</p>
                        <p className="mt-2"><strong>ผลลัพธ์:</strong> ฮีตซิงก์ตัวนี้กำลังรับโหลดความร้อนในอัตรา 192.5 วัตต์ (เทียบเท่ากับการดึงความร้อนออกจากชิปการ์ดจอระดับกลาง-สูงที่รันเต็มที่)</p>
                      </div>
                    </section>
                  </>
                ) : (
                  <>
                    {/* Section 0: How to use (EN) */}
                    <section>
                      <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-2 pb-1 border-b border-zinc-400/20 dark:border-zinc-700/50">
                        How to use the calculators
                      </h3>
                      <ol className="list-decimal pl-5 space-y-2 mb-4">
                        <li><strong>Select a calculation category</strong> from the left menu (or bottom menu on mobile).</li>
                        <li><strong>Select the specific formula</strong> you want to calculate from the sub-menu.</li>
                        <li><strong>Enter the required numbers</strong> in the input fields. (If there's an element search box, you can type the element's name or symbol to auto-fill its mass or atomic number).</li>
                        <li>Click the <strong>"Calculate"</strong> button.</li>
                        <li>The system will display the result along with a detailed step-by-step solution below.</li>
                      </ol>
                    </section>

                    {/* Section 1 (EN) */}
                    <section>
                      <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-2 pb-1 border-b border-zinc-400/20 dark:border-zinc-700/50">
                        1. Atomic Structure (Quantum Numbers & Subshells)
                      </h3>
                      <p className="mb-2">Electron configuration doesn't use a direct numerical formula, but uses <strong>4 Quantum Numbers</strong> to specify the "coordinates and energy state" of each electron.</p>
                      <ul className="list-disc pl-5 space-y-2 mb-4">
                        <li><strong>n (Principal):</strong> Indicates the main energy level (Shell). Possible values: n=1,2,3,... Max electrons in shell n: 2n²</li>
                        <li><strong>l (Azimuthal):</strong> Indicates the orbital shape (s,p,d,f). Possible values: l=0 to n−1 (l=0 is s, l=1 is p, l=2 is d, l=3 is f)</li>
                        <li><strong>m_l (Magnetic):</strong> Indicates the orientation of the orbital in space. Possible values: −l to +l</li>
                        <li><strong>m_s (Spin):</strong> Electron spin direction. Possible values: +1/2 (Spin-up) or −1/2 (Spin-down)</li>
                      </ul>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-4 rounded-lg border border-zinc-400/20 dark:border-zinc-700/50">
                        <p className="font-bold text-zinc-900 dark:text-zinc-50 mb-1">💡 Real-world Example:</p>
                        <p><strong>Problem:</strong> Find the electron configuration and valence electrons of Silicon (Si), a semiconductor that is the heart of processing chips (Atomic Number = 14).</p>
                        <p className="mt-2"><strong>Solution:</strong> Arrange according to the Aufbau principle, filling shells until 14 electrons are placed:</p>
                        <p className="font-mono text-blue-600 dark:text-blue-400 my-1">1s² → 2s² → 2p⁶ → 3s² → 3p²</p>
                        <p><strong>Result:</strong> Silicon has 4 valence electrons (shell n=3 has 2+2=4), so it's in Group 4. It can form 4 covalent bonds, a key property making it an excellent semiconductor.</p>
                      </div>
                    </section>

                    {/* Section 2 (EN) */}
                    <section>
                      <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-2 pb-1 border-b border-zinc-400/20 dark:border-zinc-700/50">
                        2. Stoichiometry (Moles, Mass, and Combinations)
                      </h3>
                      <p className="mb-2">When combining elements, all calculations are connected by the <strong>"Mole"</strong>, which is the center of unit conversion.</p>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-3 rounded mb-4 font-mono text-center text-lg">
                        n = m / M = N / N_A = V / V_STP
                      </div>
                      <ul className="list-disc pl-5 space-y-1 mb-4">
                        <li><strong>n:</strong> Number of moles (mol)</li>
                        <li><strong>m:</strong> Actual mass of the substance (g)</li>
                        <li><strong>M:</strong> Molar mass or atomic weight from the periodic table (g/mol)</li>
                        <li><strong>N:</strong> Number of particles (atoms, molecules, or ions)</li>
                        <li><strong>N_A:</strong> Avogadro's Number = 6.022 × 10²³ mol⁻¹</li>
                      </ul>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-4 rounded-lg border border-zinc-400/20 dark:border-zinc-700/50">
                        <p className="font-bold text-zinc-900 dark:text-zinc-50 mb-1">💡 Real-world Example:</p>
                        <p><strong>Problem:</strong> If we have a pure copper (Cu) plate used for a heatsink weighing 127 grams, how many atoms are in this plate? (Atomic mass of Cu ≈ 63.5 g/mol)</p>
                        <p className="mt-2"><strong>Solution:</strong></p>
                        <p>1. Convert mass to moles: n = 127 / 63.5 = 2 mol</p>
                        <p>2. Convert moles to atoms: N = 2 × (6.022 × 10²³) = 1.2044 × 10²⁴ atoms</p>
                        <p className="mt-2"><strong>Result:</strong> A 127g copper plate contains a massive 1.2044 × 10²⁴ copper atoms.</p>
                      </div>
                    </section>

                    {/* Section 3 (EN) */}
                    <section>
                      <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-2 pb-1 border-b border-zinc-400/20 dark:border-zinc-700/50">
                        3. Quantum Mechanics of Light (Electron Transitions)
                      </h3>
                      <p className="mb-2">When electrons absorb energy and jump across orbits, or fall down and emit light (photons).</p>
                      
                      <p className="font-semibold mt-3">Rydberg Equation: Find the wavelength of emitted light</p>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-3 rounded mb-4 font-mono text-center text-lg">
                        1/λ = R_H (1/n_f² - 1/n_i²)
                      </div>
                      <ul className="list-disc pl-5 space-y-1 mb-4">
                        <li><strong>λ:</strong> Wavelength of light (m)</li>
                        <li><strong>R_H:</strong> Rydberg constant for Hydrogen = 1.097 × 10⁷ m⁻¹</li>
                        <li><strong>n_i, n_f:</strong> Initial and final energy levels</li>
                      </ul>

                      <p className="font-semibold mt-3">Photon Energy Equation (Planck-Einstein Relation):</p>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-3 rounded mb-4 font-mono text-center text-lg">
                        E = hf = hc / λ
                      </div>
                      <ul className="list-disc pl-5 space-y-1 mb-4">
                        <li><strong>E:</strong> Energy of 1 photon (J or eV, where 1 eV = 1.602 × 10⁻¹⁹ J)</li>
                        <li><strong>h:</strong> Planck's constant = 6.626 × 10⁻³⁴ J·s</li>
                        <li><strong>c:</strong> Speed of light in vacuum = 3 × 10⁸ m/s</li>
                        <li><strong>λ:</strong> Wavelength of light (m)</li>
                      </ul>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-4 rounded-lg border border-zinc-400/20 dark:border-zinc-700/50">
                        <p className="font-bold text-zinc-900 dark:text-zinc-50 mb-1">💡 Real-world Example:</p>
                        <p><strong>Problem:</strong> A red LED on a board emits light with a wavelength of 662.6 nanometers (nm). How many Joules of energy does 1 photon of this light have?</p>
                        <p className="mt-2"><strong>Solution:</strong></p>
                        <p>E = hc / λ = (6.626×10⁻³⁴ × 3×10⁸) / (662.6×10⁻⁹)</p>
                        <p>E = 19.878×10⁻²⁶ / 662.6×10⁻⁹ = 3 × 10⁻¹⁹ J</p>
                        <p className="mt-2"><strong>Result:</strong> 1 red photon has an energy of 3 × 10⁻¹⁹ Joules (a very tiny amount of energy at the single-particle level).</p>
                      </div>
                    </section>

                    {/* Section 4 (EN) */}
                    <section>
                      <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-2 pb-1 border-b border-zinc-400/20 dark:border-zinc-700/50">
                        4. Nuclear Physics (Mass Defect, Binding Energy, Half-life)
                      </h3>
                      <p className="mb-2">This section is the core of calculating massive energy from the atomic nucleus.</p>
                      <p className="font-semibold mt-3">1. Mass Defect and Binding Energy:</p>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-3 rounded mb-4 font-mono text-center text-lg">
                        Δm = [Z·m_p + (A-Z)·m_n] - M_nucleus<br/>
                        E = Δm · c²
                      </div>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-4">* Shortcut in nuclear physics: Often use Δm in amu multiplied by 931.5 to get energy in MeV (Mega-electron Volts) directly.</p>
                      
                      <p className="font-semibold mt-3">2. Radioactive Decay and Half-life:</p>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-3 rounded mb-4 font-mono text-center text-lg">
                        N(t) = N_0 · e^(-λt)<br/>
                        λ = ln(2) / t_1/2
                      </div>

                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-4 rounded-lg border border-zinc-400/20 dark:border-zinc-700/50">
                        <p className="font-bold text-zinc-900 dark:text-zinc-50 mb-1">💡 Real-world Example:</p>
                        <p><strong>Problem:</strong> Calculate the stability energy of a Helium-4 (⁴He) nucleus, which has 2 protons and 2 neutrons (M_nucleus = 4.00150 amu).</p>
                        <p className="mt-2"><strong>Solution:</strong></p>
                        <p>1. Find mass defect: Δm = [2(1.00728) + 2(1.00867)] - 4.00150 = 0.03040 amu</p>
                        <p>2. Convert to energy: E = 0.03040 × 931.5 ≈ 28.32 MeV</p>
                        <p className="mt-2"><strong>Result:</strong> The helium nucleus has a very high binding energy of 28.32 MeV (very stable).</p>
                      </div>
                    </section>

                    {/* Section 5 (EN) */}
                    <section>
                      <h3 className="text-lg font-bold text-blue-600 dark:text-blue-400 mb-2 pb-1 border-b border-zinc-400/20 dark:border-zinc-700/50">
                        5. Thermodynamics & Power
                      </h3>
                      <p className="mb-2">When you need to convert atomic-level energy into engineering specifications.</p>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-3 rounded mb-4 font-mono text-center text-lg">
                        Q = mcΔT<br/>
                        P = E / t
                      </div>
                      <ul className="list-disc pl-5 space-y-1 mb-4">
                        <li><strong>Q:</strong> Heat energy (J)</li>
                        <li><strong>c:</strong> Specific heat capacity of the substance (J/g·°C)</li>
                        <li><strong>P:</strong> Power (W or J/s)</li>
                      </ul>
                      <div className="bg-zinc-400/10 dark:bg-zinc-800/50 p-4 rounded-lg border border-zinc-400/20 dark:border-zinc-700/50">
                        <p className="font-bold text-zinc-900 dark:text-zinc-50 mb-1">💡 Real-world Example:</p>
                        <p><strong>Problem:</strong> If we want to calculate cooling, assuming a 100g copper heatsink absorbs heat until its temperature rises by 50°C in 10 seconds. How much power (Watts) is this heatsink receiving? (c_Cu = 0.385 J/g·°C)</p>
                        <p className="mt-2"><strong>Solution:</strong></p>
                        <p>1. Find heat energy: Q = 100 × 0.385 × 50 = 1,925 J</p>
                        <p>2. Find power in Watts: P = 1925 / 10 = 192.5 W</p>
                        <p className="mt-2"><strong>Result:</strong> This heatsink is handling a heat load of 192.5 Watts (equivalent to pulling heat from a mid-to-high-end graphics card running at full capacity).</p>
                      </div>
                    </section>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
