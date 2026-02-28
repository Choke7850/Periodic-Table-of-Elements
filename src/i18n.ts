import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  th: {
    translation: {
      "welcome": "ยินดีต้อนรับสู่ตารางธาตุ",
      "how_to_use": "คู่มือการใช้งาน (How to Use)",
      "how_to_use_desc_1": "1. คลิกที่ธาตุ เพื่อดูรายละเอียดเชิงลึกและแอนิเมชันวงโคจรอิเล็กตรอน",
      "how_to_use_desc_2": "2. ดับเบิลคลิกที่พื้นที่ว่าง เพื่อเปิด 'ระบบคำนวณขั้นสูง' (เช่น การจัดเรียงอิเล็กตรอน, ดุลสมการ)",
      "how_to_use_desc_3": "3. คลิกที่ปุ่มหมวดหมู่ด้านบน เพื่อไฮไลท์กลุ่มธาตุที่ต้องการ (คลิกพื้นที่ว่างเพื่อยกเลิก)",
      "how_to_use_desc_4": "4. เข้าสู่ระบบ เพื่อบันทึกประวัติการคำนวณและข้อมูลส่วนตัวของคุณ",
      "close": "ปิดหน้าต่าง",
      "accept_cookies": "ยอมรับคุกกี้",
      "cookie_desc": "เว็บไซต์นี้ใช้คุกกี้เพื่อเก็บข้อมูลการใช้งานและการตั้งค่าของคุณ เพื่อประสบการณ์ที่ดีที่สุด",
      "accept_all": "ยอมรับทั้งหมด",
      "reject_all": "ปฏิเสธทั้งหมด",
      "calculation": "ระบบคำนวณขั้นสูง",
      "electron_config": "การจัดเรียงอิเล็กตรอน",
      "atomic_number": "เลขอะตอม",
      "calculate": "คำนวณ",
      "result": "ผลลัพธ์",
      "loading": "กำลังโหลด...",
      "login_title": "เข้าสู่ระบบ / สมัครสมาชิก",
      "login_desc": "เข้าสู่ระบบเพื่อบันทึกข้อมูลการคำนวณของคุณ หรือกดข้ามเพื่อใช้งานแบบไม่ระบุตัวตน",
      "username": "ชื่อผู้ใช้",
      "password": "รหัสผ่าน",
      "login_btn": "เข้าสู่ระบบ",
      "register_btn": "สมัครสมาชิก",
      "skip_btn": "ข้ามไปก่อน",
      "calc_btn": "ระบบคำนวณ",
      "login_status_active": "ใช้งานอยู่",
      "login_status_login": "เข้าสู่ระบบ",
      "calc_confirm_title": "เข้าสู่ระบบคำนวณ",
      "calc_confirm_desc": "ระบบกำลังจะพาคุณไปยังหน้าต่างการคำนวณขั้นสูง ยืนยันหรือไม่?",
      "calc_confirm_btn": "ยืนยัน",
      "cancel": "ยกเลิก",
      "calc_nuclear": "1. ฟิสิกส์นิวเคลียร์และความเสถียร",
      "calc_quantum": "2. โครงสร้างอะตอมและควอนตัม",
      "calc_physical_chem": "3. เคมีเชิงฟิสิกส์",
      "calc_energy_power": "4. พลังงานและกำลัง",
      "mass_defect": "มวลพร่องและพลังงานยึดเหนี่ยว",
      "half_life": "ครึ่งชีวิตและการสลายตัว",
      "energy_levels": "ระดับพลังงานอิเล็กตรอน",
      "bohr_radius": "รัศมีวงโคจรบอร์",
      "photon_energy": "พลังงานโฟตอน",
      "molar_mass": "มวลโมเลกุล",
      "mass_energy": "สมมูลมวล-พลังงาน",
      "power_output": "กำลังวัตต์",
      "protons": "จำนวนโปรตอน (Z)",
      "mass_number": "เลขมวล (A)",
      "actual_mass": "มวลนิวเคลียสจริง (u)",
      "initial_amount": "ปริมาณเริ่มต้น (N0)",
      "half_life_time": "เวลาครึ่งชีวิต (t1/2)",
      "time_elapsed": "เวลาที่ผ่านไป (t)",
      "quantum_n": "ระดับพลังงาน (n)",
      "wavelength_nm": "ความยาวคลื่น (nm)",
      "chemical_formula": "สูตรเคมี (เช่น H2O)",
      "mass_kg": "มวล (kg)",
      "time_sec": "เวลา (วินาที)",
      "energy_joules": "พลังงานรวม (Joules)"
    }
  },
  en: {
    translation: {
      "welcome": "Welcome to Periodic Table",
      "how_to_use": "How to Use",
      "how_to_use_desc_1": "1. Click on an element to view in-depth details and electron orbital animations.",
      "how_to_use_desc_2": "2. Double-click on empty space to open the 'Advanced Calculation System'.",
      "how_to_use_desc_3": "3. Click category buttons to highlight specific element groups (click empty space to clear).",
      "how_to_use_desc_4": "4. Log in to save your calculation history and personal data.",
      "close": "Close",
      "accept_cookies": "Accept Cookies",
      "cookie_desc": "This website uses cookies to store your usage data and preferences for the best experience.",
      "accept_all": "Accept All",
      "reject_all": "Reject All",
      "calculation": "Advanced Calculation System",
      "electron_config": "Electron Configuration",
      "atomic_number": "Atomic Number",
      "calculate": "Calculate",
      "result": "Result",
      "loading": "Loading...",
      "login_title": "Login / Register",
      "login_desc": "Log in to save your calculation data, or skip to use anonymously.",
      "username": "Username",
      "password": "Password",
      "login_btn": "Login",
      "register_btn": "Register",
      "skip_btn": "Skip for now",
      "calc_btn": "Calculation",
      "login_status_active": "Active",
      "login_status_login": "Login",
      "calc_confirm_title": "Open Calculation",
      "calc_confirm_desc": "You are about to open the advanced calculation system. Proceed?",
      "calc_confirm_btn": "Confirm",
      "cancel": "Cancel",
      "calc_nuclear": "1. Nuclear Physics & Stability",
      "calc_quantum": "2. Atomic Structure & Quantum Mechanics",
      "calc_physical_chem": "3. Physical Chemistry",
      "calc_energy_power": "4. Energy & Power",
      "mass_defect": "Mass Defect & Binding Energy",
      "half_life": "Half-Life & Radioactivity",
      "energy_levels": "Electron Energy Levels",
      "bohr_radius": "Bohr Radius",
      "photon_energy": "Photon Energy",
      "molar_mass": "Molar Mass",
      "mass_energy": "Mass-Energy Equivalence",
      "power_output": "Power Output",
      "protons": "Protons (Z)",
      "mass_number": "Mass Number (A)",
      "actual_mass": "Actual Nucleus Mass (u)",
      "initial_amount": "Initial Amount (N0)",
      "half_life_time": "Half-Life (t1/2)",
      "time_elapsed": "Time Elapsed (t)",
      "quantum_n": "Energy Level (n)",
      "wavelength_nm": "Wavelength (nm)",
      "chemical_formula": "Chemical Formula (e.g., H2O)",
      "mass_kg": "Mass (kg)",
      "time_sec": "Time (seconds)",
      "energy_joules": "Total Energy (Joules)"
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en', // Default to English
    lng: 'en', // Force English initially
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    }
  });

export default i18n;
