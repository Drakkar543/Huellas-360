import type { ReactNode } from 'react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function Modal({ isOpen, onClose, title, subtitle, children }: ModalProps) {
  if (!isOpen) return null;
  
  return (
    <div 
      className="fixed inset-0 bg-black/40 z-[1000] flex items-center justify-center opacity-100 transition-opacity"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-xl p-7 max-w-[480px] w-[90%] max-h-[90vh] overflow-y-auto transform scale-100 transition-transform">
        <div className="text-base font-semibold mb-1">{title}</div>
        {subtitle && <div className="text-[13px] text-muted mb-5">{subtitle}</div>}
        {children}
      </div>
    </div>
  );
}
