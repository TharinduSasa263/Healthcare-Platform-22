import React, { useState } from 'react';
import axios from 'axios';

const SymptomChecker = () => {
  const [symptoms, setSymptoms] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const loggedUser = JSON.parse(localStorage.getItem("user") || "{}");

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:5004/api/symptoms/analyze', { 
        symptoms: symptoms,
        
        userId: loggedUser?.id || "guest_id", 
        userName: loggedUser?.fullName || "Guest User"
    });

        console.log("AI DATA RECEIVED:", response.data);

      setResult(response.data);
    } catch (err) {
      alert("AI Service is currently offline.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ai-container" style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>🩺 AI Symptom Assistant</h2>
        <p style={styles.subtitle}>Enter your symptoms below for preliminary guidance.</p>
        
        <form onSubmit={handleAnalyze}>
          <textarea
            style={styles.textarea}
            placeholder="Describe your symptoms... (e.g., I have a persistent headache and nausea for 2 days)"
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            required
          />
          <button type="submit" disabled={loading} style={loading ? styles.btnDisabled : styles.btn}>
            {loading ? "Analyzing..." : "Analyze Symptoms"}
          </button>
        </form>

        {result && (
          <div style={styles.results}>
            <div style={{...styles.urgency, backgroundColor: result.urgency === 'High' ? '#ffebee' : '#e3f2fd'}}>
              <strong>Urgency Level:</strong> {result.urgency}
            </div>
            
            <h4 style={{ fontWeight: 'bold', color: '#2c3e50', paddingBottom: '4px', textAlign: 'justify' }}>Suggestions:</h4>
            <p>{result.suggestions}</p><br />
            
            <h4 style={{ fontWeight: 'bold', color: '#2c3e50', paddingBottom: '10px' }}>Recommended Doctor Specialties:</h4>
            <div style={styles.badgeContainer}>
              {result.specialties?.map((spec, i) => (
                <span key={i} style={styles.badge}>{spec}</span>
              ))}
            </div>
            
            <p style={styles.disclaimer}>
              ⚠️ Disclaimer: This is an AI-generated suggestion, not a diagnosis. 
              In case of emergency, call local medical services immediately.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: { padding: '50px 20px', minHeight: '100vh', backgroundColor: '#f0f2f5' },
  card: { maxWidth: '700px', margin: '0 auto', background: '#fff', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' },
  title: { color: '#2c3e50', marginBottom: '10px' },
  subtitle: { color: '#7f8c8d', marginBottom: '20px' },
  textarea: { width: '100%', height: '120px', padding: '15px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '16px', marginBottom: '15px', outline: 'none' },
  btn: { width: '100%', padding: '12px', backgroundColor: '#3498db', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold' },
  btnDisabled: { width: '100%', padding: '12px', backgroundColor: '#bdc3c7', color: '#fff', border: 'none', borderRadius: '8px' },
  results: { marginTop: '30px', borderTop: '2px solid #eee', paddingTop: '20px' },
  urgency: { padding: '10px', borderRadius: '5px', marginBottom: '15px', color: '#d32f2f' },
  badgeContainer: { display: 'flex', gap: '10px', flexWrap: 'wrap' },
  badge: { backgroundColor: '#e8f4fd', color: '#1976d2', padding: '5px 12px', borderRadius: '20px', fontSize: '14px', fontWeight: '500' },
  disclaimer: { marginTop: '20px', fontSize: '12px', color: '#95a5a6', fontStyle: 'italic' }
};

export default SymptomChecker;