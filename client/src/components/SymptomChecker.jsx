import React, { useState } from 'react';
import axios from 'axios';

const SymptomChecker = () => {
  const [text, setText] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCheck = async () => {
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5004/api/symptoms/analyze', { symptoms: text });
      setData(res.data);
    } catch (err) {
      alert("Error connecting to AI service");
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: '40px', maxWidth: '800px', margin: 'auto', fontFamily: 'Arial' }}>
      <h1>AI Symptom Checker</h1>
      <textarea 
        style={{ width: '100%', height: '100px', padding: '10px', borderRadius: '5px' }}
        placeholder="Describe your symptoms (e.g. I have a sharp pain in my knee)..."
        onChange={(e) => setText(e.target.value)}
      />
      <br />
      <button 
        onClick={handleCheck}
        disabled={loading}
        style={{ marginTop: '10px', padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
      >
        {loading ? "Analyzing..." : "Analyze Symptoms"}
      </button>

      {data && (
        <div style={{ marginTop: '30px', padding: '20px', background: '#f4f4f4', borderRadius: '10px' }}>
            <h3>Suggestions:</h3>
            <p>{data.suggestions || "No suggestions provided."}</p>
            
            <h3>Recommended Specialties:</h3>
            <ul>
            {/* Use Optional Chaining (?.) and fallback to empty array ([]) */}
            {(data.specialties || []).map((s, i) => (
                <li key={i}><strong>{s}</strong></li>
            ))}
            </ul>
            
            {(!data.specialties || data.specialties.length === 0) && <p>No specific specialties recommended.</p>}
            
            <small style={{ color: 'red' }}>Disclaimer: This is not a medical diagnosis.</small>
        </div>
        )}
    </div>
  );
};

export default SymptomChecker;