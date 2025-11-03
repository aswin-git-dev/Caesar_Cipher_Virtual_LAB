# CryptoLabs — Practical Cipher Labs

An interactive educational web application for learning classical cryptography through hands-on demonstrations of Caesar cipher, brute-force attacks, and frequency analysis.

## Features

### Lab 1: Caesar Cipher
- **Encrypt & Decrypt modes** with real-time visualization
- **Step-by-step animation** showing letter shifts with modulo wrap-around
- **Interactive controls**: Play/Pause, Step Forward/Backward, Speed adjustment (0.2×-2×)
- **Math mode toggle** to display numeric operations
- Visual highlighting of active letters and completed transformations

### Lab 2: Brute-Force Attack
- **Automated key testing** across all 25 possible Caesar cipher keys
- **Intelligent ranking** based on English-likeness scoring
- **Common word highlighting** (THE, AND, IS, etc.)
- **Confidence indicators** (High/Medium/Low) with color-coding
- **Accept candidate** feature to lock in recovered plaintext

### Lab 3: Frequency Analysis
- **Letter frequency comparison** between ciphertext and typical English
- **Drag-and-drop mapping** interface for substitution cipher solving
- **Auto-suggest feature** for initial mapping based on frequency matching
- **Live decoded preview** with common word highlighting
- **Real-time English-likeness scoring** with visual progress bar

## Core Functions & Unit Tests

All cryptographic functions are fully tested with 25 passing unit tests:

```bash
npm test          # Run tests
npm test -- --ui  # Run tests with UI
```

### Core Functions
- `caesarEncrypt(text, key)` - Encrypt text using Caesar cipher
- `caesarDecrypt(text, key)` - Decrypt Caesar cipher text
- `generateBruteForceCandidates(ciphertext)` - Generate all possible decryptions with scores
- `frequencyAnalysis(text)` - Analyze letter frequencies in text
- `scoreEnglishLikelihood(text)` - Score how English-like a text is (0-1)
- `autoSuggestMapping(cipherFreq)` - Suggest substitution mapping based on frequency

## Quick Start

### Install Dependencies
```bash
npm install
```

### Development
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

### Build for Production
```bash
npm run build
```
The production build will be in the `dist/` directory.

### Preview Production Build
```bash
npm run preview
```

## Deployment

The application is a static site that can be deployed to any static hosting service:

- **Vercel**: `vercel deploy`
- **Netlify**: Drag `dist/` folder to Netlify
- **GitHub Pages**: Deploy `dist/` folder
- **Any static server**: Serve the `dist/` directory

## User Guide

### Caesar Cipher Lab
1. Enter plaintext or ciphertext in the input field
2. Adjust the shift key using the slider (1-25)
3. Select Encrypt or Decrypt mode
4. Click "Start Simulation" to see animated letter transformations
5. Use playback controls to pause, step through, or adjust animation speed
6. Toggle "Show math" to see the modular arithmetic

**Example**:
- Input: `HELLO`
- Key: `3`
- Mode: Encrypt
- Output: `KHOOR`

### Brute-Force Attack Lab
1. Enter ciphertext (or use output from Caesar lab)
2. Click "Start Attack" to test all 25 possible keys
3. Watch as candidates appear, ranked by confidence
4. Common English words are highlighted in yellow
5. Click "Accept" on any candidate to select it as the solution

**Example**:
- Input: `KHOOR`
- Top result: Key 23 → `HELLO` (High confidence)

### Frequency Analysis Lab
1. Enter ciphertext in the text area
2. Click "Auto-Suggest" for an initial frequency-based mapping
3. Drag cipher letters (blue) onto English letters (green) to create custom mappings
4. Watch the decoded preview update in real-time
5. Remove mappings by clicking the X button
6. Monitor the English-likeness score

**Example**:
- Input: `XLI UYMGO FVSAR JSB`
- Auto-suggest maps `X→T`, `L→H`, `I→E`
- Result: `THE QUICK BROWN FOX`

## Accessibility Features

- **ARIA labels** on all interactive elements
- **Keyboard navigation** support
- **High-contrast colors** following WCAG guidelines
- **Semantic HTML** structure
- **Screen reader friendly** text alternatives
- **Focus indicators** for all interactive elements

## Technology Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Lucide React** - Icons
- **Vitest** - Testing framework

## Project Structure

```
├── src/
│   ├── components/
│   │   ├── CaesarLab.tsx       # Caesar cipher lab component
│   │   ├── BruteForceLab.tsx   # Brute-force attack lab
│   │   ├── FrequencyLab.tsx    # Frequency analysis lab
│   │   └── ExportModal.tsx     # Export functionality
│   ├── utils/
│   │   ├── crypto.ts           # Core cryptography functions
│   │   └── crypto.test.ts      # Unit tests (25 tests)
│   ├── App.tsx                 # Main application component
│   ├── main.tsx                # Application entry point
│   └── index.css               # Global styles & CSS variables
├── index.html                  # HTML template
├── package.json                # Dependencies & scripts
├── vite.config.ts              # Vite configuration
├── vitest.config.ts            # Vitest configuration
└── README.md                   # This file
```

## Performance

- Smooth animations for inputs up to 500 characters
- Client-side processing only (no external API calls)
- Optimized rendering with React hooks
- Efficient frequency analysis algorithms

## Privacy & Security

- **100% client-side processing** - no data leaves your browser
- **No external API calls** for cryptographic operations
- **No data storage** - everything is ephemeral
- Educational purposes only - these are classical ciphers, not secure for real use

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Opera 76+

## License

Built for educational purposes. Feel free to use for learning and teaching cryptography concepts.

## Contributing

This is an educational project demonstrating classical cryptography. For improvements or bug reports, please follow standard contribution practices.
