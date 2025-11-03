import { useState, useEffect } from 'react';
import { ArrowRight, Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import { caesarEncrypt, caesarDecrypt } from '../utils/crypto';

interface AnimationStep {
  index: number;
  char: string;
  from: string;
  to: string;
  fromCode: number;
  toCode: number;
  operation: string;
}

export default function CaesarLab() {
  const [mode, setMode] = useState<'encrypt' | 'decrypt'>('encrypt');
  const [inputText, setInputText] = useState('HELLO');
  const [key, setKey] = useState(3);
  const [output, setOutput] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [steps, setSteps] = useState<AnimationStep[]>([]);
  const [speed, setSpeed] = useState(1);
  const [showMath, setShowMath] = useState(false);

  useEffect(() => {
    if (mode === 'encrypt') {
      setOutput(caesarEncrypt(inputText, key));
    } else {
      setOutput(caesarDecrypt(inputText, key));
    }
  }, [inputText, key, mode]);

  const generateSteps = () => {
    const text = inputText.toUpperCase();
    const animSteps: AnimationStep[] = [];

    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      if (char >= 'A' && char <= 'Z') {
        const fromCode = char.charCodeAt(0) - 65;
        const shift = mode === 'encrypt' ? key : -key;
        const toCode = ((fromCode + shift) % 26 + 26) % 26;
        const toChar = String.fromCharCode(toCode + 65);

        animSteps.push({
          index: i,
          char,
          from: char,
          to: toChar,
          fromCode,
          toCode,
          operation: `${char} (${fromCode}) ${mode === 'encrypt' ? '+' : '-'} ${Math.abs(key)} → ${toChar} (${toCode}) mod 26`
        });
      }
    }

    return animSteps;
  };

  const startAnimation = () => {
    const animSteps = generateSteps();
    setSteps(animSteps);
    setCurrentStep(-1);
    setIsAnimating(true);
    setIsPaused(false);
  };

  useEffect(() => {
    if (!isAnimating || isPaused || currentStep >= steps.length - 1) return;

    const timeout = setTimeout(() => {
      setCurrentStep(prev => prev + 1);
    }, 1000 / speed);

    return () => clearTimeout(timeout);
  }, [isAnimating, isPaused, currentStep, steps.length, speed]);

  useEffect(() => {
    if (currentStep >= steps.length - 1 && steps.length > 0) {
      setIsAnimating(false);
    }
  }, [currentStep, steps.length]);

  const handleReset = () => {
    setIsAnimating(false);
    setIsPaused(false);
    setCurrentStep(-1);
    setSteps([]);
  };

  const handleStepForward = () => {
    if (steps.length === 0) {
      const animSteps = generateSteps();
      setSteps(animSteps);
      setCurrentStep(0);
    } else if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleStepBackward = () => {
    if (currentStep > -1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^a-zA-Z\s]/g, '');
    setInputText(value);
    handleReset();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6 border border-[var(--color-border)]">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-[var(--color-text)]">Caesar Cipher Lab</h3>
          <div className="flex gap-2">
            <button
              onClick={() => setMode('encrypt')}
              className={`px-4 py-2 rounded-md transition-colors ${
                mode === 'encrypt'
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-white text-[var(--color-primary)] border border-[var(--color-primary)]'
              }`}
              aria-label="Encrypt mode"
            >
              Encrypt
            </button>
            <button
              onClick={() => setMode('decrypt')}
              className={`px-4 py-2 rounded-md transition-colors ${
                mode === 'decrypt'
                  ? 'bg-[var(--color-primary)] text-white'
                  : 'bg-white text-[var(--color-primary)] border border-[var(--color-primary)]'
              }`}
              aria-label="Decrypt mode"
            >
              Decrypt
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="caesar-input" className="block text-sm font-medium text-[var(--color-text)] mb-2">
              {mode === 'encrypt' ? 'Plaintext' : 'Ciphertext'}
            </label>
            <input
              id="caesar-input"
              type="text"
              value={inputText}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-[var(--color-input-border)] rounded-md focus:outline-none focus:border-[var(--color-input-focus)] bg-[var(--color-input-bg)]"
              placeholder="Enter text (letters only)"
            />
          </div>
          <div>
            <label htmlFor="caesar-key" className="block text-sm font-medium text-[var(--color-text)] mb-2">
              Shift Key: {key}
            </label>
            <input
              id="caesar-key"
              type="range"
              min="1"
              max="25"
              value={key}
              onChange={(e) => {
                setKey(Number(e.target.value));
                handleReset();
              }}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-[var(--color-muted)] mt-1">
              <span>1</span>
              <span>25</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={startAnimation}
            disabled={isAnimating && !isPaused}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--color-primary)] text-white rounded-md hover:bg-[var(--color-primary-hover)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Start simulation"
          >
            <Play size={16} />
            Start Simulation
          </button>

          <button
            onClick={() => setIsPaused(!isPaused)}
            disabled={!isAnimating}
            className="p-2 border border-[var(--color-border)] rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label={isPaused ? 'Resume' : 'Pause'}
          >
            {isPaused ? <Play size={16} /> : <Pause size={16} />}
          </button>

          <button
            onClick={handleStepBackward}
            className="p-2 border border-[var(--color-border)] rounded-md hover:bg-gray-50 transition-colors"
            aria-label="Step backward"
          >
            <SkipBack size={16} />
          </button>

          <button
            onClick={handleStepForward}
            className="p-2 border border-[var(--color-border)] rounded-md hover:bg-gray-50 transition-colors"
            aria-label="Step forward"
          >
            <SkipForward size={16} />
          </button>

          <button
            onClick={handleReset}
            className="p-2 border border-[var(--color-border)] rounded-md hover:bg-gray-50 transition-colors"
            aria-label="Reset"
          >
            <RotateCcw size={16} />
          </button>

          <div className="flex items-center gap-2 ml-auto">
            <label htmlFor="speed-slider" className="text-sm text-[var(--color-muted)]">Speed: {speed}×</label>
            <input
              id="speed-slider"
              type="range"
              min="0.2"
              max="2"
              step="0.2"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-24"
            />
          </div>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={showMath}
              onChange={(e) => setShowMath(e.target.checked)}
              className="rounded"
            />
            <span className="text-sm text-[var(--color-muted)]">Show math</span>
          </label>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6 border border-[var(--color-border)]">
        <h4 className="text-md font-semibold text-[var(--color-text)] mb-4">Visualization</h4>
        <div className="space-y-4">
          {inputText.toUpperCase().split('').map((char, idx) => {
            const step = steps.find(s => s.index === idx);
            const isActive = currentStep >= 0 && steps[currentStep]?.index === idx;
            const isComplete = step && currentStep >= steps.findIndex(s => s.index === idx);

            if (char === ' ') {
              return (
                <div key={idx} className="h-12 flex items-center justify-center">
                  <span className="text-[var(--color-muted)]">SPACE</span>
                </div>
              );
            }

            if (char < 'A' || char > 'Z') return null;

            return (
              <div
                key={idx}
                className={`p-4 rounded-lg border-2 transition-all duration-300 ${
                  isActive
                    ? 'border-[var(--color-primary)] bg-blue-50'
                    : isComplete
                    ? 'border-[var(--color-secondary)] bg-green-50'
                    : 'border-gray-200 bg-white'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-[var(--color-text)]">{step?.from || char}</div>
                    {showMath && <div className="text-xs text-[var(--color-muted)] mt-1">{step?.fromCode ?? char.charCodeAt(0) - 65}</div>}
                  </div>

                  <ArrowRight size={24} className={`${isActive ? 'text-[var(--color-primary)]' : 'text-gray-400'} transition-colors`} />

                  <div className="text-center">
                    <div className={`text-2xl font-bold transition-all duration-300 ${
                      isComplete ? 'text-[var(--color-secondary)]' : 'text-gray-400'
                    }`}>
                      {isComplete ? step?.to : '?'}
                    </div>
                    {showMath && isComplete && <div className="text-xs text-[var(--color-muted)] mt-1">{step?.toCode}</div>}
                  </div>

                  <div className="ml-auto text-sm text-[var(--color-muted)]">
                    {isComplete && step?.operation}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 p-4 bg-[var(--color-background)] rounded-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-[var(--color-text)]">
              {mode === 'encrypt' ? 'Ciphertext' : 'Plaintext'} Output:
            </span>
            <span className="text-xl font-bold text-[var(--color-primary)]">{output}</span>
          </div>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-[var(--color-text)] mb-2">How Caesar Cipher Works</h4>
        <p className="text-sm text-[var(--color-muted)]">
          The Caesar cipher shifts each letter in the alphabet by a fixed number of positions.
          In <strong>encrypt</strong> mode, we shift forward (A→D with key 3).
          In <strong>decrypt</strong> mode, we shift backward. The operation uses modulo 26 to wrap around the alphabet.
        </p>
      </div>
    </div>
  );
}
