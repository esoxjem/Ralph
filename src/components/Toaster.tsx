import { useEffect, useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import clsx from 'clsx';

interface ToasterProps {
  message: string | null;
  onClose: () => void;
  duration?: number;
}

export function Toaster({ message, onClose, duration = 5000 }: ToasterProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setIsVisible(true);
      const timer = setTimeout(() => {
        setIsVisible(false);
        setTimeout(onClose, 300);
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [message, duration, onClose]);

  if (!message) return null;

  return (
    <div
      className={clsx(
        'fixed bottom-4 right-4 max-w-md bg-[var(--bg-elevated)] border border-[var(--error)]/30 rounded-xl shadow-2xl p-4 transition-all duration-300 z-50',
        isVisible
          ? 'opacity-100 translate-y-0'
          : 'opacity-0 translate-y-4 pointer-events-none'
      )}
    >
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-[var(--error)]/10 flex items-center justify-center flex-shrink-0">
          <AlertCircle className="w-4 h-4 text-[var(--error)]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-[var(--text-primary)]">Error</p>
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">{message}</p>
        </div>
        <button
          onClick={() => {
            setIsVisible(false);
            setTimeout(onClose, 300);
          }}
          className="p-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] rounded transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
