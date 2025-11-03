import { describe, it, expect } from 'vitest';
import {
  caesarEncrypt,
  caesarDecrypt,
  generateBruteForceCandidates,
  frequencyAnalysis,
  scoreEnglishLikelihood,
  applySubstitution,
  autoSuggestMapping
} from './crypto';

describe('Caesar Cipher', () => {
  it('should encrypt HELLO with key 3 to KHOOR', () => {
    expect(caesarEncrypt('HELLO', 3)).toBe('KHOOR');
  });

  it('should decrypt KHOOR with key 3 to HELLO', () => {
    expect(caesarDecrypt('KHOOR', 3)).toBe('HELLO');
  });

  it('should handle lowercase text', () => {
    expect(caesarEncrypt('hello', 3)).toBe('khoor');
    expect(caesarDecrypt('khoor', 3)).toBe('hello');
  });

  it('should preserve non-alphabetic characters', () => {
    expect(caesarEncrypt('HELLO, WORLD!', 3)).toBe('KHOOR, ZRUOG!');
  });

  it('should wrap around the alphabet', () => {
    expect(caesarEncrypt('XYZ', 3)).toBe('ABC');
    expect(caesarDecrypt('ABC', 3)).toBe('XYZ');
  });

  it('should handle negative keys', () => {
    expect(caesarEncrypt('HELLO', -3)).toBe(caesarDecrypt('HELLO', 3));
  });

  it('should handle keys larger than 26', () => {
    expect(caesarEncrypt('HELLO', 29)).toBe(caesarEncrypt('HELLO', 3));
  });
});

describe('Brute Force Attack', () => {
  it('should generate 25 candidates', () => {
    const candidates = generateBruteForceCandidates('KHOOR');
    expect(candidates).toHaveLength(25);
  });

  it('should find HELLO as top candidate for KHOOR', () => {
    const candidates = generateBruteForceCandidates('KHOOR');
    const topCandidate = candidates[0];
    expect(topCandidate.plaintext).toBe('HELLO');
  });

  it('should assign confidence levels', () => {
    const candidates = generateBruteForceCandidates('KHOOR');
    candidates.forEach(candidate => {
      expect(['high', 'medium', 'low']).toContain(candidate.confidence);
    });
  });

  it('should rank candidates by score', () => {
    const candidates = generateBruteForceCandidates('KHOOR ZRUOG');
    for (let i = 0; i < candidates.length - 1; i++) {
      expect(candidates[i].score).toBeGreaterThanOrEqual(candidates[i + 1].score);
    }
  });
});

describe('English Likelihood Scoring', () => {
  it('should score English text higher than gibberish', () => {
    const englishScore = scoreEnglishLikelihood('THE QUICK BROWN FOX');
    const gibberishScore = scoreEnglishLikelihood('XYZ QWE RTY');
    expect(englishScore).toBeGreaterThan(gibberishScore);
  });

  it('should recognize common words', () => {
    const score = scoreEnglishLikelihood('THE AND FOR');
    expect(score).toBeGreaterThan(0.5);
  });

  it('should return score between 0 and 1', () => {
    const score1 = scoreEnglishLikelihood('HELLO WORLD');
    const score2 = scoreEnglishLikelihood('XYZABC');
    expect(score1).toBeGreaterThanOrEqual(0);
    expect(score1).toBeLessThanOrEqual(1);
    expect(score2).toBeGreaterThanOrEqual(0);
    expect(score2).toBeLessThanOrEqual(1);
  });
});

describe('Frequency Analysis', () => {
  it('should count letter frequencies correctly', () => {
    const result = frequencyAnalysis('AABBBCCCC');
    expect(result.freqMap['A']).toBe(2);
    expect(result.freqMap['B']).toBe(3);
    expect(result.freqMap['C']).toBe(4);
  });

  it('should sort letters by frequency', () => {
    const result = frequencyAnalysis('AABBBCCCC');
    expect(result.sortedLetters[0].letter).toBe('C');
    expect(result.sortedLetters[1].letter).toBe('B');
    expect(result.sortedLetters[2].letter).toBe('A');
  });

  it('should calculate percentages correctly', () => {
    const result = frequencyAnalysis('AAAABBBB');
    const aPercent = result.sortedLetters.find(l => l.letter === 'A')?.percentage;
    const bPercent = result.sortedLetters.find(l => l.letter === 'B')?.percentage;
    expect(aPercent).toBe(50);
    expect(bPercent).toBe(50);
  });

  it('should ignore non-alphabetic characters', () => {
    const result = frequencyAnalysis('A1B2C3!@#');
    expect(result.sortedLetters).toHaveLength(3);
  });

  it('should be case-insensitive', () => {
    const result1 = frequencyAnalysis('AaAa');
    const result2 = frequencyAnalysis('AAAA');
    expect(result1.freqMap['A']).toBe(result2.freqMap['A']);
  });
});

describe('Substitution Cipher', () => {
  it('should apply substitution mapping correctly', () => {
    const mapping = { 'H': 'E', 'E': 'L', 'L': 'O', 'O': 'H' };
    expect(applySubstitution('HELLO', mapping)).toBe('ELOOH');
  });

  it('should preserve case', () => {
    const mapping = { 'H': 'E', 'E': 'L' };
    expect(applySubstitution('Hello', mapping)).toBe('Elllo');
  });

  it('should leave unmapped letters unchanged', () => {
    const mapping = { 'H': 'X' };
    expect(applySubstitution('HELLO', mapping)).toBe('XELLO');
  });

  it('should preserve non-alphabetic characters', () => {
    const mapping = { 'H': 'X' };
    expect(applySubstitution('HELLO, WORLD!', mapping)).toBe('XELLO, WORLD!');
  });
});

describe('Auto-Suggest Mapping', () => {
  it('should suggest E for most frequent letter', () => {
    const cipherFreq = [
      { letter: 'X', count: 100 },
      { letter: 'Y', count: 50 },
      { letter: 'Z', count: 25 }
    ];
    const mapping = autoSuggestMapping(cipherFreq);
    expect(mapping['X']).toBe('E');
  });

  it('should map top 5 letters', () => {
    const cipherFreq = [
      { letter: 'A', count: 100 },
      { letter: 'B', count: 90 },
      { letter: 'C', count: 80 },
      { letter: 'D', count: 70 },
      { letter: 'F', count: 60 }
    ];
    const mapping = autoSuggestMapping(cipherFreq);
    expect(Object.keys(mapping).length).toBeGreaterThanOrEqual(5);
  });
});
