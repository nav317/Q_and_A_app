'use client';

import { useState } from 'react';

export default function RAGDashboard() {
  const [file, setFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [query, setQuery] = useState<string>('');
  const [answer, setAnswer] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleUpload = async () => {
    if (!file) return;
    setUploadStatus('Processing PDF...');
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('http://localhost:8000/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok) {
        setUploadStatus(`Successfully indexed ${data.chunks_indexed} chunks from ${data.filename}`);
      } else {
        setUploadStatus(`Error: ${data.detail}`);
      }
    } catch (err) {
      setUploadStatus('Failed to upload file.');
    }
  };

  const handleQuery = async () => {
    if (!query) return;
    setLoading(true);
    setAnswer('');

    try {
      const res = await fetch('http://localhost:8000/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      setAnswer(data.answer || data.detail);
    } catch (err) {
      setAnswer('Failed to fetch response.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-8">
      <h1 className="text-2xl font-bold">PDF Question Answering</h1>
      
      {/* File Upload Section */}
      <div className="p-4 border rounded-lg bg-gray-50 space-y-3">
        <h2 className="font-semibold text-lg">1. Upload PDF</h2>
        <div className="flex gap-3">
          <input 
            type="file" 
            accept=".pdf" 
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-blue-50 file:text-blue-700"
          />
          <button 
            onClick={handleUpload}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            disabled={!file}
          >
            Upload
          </button>
        </div>
        {uploadStatus && <p className="text-sm text-gray-600">{uploadStatus}</p>}
      </div>

      {/* Query Section */}
      <div className="p-4 border rounded-lg bg-gray-50 space-y-3">
        <h2 className="font-semibold text-lg">2. Ask Questions</h2>
        <div className="flex gap-3">
          <input 
            type="text" 
            value={query} 
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What does the document say about..."
            className="flex-1 p-2 border rounded-md"
          />
          <button 
            onClick={handleQuery}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
            disabled={loading || !query}
          >
            {loading ? 'Searching...' : 'Ask'}
          </button>
        </div>

        {answer && (
          <div className="mt-4 p-4 bg-white border rounded-md">
            <h3 className="font-semibold mb-1">Answer:</h3>
            <p className="whitespace-pre-wrap text-gray-800">{answer}</p>
          </div>
        )}
      </div>
    </div>
  );
}