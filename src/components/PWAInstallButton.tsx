import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#3a5948] bg-[#1d3228] px-4 py-2 text-xs sm:text-sm font-medium text-[#efe5d5] transition-colors hover:bg-[#254033] cursor-pointer whitespace-nowrap shrink-0"
      >
        <Download className="h-4 w-4 text-[#d8c4a3]" aria-hidden="true" />
        Install App
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#3a5948] bg-[#1d3228] px-4 py-2 text-xs sm:text-sm font-medium text-[#efe5d5] transition-colors hover:bg-[#254033] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Share className="h-4 w-4 text-[#d8c4a3]" aria-hidden="true" />
          Add to Home
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-backdrop-in"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="ios-install-title"
              className="w-full max-w-sm rounded-2xl border border-[#344f41] bg-[#182921] p-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <h3
                  id="ios-install-title"
                  className="font-serif text-xl font-bold text-[#f4ece0]"
                >
                  Add to Home Screen
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#a6baa9] hover:bg-[#233b2f] hover:text-[#f4ece0] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <ol className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#c9d7cd]">
                <li>
                  1. Tap the <strong className="text-[#f4ece0]">Share</strong> button in your Safari toolbar.
                </li>
                <li>
                  2. Scroll down and tap <strong className="text-[#f4ece0]">Add to Home Screen</strong>.
                </li>
                <li>
                  3. Tap <strong className="text-[#f4ece0]">Add</strong> to launch Book Submissions full-screen.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-full bg-[#d9cbb3] py-2.5 text-sm font-semibold text-[#182921] transition-colors hover:bg-[#e7dac5] cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
