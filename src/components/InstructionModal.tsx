import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Info, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface InstructionModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  contentTh: React.ReactNode;
  contentEn: React.ReactNode;
}

export const InstructionModal = ({ isOpen, onClose, title, contentTh, contentEn }: InstructionModalProps) => {
  const { i18n } = useTranslation();
  const isThai = i18n.language === 'th';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        >
          <div className="bg-black/60 backdrop-blur-md p-6 md:p-8 rounded-xl max-w-2xl w-full relative border border-white/10 shadow-2xl max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Info className="w-6 h-6 text-white" />
                {isThai ? 'คู่มือการใช้งาน' : 'Usage Guide'} - {title}
              </h2>
              <button 
                onClick={onClose}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="overflow-y-auto custom-scrollbar pr-2 space-y-4 text-gray-200 text-sm md:text-base">
              {isThai ? contentTh : contentEn}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
