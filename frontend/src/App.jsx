import { useState } from 'react';

export default function App() {
  const [notes, setNotes] = useState('');
  const [indexedChunks, setIndexedChunks] = useState([]);
  const [status, setStatus] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [sources, setSources] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleUpload = async () => {
    setLoading(true);
    setStatus('Processing embeddings...');
    try {
      const res = await fetch('/api/upload-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: notes }),
      });
      const data = await res.json();
      if (res.ok) {
        setIndexedChunks(data.chunks || []);
        setStatus(data.message);
      } else {
        setStatus(data.error || 'Failed to process notes');
      }
    } catch  {
      setStatus('Network error while indexing notes.');
    }
    setLoading(false);
  };

  const handleAsk = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, chunks: indexedChunks }),
      });
      const data = await res.json();
      setAnswer(data.answer || data.error);
      setSources(data.sources || []);
    } catch  {
      setAnswer('Network error while fetching answer.');
    }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: '700px', margin: '40px auto', fontFamily: 'sans-serif', padding: '0 20px' }}>
      <h2>Smart AI summarizer </h2>
      
      {/* Step 1: Notes Input */}
      <div>
        <h4>1. Paste Your Notes , paragrahps , Document Text:</h4>
        <textarea
          rows="6"
          style={{ width: '100%', padding: '10px' }}
          placeholder="Paste paragraphs here (separate by new lines)..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <button onClick={handleUpload} disabled={loading} style={{ marginTop: '10px', padding: '8px 16px' }}>
          Index Notes
        </button>
        {status && (
          <p style={{ color: status.includes('Successfully') ? 'green' : 'red' }}>
            {status}
          </p>
        )}
      </div>

      <hr style={{ margin: '30px 0' }} />

      {/* Step 2: Ask Question */}
      <div>
        <h4>2. Ask a Question from Your Notes:</h4>
        <input
          type="text"
          style={{ width: '75%', padding: '10px' }}
          placeholder="Ask something..."
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button onClick={handleAsk} disabled={loading} style={{ padding: '10px 16px', marginLeft: '10px' }}>
          Ask AI
        </button>
      </div>

      {/* Answer Display */}
      {answer && (
        <div style={{ marginTop: '20px', background: '#f4f4f4', color: '#111', padding: '15px', borderRadius: '8px' }}>
          <h4>Answer:</h4>
          <p>{answer}</p>
          {sources.length > 0 && (
            <small style={{ color: '#555' }}>
              <strong>Matched Source Chunk:</strong> {sources[0].text} (Similarity: {sources[0].score.toFixed(2)})
            </small>
          )}
        </div>
      )}
    </div>
  );
}
