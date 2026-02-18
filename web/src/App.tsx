import { useState, ChangeEvent } from 'react';
import './App.css';
import init, { rotate_pdf, split_pdf } from 'phoenix_core';

function App() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [processedPdfUrl, setProcessedPdfUrl] = useState<string | null>(null);
  const [rotationDegrees, setRotationDegrees] = useState<number>(90);
  const [splitPage, setSplitPage] = useState<number>(1);
  const [error, setError] = useState<string | null>(null);

  useState(() => {
    init().catch(e => {
      console.error("Error initializing WASM:", e);
      setError(`Failed to initialize WASM: ${e.message || e}`);
    });
  });

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setSelectedFile(event.target.files[0]);
      setProcessedPdfUrl(null);
      setError(null);
    }
  };

  const processFile = async (operation: 'rotate' | 'split') => {
    if (!selectedFile) {
      setError("Please select a PDF file first.");
      return;
    }
    setError(null);
    setProcessedPdfUrl(null);

    try {
      const arrayBuffer = await selectedFile.arrayBuffer();
      const pdfBytes = new Uint8Array(arrayBuffer);
      let resultBytes: Uint8Array | Uint8Array[] | null = null;

      if (operation === 'rotate') {
        resultBytes = rotate_pdf(pdfBytes, rotationDegrees);
      } else if (operation === 'split') {
        const [part1, part2] = split_pdf(pdfBytes, splitPage);
        // For simplicity, let's just make the first part downloadable for now
        // TODO: Implement UI for handling multiple split parts
        resultBytes = part1;
      }

      if (resultBytes) {
        // If resultBytes is an array (from split), take the first part for download
        const bytesToDownload = Array.isArray(resultBytes) ? resultBytes[0] : resultBytes;
        const blob = new Blob([bytesToDownload], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        setProcessedPdfUrl(url);
      } else {
        setError("No result from PDF operation.");
      }
    } catch (e: any) {
      console.error(`Error during PDF ${operation}:`, e);
      setError(`Failed to ${operation} PDF: ${e.message || e}`);
    }
  };

  return (
    <div className="App">
      <h1>Phoenix PDF</h1>

      <div className="file-input-section">
        <input type="file" accept=".pdf" onChange={handleFileChange} />
        {selectedFile && <p>Selected file: {selectedFile.name}</p>}
      </div>

      {selectedFile && (
        <div className="operations-section">
          <h2>Operations</h2>

          <div className="operation-group">
            <h3>Rotate PDF</h3>
            <input
              type="number"
              value={rotationDegrees}
              onChange={(e) => setRotationDegrees(parseInt(e.target.value) || 0)}
              step="90"
              min="0"
              max="270"
            />
            <button onClick={() => processFile('rotate')}>Rotate</button>
          </div>

          <div className="operation-group">
            <h3>Split PDF</h3>
            <input
              type="number"
              value={splitPage}
              onChange={(e) => setSplitPage(parseInt(e.target.value) || 1)}
              min="1"
            />
            <button onClick={() => processFile('split')}>Split</button>
          </div>
        </div>
      )}

      {error && <p className="error">Error: {error}</p>}

      {processedPdfUrl && (
        <div className="download-section">
          <h2>Result</h2>
          <a href={processedPdfUrl} download="processed.pdf">
            Download Processed PDF
          </a>
        </div>
      )}
    </div>
  );
}

export default App;

