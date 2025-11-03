export interface FrequencyMap {
  [key: string]: number;
}

export interface FrequencyAnalysisResult {
  freqMap: FrequencyMap;
  sortedLetters: Array<{ letter: string; count: number; percentage: number }>;
}

export interface BruteForceCandidate {
  key: number;
  plaintext: string;
  score: number;
  confidence: 'high' | 'medium' | 'low';
}

const ENGLISH_FREQ = {
  E: 12.70, T: 9.06, A: 8.17, O: 7.51, I: 6.97, N: 6.75,
  S: 6.33, H: 6.09, R: 5.99, D: 4.25, L: 4.03, C: 2.78,
  U: 2.76, M: 2.41, W: 2.36, F: 2.23, G: 2.02, Y: 1.97,
  P: 1.93, B: 1.29, V: 0.98, K: 0.77, J: 0.15, X: 0.15,
  Q: 0.10, Z: 0.07
};

const COMMON_WORDS = [
  'THE', 'AND', 'FOR', 'ARE', 'BUT', 'NOT', 'YOU', 'ALL', 'CAN', 'HER',
  'WAS', 'ONE', 'OUR', 'OUT', 'DAY', 'GET', 'HAS', 'HIM', 'HIS', 'HOW',
  'ITS', 'MAY', 'NEW', 'NOW', 'OLD', 'SEE', 'TWO', 'WAY', 'WHO', 'BOY',
  'DID', 'ITS', 'LET', 'PUT', 'SAY', 'SHE', 'TOO', 'USE', 'THAT', 'WITH',
  'HAVE', 'THIS', 'WILL', 'YOUR', 'FROM', 'THEY', 'BEEN', 'GOOD', 'MUCH',
  'SOME', 'TIME', 'VERY', 'WHEN', 'COME', 'HERE', 'JUST', 'LIKE', 'LONG',
  'MAKE', 'MANY', 'OVER', 'SUCH', 'TAKE', 'THAN', 'THEM', 'WELL', 'ONLY'
];

export function caesarEncrypt(text: string, key: number): string {
  key = ((key % 26) + 26) % 26;
  return text
    .split('')
    .map(char => {
      if (char >= 'A' && char <= 'Z') {
        return String.fromCharCode(((char.charCodeAt(0) - 65 + key) % 26) + 65);
      } else if (char >= 'a' && char <= 'z') {
        return String.fromCharCode(((char.charCodeAt(0) - 97 + key) % 26) + 97);
      }
      return char;
    })
    .join('');
}

export function caesarDecrypt(text: string, key: number): string {
  return caesarEncrypt(text, -key);
}

export function generateBruteForceCandidates(ciphertext: string): BruteForceCandidate[] {
  const candidates: BruteForceCandidate[] = [];

  for (let key = 1; key <= 25; key++) {
    const plaintext = caesarDecrypt(ciphertext, key);
    const score = scoreEnglishLikelihood(plaintext);

    let confidence: 'high' | 'medium' | 'low' = 'low';
    if (score >= 0.7) confidence = 'high';
    else if (score >= 0.4) confidence = 'medium';

    candidates.push({ key, plaintext, score, confidence });
  }

  return candidates.sort((a, b) => b.score - a.score);
}

export function scoreEnglishLikelihood(text: string): number {
  const upperText = text.toUpperCase();
  const words = upperText.split(/\s+/);
  let score = 0;
  let totalChecks = 0;

  let commonWordMatches = 0;
  for (const word of words) {
    if (word.length >= 2 && COMMON_WORDS.includes(word)) {
      commonWordMatches++;
    }
  }
  if (words.length > 0) {
    score += (commonWordMatches / words.length) * 0.5;
  }

  const letterCounts: FrequencyMap = {};
  let totalLetters = 0;
  for (const char of upperText) {
    if (char >= 'A' && char <= 'Z') {
      letterCounts[char] = (letterCounts[char] || 0) + 1;
      totalLetters++;
    }
  }

  if (totalLetters > 0) {
    let freqScore = 0;
    for (const [letter, count] of Object.entries(letterCounts)) {
      const actualFreq = (count / totalLetters) * 100;
      const expectedFreq = ENGLISH_FREQ[letter as keyof typeof ENGLISH_FREQ] || 0;
      const diff = Math.abs(actualFreq - expectedFreq);
      freqScore += Math.max(0, 1 - diff / 15);
      totalChecks++;
    }
    score += (freqScore / totalChecks) * 0.5;
  }

  return Math.min(1, score);
}

export function frequencyAnalysis(text: string): FrequencyAnalysisResult {
  const freqMap: FrequencyMap = {};
  let totalLetters = 0;

  const upperText = text.toUpperCase();
  for (const char of upperText) {
    if (char >= 'A' && char <= 'Z') {
      freqMap[char] = (freqMap[char] || 0) + 1;
      totalLetters++;
    }
  }

  const sortedLetters = Object.entries(freqMap)
    .map(([letter, count]) => ({
      letter,
      count,
      percentage: totalLetters > 0 ? (count / totalLetters) * 100 : 0
    }))
    .sort((a, b) => b.count - a.count);

  return { freqMap, sortedLetters };
}

export function applySubstitution(text: string, mapping: { [key: string]: string }): string {
  return text
    .split('')
    .map(char => {
      const upper = char.toUpperCase();
      if (upper >= 'A' && upper <= 'Z') {
        const mapped = mapping[upper] || upper;
        return char === char.toLowerCase() ? mapped.toLowerCase() : mapped;
      }
      return char;
    })
    .join('');
}

export function autoSuggestMapping(cipherFreq: Array<{ letter: string; count: number }>): { [key: string]: string } {
  const englishOrder = Object.keys(ENGLISH_FREQ).sort(
    (a, b) => ENGLISH_FREQ[b as keyof typeof ENGLISH_FREQ] - ENGLISH_FREQ[a as keyof typeof ENGLISH_FREQ]
  );

  const mapping: { [key: string]: string } = {};
  const topN = Math.min(cipherFreq.length, englishOrder.length);

  for (let i = 0; i < topN; i++) {
    mapping[cipherFreq[i].letter] = englishOrder[i];
  }

  return mapping;
}

export const ENGLISH_FREQUENCIES = ENGLISH_FREQ;
