import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Cpu,
  HardDrive,
  Headphones,
  Info,
  Keyboard,
  LampDesk,
  Monitor,
  Mouse,
  Printer,
  Scale,
  AlertTriangle,
  Wind,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { Product, ToastMessage } from '../../types';

export const BrandLogo: React.FC<{ compact?: boolean; subtitle?: string }> = ({
  compact = false,
  subtitle = 'Bozor Razvedkasi',
}) => (
  <div className="flex items-center gap-2.5 select-none">
    <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-[#151E2B] border border-white/10 shadow-inner overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#8B5CF6]/25 via-transparent to-[#20D6C7]/20" />
      <svg viewBox="0 0 28 28" className="relative h-5 w-5" fill="none">
        <defs>
          <linearGradient id="pwLogoGrad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="100%" stopColor="#20D6C7" />
          </linearGradient>
        </defs>
        <path
          d="M4.5 20.5L10.5 13.5L15.5 16.5L23.5 7.5"
          stroke="url(#pwLogoGrad)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="23.5" cy="7.5" r="2.2" fill="#20D6C7" />
        <path d="M4.5 23.5H23.5" stroke="rgba(255,255,255,0.18)" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </div>
    {!compact && (
      <div className="flex flex-col leading-none">
        <span className="font-display text-[15px] font-bold tracking-[0.06em] text-[#F5F7FA]">
          PRICE<span className="pw-accent-text">WISE</span>
        </span>
        <span className="text-[10px] font-medium tracking-[0.12em] text-[#929BAD] uppercase mt-0.5">
          {subtitle}
        </span>
      </div>
    )}
  </div>
);

export const ProductVisual: React.FC<{
  type: Product['visualType'];
  size?: 'sm' | 'md' | 'lg';
}> = ({ type, size = 'md' }) => {
  const dims = size === 'sm' ? 'h-9 w-9 rounded-lg' : size === 'lg' ? 'h-14 w-14 rounded-xl' : 'h-11 w-11 rounded-lg';
  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 24 : 19;

  const palette: Record<Product['visualType'], { icon: React.ReactNode; accent: string }> = {
    headphones: { icon: <Headphones size={iconSize} />, accent: 'from-[#8B5CF6]/20 to-[#20D6C7]/10 text-[#B99BFF]' },
    keyboard: { icon: <Keyboard size={iconSize} />, accent: 'from-[#20D6C7]/20 to-[#8B5CF6]/10 text-[#20D6C7]' },
    power: { icon: <Zap size={iconSize} />, accent: 'from-[#27D69B]/20 to-[#20D6C7]/10 text-[#27D69B]' },
    purifier: { icon: <Wind size={iconSize} />, accent: 'from-[#20D6C7]/20 to-sky-500/10 text-[#20D6C7]' },
    monitor: { icon: <Monitor size={iconSize} />, accent: 'from-[#8B5CF6]/20 to-indigo-500/10 text-[#A78BFA]' },
    ssd: { icon: <HardDrive size={iconSize} />, accent: 'from-violet-500/20 to-[#20D6C7]/15 text-[#C4B5FD]' },
    mouse: { icon: <Mouse size={iconSize} />, accent: 'from-teal-500/20 to-[#8B5CF6]/10 text-[#20D6C7]' },
    lamp: { icon: <LampDesk size={iconSize} />, accent: 'from-amber-400/15 to-[#8B5CF6]/15 text-amber-300' },
    scale: { icon: <Scale size={iconSize} />, accent: 'from-[#27D69B]/20 to-[#8B5CF6]/10 text-[#27D69B]' },
    printer: { icon: <Printer size={iconSize} />, accent: 'from-slate-400/20 to-[#8B5CF6]/15 text-slate-200' },
  };

  const config = palette[type] ?? {
    icon: <Cpu size={iconSize} />,
    accent: 'from-[#8B5CF6]/20 to-[#20D6C7]/10 text-[#8B5CF6]',
  };

  return (
    <div
      className={`${dims} shrink-0 flex items-center justify-center bg-gradient-to-br ${config.accent} border border-white/10 shadow-inner`}
    >
      {config.icon}
    </div>
  );
};

export const AnimatedCounter: React.FC<{
  value: number;
  formatter?: (n: number) => string;
  duration?: number;
}> = ({ value, formatter, duration = 650 }) => {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    let frame = 0;
    const startVal = display;
    const diff = value - startVal;
    if (Math.abs(diff) < 0.01) {
      setDisplay(value);
      return;
    }
    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(startVal + diff * eased);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setDisplay(value);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, duration]);

  return <span className="tabular-nums">{formatter ? formatter(display) : Math.round(display).toLocaleString()}</span>;
};

export const Sparkline: React.FC<{
  data: number[];
  color?: string;
  width?: number;
  height?: number;
}> = ({ data, color = '#20D6C7', width = 76, height = 26 }) => {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pad = 2;

  const points = data
    .map((v, i) => {
      const x = pad + (i / (data.length - 1)) * (width - pad * 2);
      const y = height - pad - ((v - min) / range) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const areaPoints = `${pad},${height} ${points} ${width - pad},${height}`;
  const gradId = `sp-${color.replace('#', '')}-${data.length}`;

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#${gradId})`} />
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
};

export const Badge: React.FC<{
  children: React.ReactNode;
  variant?: 'default' | 'positive' | 'negative' | 'accent' | 'cyan' | 'warning';
  className?: string;
}> = ({ children, variant = 'default', className = '' }) => {
  const styles: Record<string, string> = {
    default: 'bg-white/[0.06] text-[#929BAD] border-white/10',
    positive: 'bg-[#27D69B]/12 text-[#27D69B] border-[#27D69B]/25',
    negative: 'bg-[#FF647C]/12 text-[#FF647C] border-[#FF647C]/25',
    accent: 'bg-[#8B5CF6]/15 text-[#C4B5FD] border-[#8B5CF6]/30',
    cyan: 'bg-[#20D6C7]/12 text-[#20D6C7] border-[#20D6C7]/30',
    warning: 'bg-amber-400/12 text-amber-300 border-amber-400/25',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-wide ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: string;
  children: React.ReactNode;
}> = ({ open, onClose, title, subtitle, maxWidth = 'max-w-lg', children }) => {
  useEffect(() => {
    if (!open) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            className={`relative z-10 w-full ${maxWidth} rounded-xl bg-[#101622] border border-white/10 shadow-2xl overflow-hidden`}
          >
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-6 py-4">
              <div>
                <h3 className="font-display text-base font-semibold text-[#F5F7FA]">{title}</h3>
                {subtitle && <p className="mt-0.5 text-xs text-[#929BAD]">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-md p-1.5 text-[#929BAD] hover:bg-white/[0.06] hover:text-white transition-colors"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>
            <div className="max-h-[78vh] overflow-y-auto px-6 py-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const ToastContainer: React.FC<{
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => (
  <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 w-full max-w-sm pointer-events-none px-4 sm:px-0">
    <AnimatePresence>
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 size={16} className="text-[#27D69B] shrink-0" />,
          info: <Info size={16} className="text-[#20D6C7] shrink-0" />,
          warning: <AlertTriangle size={16} className="text-amber-400 shrink-0" />,
          error: <XCircle size={16} className="text-[#FF647C] shrink-0" />,
        };
        return (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            className="pointer-events-auto flex items-start gap-3 rounded-lg bg-[#151E2B] border border-white/12 px-4 py-3 shadow-2xl"
          >
            <div className="mt-0.5">{iconMap[toast.variant]}</div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#F5F7FA]">{toast.title}</p>
              {toast.description && <p className="mt-0.5 text-[11px] text-[#929BAD]">{toast.description}</p>}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="text-[#929BAD] hover:text-white transition-colors"
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </motion.div>
        );
      })}
    </AnimatePresence>
  </div>
);

export const EmptyState: React.FC<{
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#101622]/60 px-6 py-12 text-center">
    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-[#151E2B] border border-white/10 text-[#929BAD]">
      {icon}
    </div>
    <h4 className="font-display text-sm font-semibold text-[#F5F7FA]">{title}</h4>
    <p className="mt-1 max-w-sm text-xs text-[#929BAD]">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);
