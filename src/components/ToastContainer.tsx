import React from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, Info, AlertTriangle, AlertCircle, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useApp();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isWarning = toast.type === 'warning';
        const isError = toast.type === 'error';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto p-3.5 rounded-lg shadow-lg border flex items-start gap-2.5 text-xs transition-all animate-fadeIn ${
              isSuccess
                ? 'bg-[#1C1917] text-white border-stone-800'
                : isWarning
                ? 'bg-amber-900 text-amber-50 border-amber-800'
                : isError
                ? 'bg-red-950 text-red-50 border-red-900'
                : 'bg-stone-900 text-stone-100 border-stone-700'
            }`}
          >
            {isSuccess && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />}
            {isWarning && <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />}
            {isError && <AlertCircle className="w-4 h-4 text-red-300 shrink-0 mt-0.5" />}
            {!isSuccess && !isWarning && !isError && <Info className="w-4 h-4 text-stone-300 shrink-0 mt-0.5" />}

            <div className="flex-1 leading-snug">{toast.message}</div>

            <button
              onClick={() => removeToast(toast.id)}
              className="text-stone-400 hover:text-white p-0.5"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
