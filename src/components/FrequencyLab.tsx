import { useState, useEffect } from 'react';
import { Sparkles, RotateCcw, X } from 'lucide-react';
import { frequencyAnalysis, applySubstitution, autoSuggestMapping, scoreEnglishLikelihood, ENGLISH_FREQUENCIES } from '../utils/crypto';

export default function FrequencyLab() {
  const [inputText, setInputText] = useState('XLI UYMGO FVSAR JSB');
  const [mapping, setMapping] = useState<{ [key: string]: string }>({});
  const [decodedText, setDecodedText] = useState('');
  const [score, setScore] = useState(0);
  const [draggedLetter, setDraggedLetter] = useState<string | null>(null);
  const [cipherFreq, setCipherFreq] = useState<Array<{ letter: string; count: number; percentage: number }>>([]);

  useEffect(() => {
    const analysis = frequencyAnalysis(inputText);
    setCipherFreq(analysis.sortedLetters);
  }, [inputText]);

  useEffect(() => {
    const decoded = applySubstitution(inputText, mapping);
    setDecodedText(decoded);
    setScore(scoreEnglishLikelihood(decoded));
  }, [inputText, mapping]);


  // Auto-suggest (top N only)
  const handleAutoSuggest = () => {
    const suggested = autoSuggestMapping(cipherFreq);
    setMapping(suggested);
  };

  // Attack: try all Caesar keys, but in the order of most frequent English letters
  const handleAttack = () => {
    // English letter order by frequency
    const englishOrder = Object.keys(ENGLISH_FREQUENCIES).sort(
      (a, b) => ENGLISH_FREQUENCIES[b as keyof typeof ENGLISH_FREQUENCIES] - ENGLISH_FREQUENCIES[a as keyof typeof ENGLISH_FREQUENCIES]
    );

    // Try all Caesar keys, but order keys by the shift that would map the most frequent cipher letter to each English letter in order
    const analysis = frequencyAnalysis(inputText);
    const cipherMostFreq = analysis.sortedLetters[0]?.letter;
    const candidates: Array<{ key: number; plaintext: string; score: number }> = [];
    const triedKeys = new Set<number>();

    for (const targetLetter of englishOrder) {
      if (!cipherMostFreq) continue;
      // Calculate key that would map cipherMostFreq to targetLetter
      // key = (cipherMostFreq - targetLetter) mod 26
      const key = (cipherMostFreq.charCodeAt(0) - targetLetter.charCodeAt(0) + 26) % 26;
      if (key === 0 || triedKeys.has(key)) continue; // skip trivial/no shift and duplicates
      triedKeys.add(key);
      // Decrypt with this key
      const decrypted = applyCaesarDecrypt(inputText, key);
      const score = scoreEnglishLikelihood(decrypted);
      candidates.push({ key, plaintext: decrypted, score });
    }
    // Also try all remaining keys not covered by above
    for (let key = 1; key < 26; key++) {
      if (triedKeys.has(key)) continue;
      const decrypted = applyCaesarDecrypt(inputText, key);
      const score = scoreEnglishLikelihood(decrypted);
      candidates.push({ key, plaintext: decrypted, score });
    }
    // Sort by score descending
    candidates.sort((a, b) => b.score - a.score);
    // Show best candidate as mapping
    setDecodedText(candidates[0]?.plaintext || '');
    setScore(candidates[0]?.score || 0);
    // Optionally, show key used (could add UI for this)
  };

  // Helper for Caesar decryption
  function applyCaesarDecrypt(text: string, key: number): string {
    return text
      .split('')
      .map(char => {
        if (char >= 'A' && char <= 'Z') {
          return String.fromCharCode(((char.charCodeAt(0) - 65 - key + 26) % 26) + 65);
        } else if (char >= 'a' && char <= 'z') {
          return String.fromCharCode(((char.charCodeAt(0) - 97 - key + 26) % 26) + 97);
        }
        return char;
      })
      .join('');
  }

  const handleReset = () => {
    setMapping({});
    setDecodedText('');
    setScore(0);
  };

  const handleDragStart = (letter: string) => {
    setDraggedLetter(letter);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (targetLetter: string) => {
    if (draggedLetter) {
      setMapping(prev => ({
        ...prev,
        [draggedLetter]: targetLetter
      }));
      setDraggedLetter(null);
    }
  };

  const handleRemoveMapping = (cipherLetter: string) => {
    setMapping(prev => {
      const newMapping = { ...prev };
      delete newMapping[cipherLetter];
      return newMapping;
    });
  };

  const englishFreqArray = Object.entries(ENGLISH_FREQUENCIES)
    .map(([letter, percentage]) => ({ letter, percentage }))
    .sort((a, b) => b.percentage - a.percentage);

  const maxFreq = Math.max(
    ...cipherFreq.map(f => f.percentage),
    ...englishFreqArray.map(f => f.percentage)
  );

  const highlightWords = (text: string) => {
    const commonWords = ['THE', 'AND', 'IS', 'FOR', 'TO', 'OF', 'A', 'IN', 'ON', 'AT'];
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
        <h3 className="text-lg font-semibold text-[var(--color-text)] mb-4">Frequency Analysis Lab</h3>

        <div className="mb-4">
          <label htmlFor="freq-input" className="block text-sm font-medium text-[var(--color-text)] mb-2">
            Ciphertext
          </label>
          <textarea
            id="freq-input"
            value={inputText}
            onChange={(e) => setInputText(e.target.value.replace(/[^a-zA-Z\s]/g, ''))}
            rows={3}
            className="w-full px-4 py-2 border border-[var(--color-input-border)] rounded-md focus:outline-none focus:border-[var(--color-input-focus)] bg-[var(--color-input-bg)] font-mono"
            placeholder="Enter ciphertext"
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleAutoSuggest}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--color-primary)] text-white rounded-md hover:bg-[var(--color-primary-hover)] transition-colors"
            aria-label="Auto-suggest mapping"
          >
            <Sparkles size={16} />
            Auto-Suggest
          </button>

          <button
            onClick={handleAttack}
            className="flex items-center gap-2 px-4 py-2 bg-[var(--color-accent)] text-white rounded-md hover:bg-orange-500 transition-colors"
            aria-label="Attack: Decrypt by frequency"
          >
            <Sparkles size={16} />
            Attack
          </button>

          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-4 py-2 border border-[var(--color-border)] rounded-md hover:bg-gray-50 transition-colors"
            aria-label="Reset mapping"
          >
            <RotateCcw size={16} />
            Reset
          </button>

          <div className="ml-auto flex items-center gap-2">
            <span className="text-sm text-[var(--color-muted)]">English-likeness:</span>
            <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 transition-all duration-300"
                style={{ width: `${score * 100}%` }}
              />
            </div>
            <span className="text-sm font-semibold text-[var(--color-text)]">{(score * 100).toFixed(0)}%</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6 border border-[var(--color-border)]">
        <h4 className="text-md font-semibold text-[var(--color-text)] mb-4">Letter Frequency Comparison</h4>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h5 className="text-sm font-medium text-[var(--color-text)] mb-3">Ciphertext Frequency</h5>
            <div className="space-y-1">
              {cipherFreq.slice(0, 10).map(({ letter, percentage }) => (
                <div key={letter} className="flex items-center gap-2">
                  <span
                    draggable
                    onDragStart={() => handleDragStart(letter)}
                    className="w-8 h-8 flex items-center justify-center font-bold text-[var(--color-text)] bg-blue-100 rounded cursor-move border-2 border-blue-300 hover:bg-blue-200 transition-colors"
                    title="Drag to map"
                  >
                    {letter}
                  </span>
                  <div className="flex-1 bg-gray-200 rounded-full h-6 overflow-hidden">
                    <div
                      className="h-full bg-[var(--color-primary)] flex items-center justify-end pr-2 transition-all duration-300"
                      style={{ width: `${(percentage / maxFreq) * 100}%` }}
                    >
                      <span className="text-xs text-white font-semibold">{percentage.toFixed(1)}%</span>
                    </div>
                  </div>
                  {mapping[letter] && (
                    <div className="flex items-center gap-1 px-2 py-1 bg-green-100 rounded border border-green-300">
                      <span className="text-xs font-semibold text-green-800">→ {mapping[letter]}</span>
                      <button
                        onClick={() => handleRemoveMapping(letter)}
                        className="text-green-600 hover:text-green-800"
                        aria-label={`Remove mapping for ${letter}`}
                      >
                        <X size={12} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h5 className="text-sm font-medium text-[var(--color-text)] mb-3">Typical English Frequency</h5>
            <div className="space-y-1">
              {englishFreqArray.slice(0, 10).map(({ letter, percentage }) => (
                <div
                  key={letter}
                  className="flex items-center gap-2"
                  onDragOver={handleDragOver}
                  onDrop={() => handleDrop(letter)}
                >
                  <span className="w-8 h-8 flex items-center justify-center font-bold text-[var(--color-text)] bg-green-100 rounded border-2 border-green-300">
                    {letter}
                  </span>
                  <div className="flex-1 bg-gray-200 rounded-full h-6 overflow-hidden">
                    <div
                      className="h-full bg-[var(--color-secondary)] flex items-center justify-end pr-2 transition-all duration-300"
                      style={{ width: `${(percentage / maxFreq) * 100}%` }}
                    >
                      <span className="text-xs text-white font-semibold">{percentage.toFixed(1)}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6 border border-[var(--color-border)]">
        <h4 className="text-md font-semibold text-[var(--color-text)] mb-4">Current Mapping</h4>
        {Object.keys(mapping).length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {Object.entries(mapping).map(([cipher, plain]) => (
              <div
                key={cipher}
                className="flex items-center gap-2 px-3 py-2 bg-blue-50 border border-blue-300 rounded-lg"
              >
                <span className="font-bold text-[var(--color-primary)]">{cipher}</span>
                <span className="text-[var(--color-muted)]">→</span>
                <span className="font-bold text-[var(--color-secondary)]">{plain}</span>
                <button
                  onClick={() => handleRemoveMapping(cipher)}
                  className="text-red-500 hover:text-red-700 transition-colors"
                  aria-label={`Remove mapping ${cipher} to ${plain}`}
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-[var(--color-muted)] italic">
            No mappings yet. Drag cipher letters to English letters or use Auto-Suggest.
          </p>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6 border border-[var(--color-border)]">
        <h4 className="text-md font-semibold text-[var(--color-text)] mb-4">Decoded Preview</h4>
        <div className="p-4 bg-[var(--color-background)] rounded-lg border border-gray-200 min-h-[80px]">
          {decodedText ? (
            <div className="text-lg font-mono text-[var(--color-text)]">
              {highlightWords(decodedText)}
            </div>
          ) : (
            <p className="text-sm text-[var(--color-muted)] italic">
              Decoded text will appear here as you create mappings...
            </p>
          )}
        </div>
        {decodedText && (
          <div className="mt-2 text-xs text-[var(--color-muted)]">
            Common English words are highlighted in yellow.
          </div>
        )}
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-semibold text-[var(--color-text)] mb-2">How Frequency Analysis Works</h4>
        <p className="text-sm text-[var(--color-muted)]">
          Frequency analysis exploits the fact that certain letters appear more often in English (E, T, A, O).
          Compare the ciphertext letter frequencies with typical English frequencies and map the most common ciphertext
          letters to the most common English letters. <strong>Drag blue cipher letters onto green English letters</strong> to
          create mappings. The Auto-Suggest button provides an initial mapping based on frequency matching.
        </p>
      </div>
    </div>
  );
}
