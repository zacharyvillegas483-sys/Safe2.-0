import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { Download, Smartphone, QrCode, X, CheckCircle, Apple, Globe } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'banner' | 'card';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ variant = 'header' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'scan' | 'ios' | 'android'>('scan');

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';

  useEffect(() => {
    if (showModal && currentUrl) {
      QRCode.toDataURL(currentUrl, {
        width: 240,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      })
        .then((url) => setQrCodeUrl(url))
        .catch((err) => console.error('Failed to generate QR code:', err));
    }
  }, [showModal, currentUrl]);

  const handleInstallClick = async () => {
    if (isInstallable) {
      const success = await install();
      if (!success) {
        setShowModal(true);
      }
    } else {
      setShowModal(true);
      if (isIOS) setActiveTab('ios');
    }
  };

  if (isInstalled && variant === 'header') {
    return (
      <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200">
        <CheckCircle className="w-3 h-3 text-emerald-600" />
        <span>App Installed</span>
      </span>
    );
  }

  return (
    <>
      {variant === 'header' ? (
        <button
          onClick={handleInstallClick}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-all shadow-xs shrink-0 cursor-pointer"
          title="Install Solano SafeLearner as an app on your phone, tablet, or PC"
        >
          <Smartphone className="w-3.5 h-3.5" />
          <span>{isInstallable ? 'Install App' : 'Get App / Mobile'}</span>
        </button>
      ) : (
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-blue-600 text-white rounded-lg shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Install Solano SafeLearner on your Mobile Device
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                Install as a native home-screen app for instant one-tap access, zero address-bar lag, and full offline resilience during campus emergency drills.
              </p>
            </div>
          </div>
          <button
            onClick={handleInstallClick}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors shrink-0 shadow-xs"
          >
            <Download className="w-4 h-4" />
            <span>Install on Device</span>
          </button>
        </div>
      )}

      {/* Guide & QR Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-blue-400" />
                <span className="font-bold text-sm">Access SafeLearner on Mobile</span>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body Tabs */}
            <div className="p-6">
              <div className="flex rounded-lg bg-slate-100 p-1 mb-5 text-xs font-semibold">
                <button
                  onClick={() => setActiveTab('scan')}
                  className={`flex-1 py-1.5 rounded-md text-center transition-colors flex items-center justify-center gap-1.5 ${
                    activeTab === 'scan' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Scan QR Code</span>
                </button>
                <button
                  onClick={() => setActiveTab('ios')}
                  className={`flex-1 py-1.5 rounded-md text-center transition-colors flex items-center justify-center gap-1.5 ${
                    activeTab === 'ios' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Apple className="w-3.5 h-3.5" />
                  <span>iPhone / iPad</span>
                </button>
                <button
                  onClick={() => setActiveTab('android')}
                  className={`flex-1 py-1.5 rounded-md text-center transition-colors flex items-center justify-center gap-1.5 ${
                    activeTab === 'android' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Android / Chrome</span>
                </button>
              </div>

              {/* Tab 1: Scan QR */}
              {activeTab === 'scan' && (
                <div className="text-center">
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 inline-block mb-3">
                    {qrCodeUrl ? (
                      <img
                        src={qrCodeUrl}
                        alt="Mobile Scan QR"
                        className="w-44 h-44 mx-auto rounded-lg"
                      />
                    ) : (
                      <div className="w-44 h-44 flex items-center justify-center text-slate-400 text-xs">
                        Generating QR...
                      </div>
                    )}
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">Scan with your Phone Camera</h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                    Point your camera at this code to open the Solano SafeLearner triage app directly on your smartphone.
                  </p>
                </div>
              )}

              {/* Tab 2: iOS Instructions */}
              {activeTab === 'ios' && (
                <div className="space-y-3 text-xs text-slate-700">
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                    <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[11px]">1</span>
                      <span>Open in Safari</span>
                    </div>
                    <p className="text-slate-600 pl-6.5">
                      Ensure you are viewing this page in <strong>Safari</strong> on your iPhone or iPad.
                    </p>
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                    <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[11px]">2</span>
                      <span>Tap Share Icon</span>
                    </div>
                    <p className="text-slate-600 pl-6.5">
                      Tap the <strong>Share</strong> button (the square with an arrow pointing upward) at the bottom toolbar.
                    </p>
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                    <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                      <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[11px]">3</span>
                      <span>Select "Add to Home Screen"</span>
                    </div>
                    <p className="text-slate-600 pl-6.5">
                      Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong> in the top-right corner.
                    </p>
                  </div>
                </div>
              )}

              {/* Tab 3: Android Instructions */}
              {activeTab === 'android' && (
                <div className="space-y-3 text-xs text-slate-700">
                  {isInstallable ? (
                    <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                      <p className="font-bold text-emerald-900 text-sm mb-2">Browser is Ready to Install</p>
                      <button
                        onClick={async () => {
                          await install();
                          setShowModal(false);
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs"
                      >
                        Click to Install Now
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                        <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[11px]">1</span>
                          <span>Open in Chrome or Edge</span>
                        </div>
                        <p className="text-slate-600 pl-6.5">
                          Open this URL on Google Chrome, Samsung Internet, or Microsoft Edge.
                        </p>
                      </div>

                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                        <div className="font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[11px]">2</span>
                          <span>Tap Menu & Install</span>
                        </div>
                        <p className="text-slate-600 pl-6.5">
                          Tap the three vertical dots (<strong>⋮</strong>) in the top-right corner and select <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.
                        </p>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
              <span className="text-[11px] text-slate-500">PWA Offline-First Certified</span>
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200 rounded-md transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
