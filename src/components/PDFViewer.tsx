import React, { useState, useEffect } from 'react';
import { getUrl } from 'aws-amplify/storage';
import { Amplify } from 'aws-amplify';
// Make sure to configure Amplify with your aws-exports.js or amplify_outputs.json file
import outputs from '../../amplify_outputs.json'; 
 Amplify.configure(outputs);

interface PDFViewerProps {
  fileKey: string; // The S3 key for the PDF, e.g., 'pdfs/my-document.pdf'
}

const PDFViewer: React.FC<PDFViewerProps> = ({ fileKey }) => {
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPdfUrl = async () => {
      try {
        // Generate a pre-signed URL (defaults to a 15-minute expiry)
        const { url } = await getUrl({ key: fileKey });
        setPdfUrl(url.toString());
      } catch (err) {
        console.error("Error fetching PDF URL:", err);
        setError("Failed to load PDF.");
      }
    };

    fetchPdfUrl();
  }, [fileKey]);

  if (error) {
    return <div>{error}</div>;
  }

  if (!pdfUrl) {
    return <div>Loading PDF...</div>;
  }

  return (
    <div>
      <h3>Viewing Document: {fileKey}</h3>
      {/* Use an iframe to embed the PDF directly in the browser */}
      <iframe src={pdfUrl} title="PDF Viewer" width="100%" height="600px" style={{ border: 'none' }} />
      {/* Optionally, provide a direct download link */}
      <a href={pdfUrl} target="_blank" rel="noopener noreferrer" download>
        Download PDF
      </a>
    </div>
  );
};

export default PDFViewer;
