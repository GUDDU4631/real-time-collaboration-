import { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

const Ctx = createContext();
const ICON = { success: CheckCircle2, error: AlertCircle, info: Info };
const TONE = { success: 'text-success', error: 'text-error', info: 'text-indigo' };

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);
  const toast = useCallback((message, type = 'success') => {
    const id = Math.random().toString(36).slice(2);
    setItems((l) => [...l, { id, message, type }]);
    setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), 3500);
  }, []);

  return (
    <Ctx.Provider value={toast}>
      {children}
      <div aria-live="polite" role="status" className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
        {items.map((t) => {
          const Icon = ICON[t.type];
          return (
            <div key={t.id} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-surface-container border border-outline shadow-lg text-body-sm">
              <Icon className={`w-4 h-4 ${TONE[t.type]}`} aria-hidden="true" />
              {t.message}
            </div>
          );
        })}
      </div>
    </Ctx.Provider>
  );
}
export const useToast = () => useContext(Ctx);
