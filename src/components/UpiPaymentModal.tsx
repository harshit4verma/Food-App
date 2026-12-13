import { useEffect, useState } from 'react';
import {
  DayOption,
  MERCHANT_UPI,
  UpiPaymentDetails,
} from '../data/campusBiteData';

interface UpiPaymentModalProps {
  isOpen: boolean;
  amount: number;
  day: DayOption;
  slotRange: string;
  onClose: () => void;
  onSuccess: (details: UpiPaymentDetails) => void;
}

type UpiMode = 'qr' | 'vpa';

interface UpiAppOption {
  id: string;
  name: string;
  shortLabel: string;
  accentBg: string;
  accentText: string;
}

const UPI_APPS: UpiAppOption[] = [
  {
    id: 'gpay',
    name: 'Google Pay',
    shortLabel: 'GPay',
    accentBg: 'bg-light-secondary-container',
    accentText: 'text-light-on-secondary-container',
  },
  {
    id: 'phonepe',
    name: 'PhonePe',
    shortLabel: 'Pe',
    accentBg: 'bg-light-surface-container-highest',
    accentText: 'text-light-on-surface',
  },
  {
    id: 'paytm',
    name: 'Paytm UPI',
    shortLabel: 'Pay',
    accentBg: 'bg-light-secondary-container',
    accentText: 'text-light-on-secondary-container',
  },
  {
    id: 'bhim',
    name: 'BHIM UPI',
    shortLabel: 'BHIM',
    accentBg: 'bg-warning-container',
    accentText: 'text-on-warning-container',
  },
];

const QUICK_HANDLES = ['@okaxis', '@okhdfcbank', '@ybl', '@upi'];
const VPA_REGEX = /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z]{2,32}$/;

function generateUtrNumber(): string {
  const nowPart = String(Date.now()).slice(-7);
  const randPart = String(Math.floor(10000 + Math.random() * 90000));
  return `6347${nowPart.slice(0, 3)}${randPart}`;
}

export function UpiPaymentModal({
  isOpen,
  amount,
  day,
  slotRange,
  onClose,
  onSuccess,
}: UpiPaymentModalProps) {
  const [mode, setMode] = useState<UpiMode>('qr');
  const [selectedAppId, setSelectedAppId] = useState<string>('gpay');
  const [vpaInput, setVpaInput] = useState<string>('');
  const [vpaError, setVpaError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setIsProcessing(false);
      setVpaError(null);
      setCopied(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isProcessing) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isProcessing, onClose]);

  if (!isOpen) return null;

  const selectedApp =
    UPI_APPS.find((app) => app.id === selectedAppId) || UPI_APPS[0];

  const handleCopyVpa = async () => {
    try {
      await navigator.clipboard.writeText(MERCHANT_UPI.vpa);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleAppendHandle = (handle: string) => {
    const trimmed = vpaInput.trim();
    const prefix = trimmed.includes('@') ? trimmed.split('@')[0] : trimmed;
    const base = prefix || 'aarav.sharma';
    setVpaInput(`${base}${handle}`);
    setVpaError(null);
  };

  const triggerPaymentCompletion = (methodLabel: string, upiId?: string) => {
    setIsProcessing(true);
    window.setTimeout(() => {
      const utrNumber = generateUtrNumber();
      setIsProcessing(false);
      onSuccess({
        methodLabel,
        upiId,
        utrNumber,
      });
    }, 850);
  };

  const handleSubmitQrOrApp = () => {
    if (isProcessing) return;
    triggerPaymentCompletion(`UPI · ${selectedApp.name}`, MERCHANT_UPI.vpa);
  };

  const handleSubmitVpa = (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;

    const cleaned = vpaInput.trim();
    if (!cleaned) {
      setVpaError('Enter your UPI ID (for example, aarav@okhdfcbank).');
      return;
    }
    if (!VPA_REGEX.test(cleaned)) {
      setVpaError('Enter a valid UPI ID in the format name@bankhandle.');
      return;
    }
    setVpaError(null);
    triggerPaymentCompletion('UPI Collect', cleaned);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-on-surface/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upi-modal-title"
      onClick={() => {
        if (!isProcessing) onClose();
      }}
    >
      <div
        className="w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant shadow-lg overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <header className="px-5 py-4 bg-light-surface-container-low border-b border-light-outline-variant flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                qr_code_2
              </span>
            </div>
            <div>
              <h2
                id="upi-modal-title"
                className="font-headline text-headline-sm text-light-on-surface leading-tight"
              >
                UPI Instant Payment
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                {day} · {slotRange}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isProcessing}
            onClick={onClose}
            aria-label="Close UPI payment dialog"
            className="w-9 h-9 rounded-md inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface disabled:opacity-40 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {/* Order Amount Strip */}
        <div className="px-5 py-3 bg-light-surface border-b border-light-outline-variant flex items-center justify-between">
          <span className="font-body text-body-md text-light-on-surface-variant">
            Payable to {MERCHANT_UPI.merchantName}
          </span>
          <span className="font-headline text-headline-sm text-light-on-surface tabular-nums">
            ₹{amount}
          </span>
        </div>

        {/* Mode Switcher */}
        <div className="px-5 pt-4">
          <div
            role="tablist"
            aria-label="UPI payment method options"
            className="grid grid-cols-2 gap-1.5 p-1 rounded-md bg-light-surface-container-low border border-light-outline-variant"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'qr'}
              disabled={isProcessing}
              onClick={() => setMode('qr')}
              className={`py-2 px-3 rounded-sm font-body text-label-md whitespace-nowrap transition-colors cursor-pointer ${
                mode === 'qr'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Scan QR / UPI App
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'vpa'}
              disabled={isProcessing}
              onClick={() => setMode('vpa')}
              className={`py-2 px-3 rounded-sm font-body text-label-md whitespace-nowrap transition-colors cursor-pointer ${
                mode === 'vpa'
                  ? 'bg-light-surface-container-lowest text-light-on-surface shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              Enter UPI ID
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 flex flex-col gap-4">
          {mode === 'qr' ? (
            <>
              {/* QR Card */}
              <div className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-4 flex items-center gap-4">
                <div className="p-2 rounded-md bg-light-surface-container-lowest border border-light-outline-variant shrink-0">
                  <svg
                    width="92"
                    height="92"
                    viewBox="0 0 92 92"
                    fill="none"
                    role="img"
                    aria-label={`UPI QR code for ${MERCHANT_UPI.vpa} amount ₹${amount}`}
                    className="text-light-on-surface"
                  >
                    {/* Finder patterns */}
                    <rect x="4" y="4" width="24" height="24" rx="2" stroke="currentColor" strokeWidth="4" />
                    <rect x="11" y="11" width="10" height="10" fill="currentColor" />
                    <rect x="64" y="4" width="24" height="24" rx="2" stroke="currentColor" strokeWidth="4" />
                    <rect x="71" y="11" width="10" height="10" fill="currentColor" />
                    <rect x="4" y="64" width="24" height="24" rx="2" stroke="currentColor" strokeWidth="4" />
                    <rect x="11" y="71" width="10" height="10" fill="currentColor" />
                    {/* Data modules */}
                    <rect x="36" y="6" width="6" height="6" fill="currentColor" />
                    <rect x="46" y="6" width="6" height="6" fill="currentColor" />
                    <rect x="40" y="16" width="8" height="6" fill="currentColor" />
                    <rect x="52" y="16" width="6" height="6" fill="currentColor" />
                    <rect x="36" y="26" width="6" height="6" fill="currentColor" />
                    <rect x="48" y="26" width="10" height="6" fill="currentColor" />
                    <rect x="6" y="36" width="6" height="8" fill="currentColor" />
                    <rect x="16" y="36" width="10" height="6" fill="currentColor" />
                    <rect x="32" y="36" width="8" height="8" fill="currentColor" />
                    <rect x="44" y="36" width="6" height="6" fill="currentColor" />
                    <rect x="54" y="36" width="8" height="6" fill="currentColor" />
                    <rect x="68" y="36" width="6" height="10" fill="currentColor" />
                    <rect x="80" y="36" width="8" height="6" fill="currentColor" />
                    <rect x="12" y="48" width="12" height="6" fill="currentColor" />
                    <rect x="30" y="48" width="6" height="8" fill="currentColor" />
                    <rect x="42" y="46" width="10" height="10" fill="#AC2D00" />
                    <rect x="58" y="48" width="6" height="6" fill="currentColor" />
                    <rect x="76" y="48" width="12" height="6" fill="currentColor" />
                    <rect x="36" y="62" width="6" height="8" fill="currentColor" />
                    <rect x="48" y="62" width="10" height="6" fill="currentColor" />
                    <rect x="64" y="62" width="8" height="8" fill="currentColor" />
                    <rect x="78" y="62" width="10" height="6" fill="currentColor" />
                    <rect x="36" y="76" width="12" height="8" fill="currentColor" />
                    <rect x="54" y="74" width="6" height="12" fill="currentColor" />
                    <rect x="66" y="76" width="8" height="8" fill="currentColor" />
                    <rect x="80" y="74" width="8" height="12" fill="currentColor" />
                  </svg>
                </div>

                <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                  <span className="font-body text-label-md text-light-on-surface">
                    Scan with any UPI app
                  </span>
                  <span className="font-mono text-body-sm text-light-on-surface-variant truncate">
                    {MERCHANT_UPI.vpa}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyVpa}
                    className="self-start inline-flex items-center gap-1 px-2.5 py-1 rounded-sm bg-light-surface-container-lowest border border-light-outline-variant text-label-sm text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      {copied ? 'check' : 'content_copy'}
                    </span>
                    <span>{copied ? 'UPI ID Copied' : 'Copy UPI ID'}</span>
                  </button>
                </div>
              </div>

              {/* UPI App Selector */}
              <div className="flex flex-col gap-2">
                <span className="font-body text-label-md text-light-on-surface-variant">
                  Or pay directly with a UPI app
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  {UPI_APPS.map((app) => {
                    const active = selectedAppId === app.id;
                    return (
                      <button
                        key={app.id}
                        type="button"
                        disabled={isProcessing}
                        aria-pressed={active}
                        onClick={() => setSelectedAppId(app.id)}
                        className={`p-2.5 rounded-md border flex items-center gap-2.5 text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-light-surface-container-lowest border-2 border-light-primary'
                            : 'bg-light-surface-container-low border-light-outline-variant hover:bg-light-surface-container'
                        }`}
                      >
                        <span
                          className={`w-8 h-8 rounded-sm font-headline text-label-sm flex items-center justify-center shrink-0 ${app.accentBg} ${app.accentText}`}
                        >
                          {app.shortLabel}
                        </span>
                        <span className="font-body text-label-md text-light-on-surface whitespace-nowrap truncate">
                          {app.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                disabled={isProcessing}
                onClick={handleSubmitQrOrApp}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-70 transition-colors font-body text-label-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {isProcessing ? 'hourglass_top' : 'verified'}
                </span>
                <span className="tabular-nums">
                  {isProcessing
                    ? `Verifying ${selectedApp.name} payment...`
                    : `Pay ₹${amount} via ${selectedApp.name}`}
                </span>
              </button>
            </>
          ) : (
            <form onSubmit={handleSubmitVpa} className="flex flex-col gap-4" noValidate>
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="upi-vpa-input"
                  className="font-body text-label-md text-light-on-surface"
                >
                  Your UPI ID (VPA)
                </label>
                <input
                  id="upi-vpa-input"
                  type="text"
                  autoComplete="off"
                  inputMode="email"
                  maxLength={96}
                  disabled={isProcessing}
                  value={vpaInput}
                  onChange={(e) => {
                    setVpaInput(e.target.value);
                    if (vpaError) setVpaError(null);
                  }}
                  placeholder="aarav.sharma@okhdfcbank"
                  className="w-full px-3.5 py-2.5 rounded-md bg-light-surface-container-lowest border border-light-outline-variant font-mono text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
                {vpaError && (
                  <p role="alert" className="font-body text-body-sm text-light-error">
                    {vpaError}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {QUICK_HANDLES.map((handle) => (
                  <button
                    key={handle}
                    type="button"
                    disabled={isProcessing}
                    onClick={() => handleAppendHandle(handle)}
                    className="px-2.5 py-1 rounded-sm bg-light-surface-container-low border border-light-outline-variant font-mono text-label-sm text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors cursor-pointer"
                  >
                    {handle}
                  </button>
                ))}
              </div>

              <p className="font-body text-body-sm text-light-on-surface-variant">
                Approve the collect request inside your UPI app to lock your pickup slot. Never enter your UPI PIN on any website.
              </p>

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-light-primary text-light-on-primary hover:bg-light-primary-container disabled:opacity-70 transition-colors font-body text-label-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  {isProcessing ? 'hourglass_top' : 'send_to_mobile'}
                </span>
                <span className="tabular-nums">
                  {isProcessing
                    ? 'Awaiting UPI app approval...'
                    : `Verify & Pay ₹${amount}`}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
