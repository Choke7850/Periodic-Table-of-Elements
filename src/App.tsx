import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { elements, categories } from './data';
import { useTranslation } from 'react-i18next';
import { CalculationSystem } from './components/CalculationSystem.tsx';
import { SmoothCursor } from './components/ui/smooth-cursor';
import { InteractiveHoverButton } from './components/ui/interactive-hover-button';
import { CoolMode } from './components/ui/cool-mode';
import { MagicCard } from './components/ui/magic-card';
import { Particles } from './components/ui/particles';

import { AnimatedThemeToggler } from './components/ui/animated-theme-toggler';

interface ElementData {
  number: number;
  symbol: string;
  name: string;
  nameTh: string;
  mass: string;
  category: string;
  col: number;
  row: number;
  orbitals: number[];
}

const ElementBox = ({ el, isActive, lang }: { el: ElementData, isActive: boolean, lang: string }) => {
  const displayName = lang === 'th' ? el.nameTh : el.name;
  // Adjust font size based on length for Thai to prevent overflow
  const isThai = lang === 'th';
  const nameLength = displayName.length;
  let nameSizeClass = 'text-[10cqw]';
  
  if (isThai) {
    if (nameLength > 12) nameSizeClass = 'text-[7cqw]';
    else if (nameLength > 9) nameSizeClass = 'text-[8cqw]';
    else nameSizeClass = 'text-[9cqw]';
  }

  return (
  <div className="@container w-full h-full relative overflow-hidden">
    <div className={`absolute inset-0 border-[max(1px,0.12rem)] border-current bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md transition-all duration-300 ${isActive ? 'shadow-[0_0_2rem_currentColor]' : ''}`}>
      
      {/* Atomic Number */}
      <span className="absolute top-[4%] left-[6%] text-[18cqw] leading-none font-medium">{el.number}</span>
      
      {/* Symbol & Name */}
      <div className={`absolute inset-0 flex flex-col items-center justify-center p-[8%] transition-transform duration-500 z-10 ${isActive ? 'translate-y-[2%]' : ''}`}>
        <div className={`${isActive ? 'text-[32cqw]' : 'text-[42cqw]'} font-bold leading-none transition-all duration-500`}>{el.symbol}</div>
        <div className={`${nameSizeClass} mt-[2%] leading-[1.1] text-center break-words w-full font-medium`}>{displayName}</div>
      </div>

      {/* Mass */}
      <span className="absolute bottom-[4%] left-0 right-0 text-center text-[9cqw] leading-none opacity-80">
        {el.mass}
      </span>

      {/* Atom Model - Kept inside the box */}
      {isActive && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 1 }}
          className="absolute inset-0 pointer-events-none flex items-center justify-center"
        >
          {el.orbitals.map((count, i) => {
            // Adjusted size to stay within the 100% box (max size ~92%)
            const size = 35 + i * 8.5; 
            const duration = 25 - i * 3; 
            return (
              <div 
                key={i} 
                className="absolute border-[max(1px,0.3cqw)] border-current rounded-full opacity-15 animate-[spin_linear_infinite]"
                style={{ 
                  width: `${size}%`, 
                  height: `${size}%`,
                  animationDuration: `${duration}s`
                }}
              >
                {Array.from({ length: count }).map((_, j) => {
                  const angle = (360 / count) * j;
                  return (
                    <div 
                      key={j} 
                      className="absolute inset-0" 
                      style={{ transform: `rotate(${angle}deg)` }}
                    >
                      <div className="absolute top-[-1cqw] left-[calc(50%-1cqw)] w-[2cqw] h-[2cqw] bg-current rounded-full opacity-100 shadow-[0_0_0.5cqw_currentColor]" />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </motion.div>
      )}
    </div>
  </div>
)};

export default function App() {
  const { t, i18n } = useTranslation();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeElement, setActiveElement] = useState<number | null>(null);
  const [showHowToUse, setShowHowToUse] = useState(false);
  const [showCookieConsent, setShowCookieConsent] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showCalcConfirm, setShowCalcConfirm] = useState(false);
  const [showCalcPage, setShowCalcPage] = useState(false);
  const [calcResult, setCalcResult] = useState<any>(null);
  const [atomicNumberInput, setAtomicNumberInput] = useState('');
  const [particleColor, setParticleColor] = useState('#ffffff');

  useEffect(() => {
    const updateTheme = () => {
      setParticleColor(document.documentElement.classList.contains('dark') ? '#ffffff' : '#000000');
    };
    updateTheme();
    const observer = new MutationObserver(updateTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const activeElData = elements.find(e => e.number === activeElement);

  useEffect(() => {
    // Check if user has seen how to use recently
    const lastSeenHowToUse = localStorage.getItem('lastSeenHowToUse');
    const now = new Date().getTime();
    if (!lastSeenHowToUse || (now - parseInt(lastSeenHowToUse)) > 6 * 60 * 60 * 1000) {
      setShowHowToUse(true);
    } else {
      // If they have seen how to use, check cookie consent
      const cookieConsent = localStorage.getItem('cookieConsent');
      if (!cookieConsent) {
        setShowCookieConsent(true);
      } else {
        // If they have consented to cookies, check login
        const hasLoggedIn = localStorage.getItem('hasLoggedIn');
        if (!hasLoggedIn) {
          setShowLogin(true);
        } else if (hasLoggedIn === 'true') {
          setIsLoggedIn(true);
        }
      }
    }
  }, []);

  const handleCloseHowToUse = () => {
    setShowHowToUse(false);
    localStorage.setItem('lastSeenHowToUse', new Date().getTime().toString());
    
    // After closing how to use, show cookie consent if not already set
    const cookieConsent = localStorage.getItem('cookieConsent');
    if (!cookieConsent) {
      setShowCookieConsent(true);
    } else {
      const hasLoggedIn = localStorage.getItem('hasLoggedIn');
      if (!hasLoggedIn) {
        setShowLogin(true);
      } else if (hasLoggedIn === 'true') {
        setIsLoggedIn(true);
      }
    }
  };

  const handleAcceptCookies = () => {
    setShowCookieConsent(false);
    localStorage.setItem('cookieConsent', 'accepted');
    
    const hasLoggedIn = localStorage.getItem('hasLoggedIn');
    if (!hasLoggedIn) {
      setShowLogin(true);
    } else if (hasLoggedIn === 'true') {
      setIsLoggedIn(true);
    }
  };

  const handleRejectCookies = () => {
    setShowCookieConsent(false);
    localStorage.setItem('cookieConsent', 'rejected');
    
    const hasLoggedIn = localStorage.getItem('hasLoggedIn');
    if (!hasLoggedIn) {
      setShowLogin(true);
    } else if (hasLoggedIn === 'true') {
      setIsLoggedIn(true);
    }
  };

  const handleSkipLogin = () => {
    setShowLogin(false);
    localStorage.setItem('hasLoggedIn', 'skipped');
  };

  const handleLogin = () => {
    // Placeholder for actual login logic
    setShowLogin(false);
    localStorage.setItem('hasLoggedIn', 'true');
    setIsLoggedIn(true);
  };

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'th' ? 'en' : 'th');
  };

  const handleCalculate = async () => {
    try {
      const response = await fetch('/api/calc/electron-config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ atomicNumber: atomicNumberInput }),
      });
      const data = await response.json();
      setCalcResult(data.result);
    } catch (error) {
      console.error('Calculation error:', error);
    }
  };

  if (showCalcPage) {
    return (
      <>
        <SmoothCursor />
        <div className="min-h-screen bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md text-zinc-900 dark:text-zinc-50 p-4 md:p-8 font-sans transition-colors duration-300 relative overflow-hidden">
        <Particles
          className="absolute inset-0 z-0"
          quantity={100}
          ease={80}
          color={particleColor}
          refresh
        />
        <div className="max-w-4xl mx-auto pt-4 sm:pt-16 relative z-10">
          <div className="flex justify-between items-center mb-8 gap-4">
            <h2 className="text-2xl sm:text-3xl font-bold truncate">{t('calculation')}</h2>
            <div className="flex items-center gap-2 shrink-0">
              <AnimatedThemeToggler className="bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-md p-1.5 rounded-md text-sm hover:bg-zinc-400/20 dark:hover:bg-zinc-700/40 transition-colors border border-zinc-400/20 dark:border-zinc-700/50 flex items-center justify-center" />
              <InteractiveHoverButton 
                onClick={() => setShowCalcPage(false)}
                className="text-sm border-zinc-400/20 dark:border-zinc-700/50"
              >
                <span className="hidden sm:inline">Back to Table</span>
                <span className="sm:hidden">Back</span>
              </InteractiveHoverButton>
              
              <InteractiveHoverButton 
                onClick={toggleLanguage}
                className="text-sm border-zinc-400/20 dark:border-zinc-700/50 font-medium"
              >
                {i18n.language === 'th' ? 'EN' : 'TH'}
              </InteractiveHoverButton>
            </div>
          </div>
          
          <div className="space-y-6">
            <CalculationSystem />
          </div>
        </div>
      </div>
      </>
    );
  }

  return (
    <>
      <SmoothCursor />
      <div className="min-h-screen bg-zinc-200/60 dark:bg-zinc-900/60 backdrop-blur-md text-zinc-900 dark:text-zinc-50 p-2 sm:p-4 md:p-8 font-sans flex flex-col items-center justify-center relative overflow-hidden transition-colors duration-300" 
      onClick={(e) => {
        // Close category focus if clicking on empty space
        if (e.target === e.currentTarget) {
          setActiveCategory(null);
        }
      }}
      onDoubleClick={(e) => {
        // Open calc modal if double clicking on empty space
        if (e.target === e.currentTarget) {
          setShowCalcConfirm(true);
        }
      }}
    >
      
      {/* Top Right Controls */}
      <div className="fixed top-4 right-4 z-[250] flex items-center gap-2">
        <AnimatedThemeToggler className="bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-md p-1.5 rounded-md text-sm hover:bg-zinc-400/20 dark:hover:bg-zinc-700/40 transition-colors border border-zinc-400/20 dark:border-zinc-700/50 flex items-center justify-center" />
        {/* Calculation Button */}
        <InteractiveHoverButton 
          onClick={() => setShowCalcConfirm(true)}
          className="text-sm border-zinc-400/20 dark:border-zinc-700/50"
        >
          <span className="hidden sm:inline">{t('calc_btn')}</span>
          <span className="sm:hidden">Calc</span>
        </InteractiveHoverButton>

        {/* Language Switcher */}
        <InteractiveHoverButton 
          onClick={toggleLanguage}
          className="text-sm border-zinc-400/20 dark:border-zinc-700/50 font-medium"
        >
          {i18n.language === 'th' ? 'EN' : 'TH'}
        </InteractiveHoverButton>

        {/* Login Status */}
        <InteractiveHoverButton 
          onClick={() => !isLoggedIn && setShowLogin(true)}
          className={`text-sm border ${isLoggedIn ? 'bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400 cursor-default' : 'border-zinc-400/20 dark:border-zinc-700/50'}`}
        >
          {isLoggedIn ? (
            <span className="hidden sm:inline">{t('login_status_active')}</span>
          ) : (
            <span className="hidden sm:inline">{t('login_status_login')}</span>
          )}
        </InteractiveHoverButton>
      </div>

      {/* How To Use Modal */}
      <AnimatePresence>
        {showHowToUse && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-zinc-300/80 dark:bg-zinc-950/80 backdrop-blur-sm"
          >
            <div className="bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-md p-8 rounded-xl max-w-md w-full relative border border-zinc-400/20 dark:border-zinc-700/50 shadow-2xl">
              <button 
                onClick={handleCloseHowToUse}
                className="absolute top-4 right-4 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:text-zinc-50"
              >
                {t('close')}
              </button>
              <h2 className="text-2xl font-bold mb-4">{t('how_to_use')}</h2>
              <div className="text-zinc-700 dark:text-zinc-300 mb-6 space-y-3">
                <p>{t('how_to_use_desc_1')}</p>
                <p>{t('how_to_use_desc_2')}</p>
                <p>{t('how_to_use_desc_3')}</p>
                <p>{t('how_to_use_desc_4')}</p>
              </div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400 mt-4 pt-4 border-t border-zinc-400/20 dark:border-zinc-700/50">
                chokedatacenter.com
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cookie Consent */}
      <AnimatePresence>
        {showCookieConsent && (
          <motion.div 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-0 left-0 right-0 z-[200] p-4 bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-md border-t border-zinc-400/20 dark:border-zinc-700/50 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] shadow-[0_-10px_40px_rgba(0,0,0,0.5)]"
          >
            <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-zinc-700 dark:text-zinc-300">{t('cookie_desc')}</p>
              <div className="flex gap-2">
                <button onClick={handleRejectCookies} className="px-4 py-2 text-sm rounded-md border border-zinc-400/20 dark:border-zinc-700/50 hover:bg-zinc-400/20 dark:hover:bg-zinc-700/40 transition-colors">
                  {t('reject_all')}
                </button>
                <button onClick={handleAcceptCookies} className="px-4 py-2 text-sm rounded-md bg-zinc-400/30 dark:bg-zinc-700/50 hover:bg-zinc-400/40 dark:hover:bg-zinc-700/60 text-zinc-900 dark:text-zinc-50 transition-colors">
                  {t('accept_all')}
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Login Modal */}
      <AnimatePresence>
        {showLogin && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-zinc-300/80 dark:bg-zinc-950/80 backdrop-blur-sm"
          >
            <MagicCard className="max-w-sm w-full shadow-2xl rounded-xl p-0 overflow-hidden">
              <div className="border-b border-zinc-400/20 dark:border-zinc-700/50 p-6 pb-6">
                <h2 className="text-2xl font-semibold leading-none tracking-tight">{t('login_title')}</h2>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">{t('login_desc')}</p>
              </div>
              
              <div className="p-6 pt-6">
                <div className="grid gap-4">
                  <div className="grid gap-2">
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">{t('username')}</label>
                    <input type="text" placeholder="name@example.com" className="flex h-9 w-full rounded-md border border-zinc-400/20 dark:border-zinc-700/50 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 dark:focus-visible:ring-zinc-300 disabled:cursor-not-allowed disabled:opacity-50" />
                  </div>
                  <div className="grid gap-2">
                    <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">{t('password')}</label>
                    <input type="password" placeholder="••••••••" className="flex h-9 w-full rounded-md border border-zinc-400/20 dark:border-zinc-700/50 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 dark:focus-visible:ring-zinc-300 disabled:cursor-not-allowed disabled:opacity-50" />
                  </div>
                </div>
              </div>

              <div className="border-t border-zinc-400/20 dark:border-zinc-700/50 p-6 pt-6 flex flex-col gap-3">
                <CoolMode>
                  <button onClick={handleLogin} className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 disabled:pointer-events-none disabled:opacity-50 bg-zinc-900 text-zinc-50 hover:bg-zinc-900/90 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-50/90 shadow h-9 px-4 py-2 w-full">
                    {t('login_btn')}
                  </button>
                </CoolMode>
                <CoolMode>
                  <button onClick={handleLogin} className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 disabled:pointer-events-none disabled:opacity-50 border border-zinc-400/20 dark:border-zinc-700/50 bg-transparent hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 shadow-sm h-9 px-4 py-2 w-full">
                    {t('register_btn')}
                  </button>
                </CoolMode>
                <button onClick={handleSkipLogin} className="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 disabled:pointer-events-none disabled:opacity-50 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-50 h-9 px-4 py-2 w-full mt-1">
                  {t('skip_btn')}
                </button>
              </div>
            </MagicCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Calculation Confirm Modal */}
      <AnimatePresence>
        {showCalcConfirm && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-zinc-300/80 dark:bg-zinc-950/80 backdrop-blur-sm"
          >
            <div className="bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-md p-8 rounded-xl max-w-sm w-full relative border border-zinc-400/20 dark:border-zinc-700/50 shadow-2xl text-center">
              <div className="w-16 h-16 bg-zinc-400/30 dark:bg-zinc-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-zinc-900 dark:text-zinc-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
              </div>
              <h2 className="text-xl font-bold mb-2">{t('calc_confirm_title')}</h2>
              <p className="text-zinc-700 dark:text-zinc-300 mb-6 text-sm">{t('calc_confirm_desc')}</p>
              
              <div className="flex gap-3 justify-center">
                <button 
                  onClick={() => setShowCalcConfirm(false)} 
                  className="px-4 py-2 rounded-md border border-zinc-400/20 dark:border-zinc-700/50 hover:bg-zinc-400/20 dark:hover:bg-zinc-700/40 transition-colors text-sm"
                >
                  {t('cancel')}
                </button>
                <CoolMode>
                  <button 
                    onClick={() => {
                      setShowCalcConfirm(false);
                      setShowCalcPage(true);
                    }} 
                    className="px-6 py-2 rounded-md bg-zinc-400/30 dark:bg-zinc-700/50 hover:bg-zinc-400/40 dark:hover:bg-zinc-700/60 text-zinc-900 dark:text-zinc-50 transition-colors text-sm font-medium"
                  >
                    {t('calc_confirm_btn')}
                  </button>
                </CoolMode>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="w-full max-w-[1600px] mx-auto relative pt-24 lg:pt-0 pointer-events-none">
        
        {/* Header / Legend */}
        <div className="flex flex-wrap gap-x-3 gap-y-1.5 mb-6 justify-center lg:justify-start lg:absolute lg:top-0 lg:left-[12%] lg:w-[70%] z-10 pointer-events-auto">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
              className={`text-[10px] sm:text-xs md:text-sm font-medium transition-all duration-200 ${activeCategory && activeCategory !== cat.id ? 'opacity-20 scale-95' : 'opacity-100 hover:opacity-80 hover:scale-105'}`}
              style={{ color: `var(--color-${cat.id})` }}
            >
              {i18n.language === 'th' ? cat.labelTh : cat.label}
            </button>
          ))}
        </div>

        {/* Periodic Table Grid */}
        <div className="grid grid-cols-18 gap-[0.4vw] relative lg:mt-16 w-full pointer-events-auto">
          {elements.map(el => {
            const isFaded = activeCategory && activeCategory !== el.category;
            const isActive = activeElement === el.number;
            
            return (
              <div key={el.number} style={{ gridColumn: el.col, gridRow: el.row }} className="relative aspect-square">
                <motion.div
                  layoutId={`element-${el.number}`}
                  onClick={() => {
                    if (!isFaded) {
                      setActiveElement(el.number);
                    }
                  }}
                  className={`absolute inset-0 transition-all duration-300
                    ${isFaded && !isActive ? 'opacity-5 grayscale blur-[3px] pointer-events-none' : 'opacity-100 cursor-pointer'}
                    ${isActive ? 'opacity-0 pointer-events-none' : (!isFaded ? 'hover:scale-125 hover:z-20' : '')}
                  `}
                  style={{ color: `var(--color-${el.category})` }}
                >
                  <ElementBox el={el} isActive={false} lang={i18n.language} />
                </motion.div>
              </div>
            );
          })}
          
          {/* Placeholders for Lanthanoids and Actinoids */}
          <div className="col-start-3 row-start-6 relative aspect-square">
            <div className="@container absolute inset-0">
              <div className="absolute inset-0 border-[max(1px,0.12rem)] border-current opacity-30 flex items-center justify-center" style={{ color: 'var(--color-lanthanoid)' }}>
                <span className="text-[22cqw] font-bold">57-71</span>
              </div>
            </div>
          </div>
          <div className="col-start-3 row-start-7 relative aspect-square">
            <div className="@container absolute inset-0">
              <div className="absolute inset-0 border-[max(1px,0.12rem)] border-current opacity-30 flex items-center justify-center" style={{ color: 'var(--color-actinoid)' }}>
                <span className="text-[22cqw] font-bold">89-103</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Centered Active Element Overlay */}
      <AnimatePresence>
        {activeElData && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
              animate={{ opacity: 1, backdropFilter: 'blur(12px)' }}
              exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
              className="absolute inset-0 bg-zinc-200/60 dark:bg-zinc-950/60 backdrop-blur-md/70"
              onClick={() => setActiveElement(null)}
            />
            
            <div className="relative flex flex-col items-center gap-4 pointer-events-none">
              {/* Orbitals (Valence) - Now part of the centered layout but outside the box */}
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="flex justify-center gap-3 text-lg sm:text-xl font-mono font-bold"
                style={{ color: `var(--color-${activeElData.category})` }}
              >
                {activeElData.orbitals.map((o, i) => <span key={i}>{o}</span>)}
              </motion.div>

              <motion.div
                layoutId={`element-${activeElData.number}`}
                className="relative w-[70vw] max-w-[280px] sm:max-w-[320px] aspect-square pointer-events-auto cursor-pointer z-[101]"
                style={{ color: `var(--color-${activeElData.category})` }}
                onClick={() => setActiveElement(null)}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              >
                <ElementBox el={activeElData} isActive={true} lang={i18n.language} />
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
    </>
  );
}
