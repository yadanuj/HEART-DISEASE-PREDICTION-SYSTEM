import React, { useState } from 'react';
import { Activity, HeartPulse, AlertCircle, CheckCircle2, ChevronRight, Loader2 } from 'lucide-react';
import './index.css';

const DEFAULT_FORM_STATE = {
  age: 45,
  male: 1,
  education: 1,
  currentSmoker: 0,
  cigsPerDay: 0,
  BPMeds: 0,
  prevalentStroke: 0,
  prevalentHyp: 0,
  diabetes: 0,
  totChol: 200,
  sysBP: 120,
  diaBP: 80,
  BMI: 25.0,
  heartRate: 75,
  glucose: 80
};

function App() {
  const [formData, setFormData] = useState(DEFAULT_FORM_STATE);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : parseInt(value, 10)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('http://localhost:5000/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch prediction from server');
      }

      const data = await response.json();
      if (data.error) throw new Error(data.error);
      
      setResult(data);
    } catch (err) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const getRiskColor = (level) => {
    if (level === 'Low Risk') return 'var(--risk-low)';
    if (level === 'Medium Risk') return 'var(--risk-medium)';
    return 'var(--risk-high)';
  };

  return (
    <>
      <header style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
          <div style={{ 
            background: 'linear-gradient(135deg, var(--accent-blue), var(--accent-teal))',
            padding: '0.75rem',
            borderRadius: '12px',
            display: 'flex'
          }}>
            <HeartPulse size={32} color="white" />
          </div>
          <h1 style={{ fontSize: '2.5rem' }} className="text-gradient">CardioRisk AI</h1>
        </div>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
          Predict your 10-year risk of developing coronary heart disease using our advanced machine learning model.
        </p>
      </header>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'flex-start' }}>
        {/* Form Section */}
        <div className="glass-panel" style={{ flex: '1 1 60%', minWidth: '300px' }}>
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Activity size={24} className="text-gradient" />
            Patient Clinical Profile
          </h2>
          
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label>Age (Years)</label>
                <input type="number" name="age" className="form-control" value={formData.age} onChange={handleChange} required min="20" max="100" />
              </div>
              <div className="form-group">
                <label>Biological Sex</label>
                <select name="male" className="form-control" value={formData.male} onChange={handleChange}>
                  <option value={1}>Male</option>
                  <option value={0}>Female</option>
                </select>
              </div>
              <div className="form-group">
                <label>Education Level</label>
                <select name="education" className="form-control" value={formData.education} onChange={handleChange}>
                  <option value={1}>Some High School</option>
                  <option value={2}>High School / GED</option>
                  <option value={3}>Some College / Vocational</option>
                  <option value={4}>College Degree</option>
                </select>
              </div>

              <div className="form-group">
                <label>Current Smoker</label>
                <select name="currentSmoker" className="form-control" value={formData.currentSmoker} onChange={handleChange}>
                  <option value={1}>Yes</option>
                  <option value={0}>No</option>
                </select>
              </div>
              <div className="form-group">
                <label>Cigarettes Per Day</label>
                <input type="number" name="cigsPerDay" className="form-control" value={formData.cigsPerDay} onChange={handleChange} min="0" disabled={formData.currentSmoker === 0} />
              </div>

              <div className="form-group">
                <label>Blood Pressure Meds</label>
                <select name="BPMeds" className="form-control" value={formData.BPMeds} onChange={handleChange}>
                  <option value={1}>Yes</option>
                  <option value={0}>No</option>
                </select>
              </div>
              <div className="form-group">
                <label>History of Stroke</label>
                <select name="prevalentStroke" className="form-control" value={formData.prevalentStroke} onChange={handleChange}>
                  <option value={1}>Yes</option>
                  <option value={0}>No</option>
                </select>
              </div>
              <div className="form-group">
                <label>Hypertension</label>
                <select name="prevalentHyp" className="form-control" value={formData.prevalentHyp} onChange={handleChange}>
                  <option value={1}>Yes</option>
                  <option value={0}>No</option>
                </select>
              </div>
              <div className="form-group">
                <label>Diabetes</label>
                <select name="diabetes" className="form-control" value={formData.diabetes} onChange={handleChange}>
                  <option value={1}>Yes</option>
                  <option value={0}>No</option>
                </select>
              </div>

              <div className="form-group">
                <label>Total Cholesterol (mg/dL)</label>
                <input type="number" name="totChol" className="form-control" value={formData.totChol} onChange={handleChange} min="100" max="600" />
              </div>
              <div className="form-group">
                <label>Systolic BP (mmHg)</label>
                <input type="number" name="sysBP" className="form-control" value={formData.sysBP} onChange={handleChange} min="80" max="300" />
              </div>
              <div className="form-group">
                <label>Diastolic BP (mmHg)</label>
                <input type="number" name="diaBP" className="form-control" value={formData.diaBP} onChange={handleChange} min="40" max="200" />
              </div>
              
              <div className="form-group">
                <label>BMI</label>
                <input type="number" name="BMI" className="form-control" value={formData.BMI} onChange={handleChange} step="0.1" min="15" max="60" />
              </div>
              <div className="form-group">
                <label>Heart Rate (BPM)</label>
                <input type="number" name="heartRate" className="form-control" value={formData.heartRate} onChange={handleChange} min="40" max="200" />
              </div>
              <div className="form-group">
                <label>Glucose (mg/dL)</label>
                <input type="number" name="glucose" className="form-control" value={formData.glucose} onChange={handleChange} min="40" max="400" />
              </div>
            </div>

            {error && (
              <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', borderLeft: '4px solid var(--risk-high)', borderRadius: '4px' }}>
                <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--risk-high)', margin: 0 }}>
                  <AlertCircle size={20} />
                  {error}
                </p>
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 size={20} className="spinner" />
                  Analyzing Patient Data...
                </>
              ) : (
                <>
                  Analyze Risk Profile
                  <ChevronRight size={20} />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results Section */}
        <div style={{ flex: '1 1 35%', minWidth: '300px', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {result ? (
            <div className="glass-panel fade-in">
              <h2 style={{ marginBottom: '1.5rem' }}>Prediction Results</h2>
              
              <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
                <div style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  10-Year CHD Risk Level
                </div>
                <div style={{ 
                  fontSize: '2.5rem', 
                  fontWeight: '700', 
                  color: getRiskColor(result.risk_level),
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}>
                  {result.risk_level === 'Low Risk' ? <CheckCircle2 size={36} /> : <AlertCircle size={36} />}
                  {result.risk_level}
                </div>
              </div>

              <div style={{ marginTop: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                  <span>Confidence Probability</span>
                  <span style={{ fontWeight: '600' }}>{(result.confidence_probability * 100).toFixed(1)}%</span>
                </div>
                <div className="progress-bg">
                  <div 
                    className="progress-fill" 
                    style={{ 
                      width: `${result.confidence_probability * 100}%`,
                      backgroundColor: getRiskColor(result.risk_level)
                    }}
                  />
                </div>
              </div>

              {result.top_factors_explanation && (
                <div style={{ marginTop: '2rem' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Top Influencing Factors</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {Object.entries(result.top_factors_explanation).map(([factor, influence]) => (
                      <div key={factor} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.05)', padding: '0.75rem', borderRadius: '8px' }}>
                        <span style={{ fontFamily: 'monospace', fontSize: '0.9rem' }}>{factor}</span>
                        <span style={{ fontSize: '0.8rem', padding: '0.2rem 0.5rem', borderRadius: '12px', background: influence > 0 ? 'rgba(239, 68, 68, 0.15)' : 'rgba(16, 185, 129, 0.15)', color: influence > 0 ? 'var(--risk-high)' : 'var(--risk-low)' }}>
                          {influence > 0 ? '↑ Increases Risk' : '↓ Decreases Risk'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {result.lifestyle_suggestions && result.lifestyle_suggestions.length > 0 && (
                <div style={{ marginTop: '2rem' }}>
                  <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>Lifestyle Suggestions</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {result.lifestyle_suggestions.map((suggestion, index) => {
                      const parts = suggestion.split(': ');
                      const title = parts[0];
                      const description = parts.length > 1 ? parts.slice(1).join(': ') : '';
                      return (
                        <div key={index} style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '8px', borderLeft: '4px solid var(--accent-blue)' }}>
                          <div style={{ fontWeight: '600', marginBottom: '0.25rem', color: 'var(--text-primary)' }}>{title}</div>
                          {description && <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>{description}</div>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '300px', opacity: 0.7, textAlign: 'center' }}>
              <Activity size={48} color="var(--text-secondary)" style={{ marginBottom: '1rem', opacity: 0.5 }} />
              <p style={{ color: 'var(--text-secondary)' }}>Fill out the clinical profile and run the analysis to see the risk prediction.</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default App;
