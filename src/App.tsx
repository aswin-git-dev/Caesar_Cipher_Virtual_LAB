import { useState } from 'react';
import { Lock, Shield, BarChart3, Download, Moon, Sun } from 'lucide-react';
import CaesarLab from './components/CaesarLab';
import BruteForceLab from './components/BruteForceLab';
import FrequencyLab from './components/FrequencyLab';
import ExportModal from './components/ExportModal';

type Lab = 'caesar' | 'brute-force' | 'frequency';

function App() {
  const [activeLab, setActiveLab] = useState<Lab>('caesar');
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  const getExportContent = () => {
    const timestamp = new Date().toLocaleString();
    const labName = activeLab === 'caesar' ? 'Caesar Cipher' :
                    activeLab === 'brute-force' ? 'Brute-Force Attack' :
                    'Frequency Analysis';

    return `CryptoLabs Export - ${labName}\nGenerated: ${timestamp}\n\nVisit CryptoLabs for interactive cryptography education.\n`;
  };

  const labConfig = {
    caesar: {
      icon: Lock,
      name: 'Caesar Cipher',
      description: 'Learn shift cipher encryption and decryption',
      component: <CaesarLab />
    },
    'brute-force': {
      icon: Shield,
      name: 'Brute-Force Attack',
      description: 'Break Caesar ciphers by trying all keys',
      component: <BruteForceLab />
    },
    frequency: {
      icon: BarChart3,
      name: 'Frequency Analysis',
      description: 'Crack substitution ciphers using statistics',
      component: <FrequencyLab />
    }
  };

  const currentLab = labConfig[activeLab];

  return (
    <div className={`min-h-screen ${isDarkMode ? 'dark' : ''}`}>
      <div className="min-h-screen bg-[var(--color-background)]">
        <header className="bg-white border-b border-[var(--color-border)] sticky top-0 z-40 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-[var(--color-primary)] to-[var(--color-secondary)] rounded-lg flex items-center justify-center">
                  <Lock size={24} className="text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold text-[var(--color-text)]">CryptoLabs</h1>
                  <p className="text-xs text-[var(--color-muted)]">Practical Cipher Education</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsExportOpen(true)}
                  className="flex items-center gap-2 px-4 py-2 text-sm bg-white border border-[var(--color-primary)] text-[var(--color-primary)] rounded-md hover:bg-blue-50 transition-colors"
                  aria-label="Export results"
                >
                  <Download size={16} />
                  <span className="hidden sm:inline">Export</span>
                </button>

                <button
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className="p-2 rounded-md hover:bg-gray-100 transition-colors"
                  aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                >
                  {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-[var(--color-text)] mb-2">
              Interactive Cryptography Labs
            </h2>
            <p className="text-[var(--color-muted)]">
              Hands-on demonstrations of classical cipher techniques and attacks.
              Watch step-by-step animations and experiment with real cryptographic methods.
            </p>
          </div>

          <div className="grid lg:grid-cols-4 gap-6">
            <aside className="lg:col-span-1">
              <nav className="bg-white rounded-lg shadow-sm border border-[var(--color-border)] p-4" role="navigation" aria-label="Lab navigation">
                <h3 className="text-sm font-semibold text-[var(--color-text)] mb-3 px-2">Select Lab</h3>
                <div className="space-y-1">
                  {(Object.keys(labConfig) as Lab[]).map((lab) => {
                    const config = labConfig[lab];
                    const Icon = config.icon;
                    const isActive = activeLab === lab;

                    return (
                      <button
                        key={lab}
                        onClick={() => setActiveLab(lab)}
                        className={`w-full flex items-start gap-3 p-3 rounded-lg transition-all ${
                          isActive
                            ? 'bg-[var(--color-primary)] text-white shadow-md'
                            : 'hover:bg-gray-50 text-[var(--color-text)]'
                        }`}
                        aria-current={isActive ? 'page' : undefined}
                      >
                        <Icon size={20} className={`mt-0.5 flex-shrink-0 ${isActive ? 'text-white' : 'text-[var(--color-primary)]'}`} />
                        <div className="text-left">
                          <div className={`text-sm font-semibold ${isActive ? 'text-white' : 'text-[var(--color-text)]'}`}>
                            {config.name}
                          </div>
                          <div className={`text-xs mt-0.5 ${isActive ? 'text-blue-100' : 'text-[var(--color-muted)]'}`}>
                            {config.description}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="text-xs font-semibold text-[var(--color-text)] mb-1">Quick Tips</h4>
                  <ul className="text-xs text-[var(--color-muted)] space-y-1">
                    <li>• Use controls to step through animations</li>
                    <li>• Adjust speed with the slider</li>
                    <li>• Export your results anytime</li>
                  </ul>
                </div>
              </nav>
            </aside>

            <main className="lg:col-span-3" role="main">
              <div className="mb-4">
                <h3 className="text-xl font-bold text-[var(--color-text)] flex items-center gap-2">
                  <currentLab.icon size={24} className="text-[var(--color-primary)]" />
                  {currentLab.name}
                </h3>
              </div>

              {currentLab.component}
            </main>
          </div>

          <footer className="mt-12 pt-8 border-t border-[var(--color-border)]">
            <div className="text-center text-sm text-[var(--color-muted)]">
              <p>
                Built for educational purposes. Learn more about classical cryptography and information security.
              </p>
              <p className="mt-2">
                All processing happens in your browser. No data is sent to external servers.
              </p>
            </div>
          </footer>
        </div>

        <ExportModal
          isOpen={isExportOpen}
          onClose={() => setIsExportOpen(false)}
          content={getExportContent()}
          labName={currentLab.name}
        />
      </div>
    </div>
  );
}

export default App;
