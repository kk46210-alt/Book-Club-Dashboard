import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed safe-toast-bottom left-4 right-4 sm:right-auto z-50 flex items-center gap-2.5 rounded-full border border-[#5f4733] bg-[#2a2018]/95 px-4 py-2.5 text-xs font-medium text-[#f2e2cb] shadow-xl backdrop-blur-md"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#d9a273] shrink-0" aria-hidden="true" />
      <span>Offline mode — showing saved bookshelf data.</span>
    </div>
  );
};
