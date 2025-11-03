import { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, CheckCircle } from 'lucide-react';
import { generateBruteForceCandidates, BruteForceCandidate } from '../utils/crypto';

export default function BruteForceLab() {
  const [inputText, setInputText] = useState('KHOOR');
  const [candidates, setCandidates] = useState<BruteForceCandidate[]>([]);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [speed, setSpeed] = useState(1);
  const [selectedCandidate, setSelectedCandidate] = useState<BruteForceCandidate | null>(null);

  const startAnimation = () => {
    const allCandidates = generateBruteForceCandidates(inputText);
    setCandidates(allCandidates);
    setCurrentIndex(-1);
    setIsAnimating(true);
    setIsPaused(false);
    setSelectedCandidate(null);
  };

  useEffect(() => {
    if (!isAnimating || isPaused || currentIndex >= 24) return;

    const timeout = setTimeout(() => {
      setCurrentIndex(prev => prev + 1);
    }, 1000 / speed);

    return () => clearTimeout(timeout);
  }, [isAnimating, isPaused, currentIndex, speed]);

  useEffect(() => {
    if (currentIndex >= 24 && candidates.length > 0) {
      setIsAnimating(false);
    }
  }, [currentIndex, candidates.length]);

  const handleReset = () => {
    setIsAnimating(false);
    setIsPaused(false);
    setCurrentIndex(-1);
    setCandidates([]);
    setSelectedCandidate(null);
  };

  const handleAcceptCandidate = (candidate: BruteForceCandidate) => {
    setSelectedCandidate(candidate);
    setIsAnimating(false);
    setIsPaused(false);
  };

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case 'high': return 'bg-green-100 border-green-300 text-green-800';
      case 'medium': return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case 'low': return 'bg-red-100 border-red-300 text-red-800';
      default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getConfidenceBadgeColor = (confidence: string) => {
    switch (confidence) {
      case 'high': return 'bg-green-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const highlightCommonWords = (text: string) => {
    const commonWords = ['THE', 'AND', 'IS', 'FOR', 'TO', 'OF', 'A', 'IN', 'ON', 'AT', 'BY', 'WITH'];
    const words = text.split(' ');

    return words.map((word, idx) => {
      const isCommon = commonWords.includes(word.toUpperCase());
      return (
        <span
          key={idx}
          className={isCommon ? 'bg-yellow-200 px-1 rounded font-semibold' : ''}
        >
          {word}{idx < words.length - 1 ? ' ' : ''}
        </span>
      );
    });
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm p-6 border border-[var(--color-border)]">
        <h3 className="text-lg font-semibold text-[var(--color-text)] mb-4">Brute-Force Attack Lab</h3>

        <div className="mb-4">
          <label htmlFor="brute-input" className="block text-sm font-medium text-[var(--color-text)] mb-2">
            Ciphertext to Attack
          </label>
          <input
            id="brute-input"
            type="text"
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value.replace(/[^a-zA-Z\s]/g, ''));
              handleReset();
            }}
            className="w-full px-4 py-2 border border-[var(--color-input-border)] rounded-md focus:outline-none focus:border-[var(--color-input-focus)] bg-[var(--color-input-bg)]"
            placeholder="Enter ciphertext"
          />
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={startAnimation}
            disabled={isAnimating && !isPaused}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--color-primary)] text-white rounded-md hover:bg-[var(--color-primary-hover)] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Start brute-force attack"
          >
            <Play size={16} />
            Start Attack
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
            onClick={handleReset}
            className="p-2 border border-[var(--color-border)] rounded-md hover:bg-gray-50 transition-colors"
            aria-label="Reset"
          >
            <RotateCcw size={16} />
          </button>

          <div className="flex items-center gap-2 ml-auto">
            <label htmlFor="brute-speed" className="text-sm text-[var(--color-muted)]">Speed: {speed}×</label>
            <input
              id="brute-speed"
              type="range"
              min="0.2"
              max="2"
              step="0.2"
              value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))}
              className="w-24"
            />
          </div>
        </div>

        {candidates.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
            <div className="text-sm text-[var(--color-text)]">
              Testing key {currentIndex + 1} of 25...
              {currentIndex >= 24 && (
                <span className="ml-2 text-[var(--color-secondary)] font-semibold">✓ Attack complete!</span>
              )}
            </div>
          </div>
        )}
      </div>

      {candidates.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6 border border-[var(--color-border)]">
          <h4 className="text-md font-semibold text-[var(--color-text)] mb-4">
            Candidate Results (Ranked by Likelihood)
          </h4>

          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {candidates.map((candidate, idx) => {
              const isVisible = idx <= currentIndex || currentIndex >= 24;
              const isSelected = selectedCandidate?.key === candidate.key;

              if (!isVisible) return null;

              return (
                <div
                  key={candidate.key}
                  className={`p-4 rounded-lg border-2 transition-all duration-300 ${
                    isSelected
                      ? 'border-[var(--color-primary)] bg-blue-50'
                      : getConfidenceColor(candidate.confidence)
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-sm font-semibold text-[var(--color-text)]">
                          Key {candidate.key}
                        </span>
                        <span className={`px-2 py-1 rounded text-xs font-medium text-white ${getConfidenceBadgeColor(candidate.confidence)}`}>
                          {candidate.confidence}
                        </span>
                        <span className="text-xs text-[var(--color-muted)]">
                          Score: {(candidate.score * 100).toFixed(1)}%
                        </span>
                      </div>
                      <div className="text-sm text-[var(--color-text)] font-mono bg-white p-2 rounded border border-gray-200">
                        {highlightCommonWords(candidate.plaintext)}
                      </div>
                    </div>
                    <button
                      onClick={() => handleAcceptCandidate(candidate)}
                      className="flex items-center gap-1 px-3 py-1.5 text-sm bg-[var(--color-primary)] text-white rounded hover:bg-[var(--color-primary-hover)] transition-colors"
                      aria-label={`Accept key ${candidate.key}`}
                    >
                      <CheckCircle size={14} />
                      Accept
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {selectedCandidate && (
        <div className="bg-green-50 border-2 border-green-300 rounded-lg p-6">
          <h4 className="text-md font-semibold text-[var(--color-text)] mb-2 flex items-center gap-2">
            <CheckCircle size={20} className="text-green-600" />
            Recovered Plaintext
          </h4>
          <div className="text-lg font-mono text-[var(--color-text)] bg-white p-4 rounded border border-green-300">
            {selectedCandidate.plaintext}
          </div>
          <div className="mt-2 text-sm text-[var(--color-muted)]">
            Decryption key: <strong>{selectedCandidate.key}</strong> |
            Confidence: <strong className="capitalize">{selectedCandidate.confidence}</strong> |
            Score: <strong>{(selectedCandidate.score * 100).toFixed(1)}%</strong>
          </div>
        </div>
      )}

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-[var(--color-text)] mb-2">How Brute-Force Attack Works</h4>
        <p className="text-sm text-[var(--color-muted)]">
          A brute-force attack tries all possible keys (1-25 for Caesar cipher) systematically.
          Each candidate is scored based on <strong>English-likeness</strong>: presence of common words (THE, AND, IS)
          and letter frequency matching typical English text. Common words are highlighted in yellow.
        </p>
      </div>
    </div>
  );
}
