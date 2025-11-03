import { Download, X } from 'lucide-react';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: string;
  labName: string;
}

export default function ExportModal({ isOpen, onClose, content, labName }: ExportModalProps) {
  if (!isOpen) return null;

  const handleDownloadText = () => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cryptolabs-${labName.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadPNG = async () => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = 800;
    canvas.height = 400;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#2c3e50';
    ctx.font = 'bold 24px Arial';
    ctx.fillText(`CryptoLabs - ${labName}`, 20, 40);

    ctx.fillStyle = '#34495e';
    ctx.font = '16px monospace';

    const lines = content.split('\n');
    let y = 80;
    lines.forEach(line => {
      if (y > canvas.height - 40) return;
      ctx.fillText(line.substring(0, 80), 20, y);
      y += 25;
    });

    ctx.fillStyle = '#7f8c8d';
    ctx.font = '12px Arial';
    ctx.fillText(`Generated on ${new Date().toLocaleString()}`, 20, canvas.height - 20);

    canvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cryptolabs-${labName.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="export-title"
        aria-modal="true"
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 id="export-title" className="text-lg font-semibold text-[var(--color-text)]">Export Results</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded transition-colors"
            aria-label="Close export modal"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-[var(--color-text)] mb-2">Preview</label>
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200 max-h-60 overflow-y-auto font-mono text-sm text-[var(--color-text)]">
              {content}
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleDownloadText}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-[var(--color-primary)] text-white rounded-md hover:bg-[var(--color-primary-hover)] transition-colors"
            >
              <Download size={18} />
              Download as Text
            </button>
            <button
              onClick={handleDownloadPNG}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-[var(--color-secondary)] text-white rounded-md hover:bg-[#27ae60] transition-colors"
            >
              <Download size={18} />
              Download as PNG
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
