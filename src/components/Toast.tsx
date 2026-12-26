import { Check, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function Toast() {
  const { toastMessage, dismissToast } = useAuth();

  if (!toastMessage) return null;

  return (
    <div
      key={toastMessage}
      role="status"
      aria-live="polite"
      className="modal-enter fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-lg liquid-glass border border-dark-secondary-container/60 text-dark-on-surface shadow-xl"
    >
      <Check className="w-4 h-4 text-dark-secondary-container shrink-0" aria-hidden="true" />
      <span className="font-body text-body-md">{toastMessage}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="ml-1 text-dark-on-surface-variant hover:text-dark-on-surface transition-colors cursor-pointer"
      >
        <X className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
