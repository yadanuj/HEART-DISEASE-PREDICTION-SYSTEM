from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import joblib
import os

app = Flask(__name__)
CORS(app)

model_path = r"../heart_disease_outputs_20260420_154621 (1)/heart_disease_random_forest_pipeline.pkl"
pipeline = None
try:
    print(f"Loading model from {model_path}...")
    pipeline = joblib.load(model_path)
    model = pipeline.named_steps['classifier']
    preprocessor = pipeline.named_steps['preprocessor']
    
    transformers = preprocessor.transformers_
    numeric_features = transformers[0][2]
    categorical_features = transformers[1][2]
    feature_names = numeric_features + categorical_features
    
    # Scikit-learn 1.8.0 backward compatibility patch for models trained in 1.6.1
    transformers[0][1].named_steps['imputer']._fill_dtype = 'float64'
    transformers[1][1].named_steps['imputer']._fill_dtype = 'float64'
    
    print("Model loaded successfully.")
except Exception as e:
    print(f"Failed to load model: {e}")

def _add_interaction_features(df):
    interactions = {
        'age_x_sysBP':       ('age', 'sysBP'),
        'age_x_glucose':     ('age', 'glucose'),
        'age_x_currentSmoker': ('age', 'currentSmoker'),
        'sysBP_x_BMI':       ('sysBP', 'BMI'),
        'glucose_x_diabetes':('glucose', 'diabetes'),
        'cigsPerDay_x_sysBP':('cigsPerDay', 'sysBP'),
    }
    df_new = df.copy()
    for new_col, (a, b) in interactions.items():
        if a in df_new.columns and b in df_new.columns:
            df_new[new_col] = pd.to_numeric(df_new[a]) * pd.to_numeric(df_new[b])
    return df_new

@app.route('/predict', methods=['POST'])
def predict():
    if not pipeline:
        return jsonify({'error': 'Model not loaded on server'}), 500
        
    data = request.json
    try:
        # Expected inputs:
        # age, sysBP, glucose, BMI, totChol, cigsPerDay, heartRate, diaBP
        # male, education, currentSmoker, BPMeds, prevalentStroke, prevalentHyp, diabetes
        
        df = pd.DataFrame([data])
        
        # Convert types just to be safe
        for col in df.columns:
            df[col] = pd.to_numeric(df[col], errors='ignore')
            
        # Add required interaction features
        df = _add_interaction_features(df)
        
        prob = pipeline.predict_proba(df)[0][1]
        
        pred = 1 if prob >= 0.5 else 0
        if prob < 0.30:
            risk_level = "Low Risk"
        elif prob < 0.60:
            risk_level = "Medium Risk"
        else:
            risk_level = "High Risk"
            
        X_transformed = preprocessor.transform(df)
        importances = model.feature_importances_
        proxy_influence = importances * X_transformed[0]
        user_shap_dict = dict(zip(feature_names, proxy_influence))
        top_factors = dict(sorted(user_shap_dict.items(), key=lambda item: abs(item[1]), reverse=True)[:4])
        
        # Convert numpy types to native Python types for JSON
        top_factors_clean = {str(k): float(v) for k, v in top_factors.items()}
        
        suggestions = []
        if data.get('currentSmoker', 0) == 1 or data.get('cigsPerDay', 0) > 0:
            suggestions.append("Quit Smoking: Consider a smoking cessation program. Quitting smoking rapidly drops your heart disease risk.")
        if data.get('sysBP', 0) >= 130 or data.get('diaBP', 0) >= 80:
            suggestions.append("Manage Blood Pressure: Reduce sodium intake, exercise regularly, and consult a doctor to keep blood pressure in a healthy range.")
        if data.get('BMI', 0) >= 25:
            suggestions.append("Weight Management: Aim for a balanced diet and regular physical activity to reach or maintain a healthy BMI.")
        if data.get('totChol', 0) >= 200:
            suggestions.append("Improve Cholesterol: Focus on a diet low in saturated fats and high in fiber. Consider more plant-based foods.")
        if data.get('glucose', 0) >= 100 or data.get('diabetes', 0) == 1:
            suggestions.append("Control Blood Sugar: Monitor your sugar intake, avoid sugary drinks, and eat whole, unprocessed foods.")
            
        if not suggestions:
            if risk_level in ["Medium Risk", "High Risk"]:
                suggestions.append("General Health: Focus on 150 minutes of moderate exercise per week, a heart-healthy diet, and regular medical checkups.")
            else:
                suggestions.append("Keep it up: Continue maintaining a healthy lifestyle with balanced nutrition and regular exercise.")
        
        return jsonify({
            'prediction_class': int(pred),
            'confidence_probability': float(prob),
            'risk_level': risk_level,
            'top_factors_explanation': top_factors_clean,
            'lifestyle_suggestions': suggestions
        })
    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5000)
