# ThyroVision Setup & Testing Guide

## 🚀 Quick Start

### Prerequisites

- Python 3.8+
- Node.js 16+
- pip and npm
- Groq API Key

### Backend Setup

1. **Navigate to backend directory:**
```bash
cd backend
```

2. **Install dependencies:**
```bash
pip install -r requirements.txt
```

3. **Set up environment variables:**
```bash
cp .env.example .env
```

Edit `.env` and add your Groq API key:
```
GROQ_API_KEY=your_groq_api_key_here
CORS_ORIGINS=http://localhost:5173
```

4. **Verify ML models exist:**
```bash
ls models/
# Should show:
# - thyroid_model.pkl (hypothyroid binary model)
# - thyroid_lightgbm.pkl (general multi-class model)
# - label_encoder.pkl (label encoder)
```

5. **Start the backend server:**
```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at: `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory:**
```bash
cd frontend
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start the development server:**
```bash
npm run dev
```

Frontend will be available at: `http://localhost:5173`

---

## 🧪 Testing the Hybrid ML System

### Test 1: Hypothyroid-Focused Symptom Analysis

**Objective:** Test the hypothyroid binary classifier

**Steps:**
1. Navigate to Symptom Checker
2. Enter patient info (optional):
   - Age: 35
   - Gender: Female
3. Select hypothyroid-specific symptoms:
   - ✅ Fatigue / Low Energy (Severe)
   - ✅ Unexplained Weight Gain (Moderate)
   - ✅ Cold Intolerance (Moderate)
   - ✅ Dry Skin / Brittle Nails (Mild)
   - ✅ Hair Fall / Thinning (Moderate)
4. Click "Analyze with AI"

**Expected Results:**
- Loading animation shows 3 stages
- Model used: "Hypothyroid Binary Classifier"
- Model accuracy: 97%
- Condition: Hypothyroidism
- Confidence: 85-95%
- Risk level: Moderate or Severe
- ML prediction card visible
- Hybrid AI badge shown

**Verification:**
```bash
# Check backend logs for:
# - Model selection: "hypothyroid"
# - Confidence score
# - ML prediction details
```

### Test 2: General Thyroid Symptom Analysis

**Objective:** Test the general multi-class classifier

**Steps:**
1. Navigate to Symptom Checker
2. Select mixed symptoms:
   - ✅ Anxiety / Nervousness (Severe)
   - ✅ Heart Palpitations (Moderate)
   - ✅ Heat Intolerance (Moderate)
   - ✅ Weight Loss (Mild)
3. Click "Analyze with AI"

**Expected Results:**
- Model used: "General Thyroid Multi-Class Classifier"
- Model accuracy: 68-73%
- Condition: Hyperthyroidism or other
- Confidence: 60-80%
- Alternative predictions shown
- Hybrid analysis badge

### Test 3: Blood Report Analysis

**Objective:** Test ML integration with blood reports

**Steps:**
1. Navigate to Blood Report Analyzer
2. Upload a sample thyroid blood report (PDF or image)
3. Click "Analyze Blood Report with AI"

**Expected Results:**
- OCR extraction successful
- Model used: "General Thyroid Multi-Class Classifier"
- Blood markers table populated
- ML prediction card visible
- Confidence score displayed
- Risk assessment provided

**Sample Blood Values to Test:**

**Hypothyroid Case:**
- TSH: 8.5 mIU/L (High)
- Free T4: 0.6 ng/dL (Low)
- Free T3: 2.0 pg/mL (Low)

**Hyperthyroid Case:**
- TSH: 0.1 mIU/L (Low)
- Free T4: 2.5 ng/dL (High)
- Free T3: 5.0 pg/mL (High)

### Test 4: PDF Export with ML Data

**Objective:** Verify ML predictions in PDF reports

**Steps:**
1. Complete any analysis (symptoms or blood report)
2. Click "Download PDF"
3. Open the generated PDF

**Expected Results:**
- PDF contains "Machine Learning Prediction" section
- Shows ML model name
- Displays model accuracy
- Includes ML confidence score
- Contains hybrid analysis note
- All sections properly formatted

### Test 5: Loading Animation

**Objective:** Test the new PredictionProgress component

**Steps:**
1. Start any analysis
2. Observe the loading modal

**Expected Results:**
- Modal appears with blur backdrop
- Shows 3 stages:
  1. Analyzing (Brain icon, blue)
  2. ML Prediction (CPU icon, purple)
  3. AI Explanation (Sparkles icon, green)
- Animated pulse rings
- Progress dots animation
- Stage indicator at bottom
- Smooth transitions

### Test 6: Model Routing Logic

**Objective:** Verify intelligent model selection

**Test Cases:**

| Symptoms | Expected Model | Reason |
|----------|---------------|---------|
| Fatigue, Weight Gain, Cold Intolerance, Dry Skin | Hypothyroid | 100% hypothyroid symptoms |
| Anxiety, Palpitations, Heat Intolerance | General | Mixed symptoms |
| Fatigue, Anxiety, Weight Loss | General | <60% hypothyroid |
| All hypothyroid symptoms | Hypothyroid | Focused profile |

**Verification:**
Check the ML prediction card in results to see which model was used.

---

## 🔍 API Testing

### Using cURL

**Test Symptom Analysis:**
```bash
curl -X POST http://localhost:8000/api/analyze/symptoms \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "test_user",
    "symptoms": [
      {"name": "Fatigue", "severity": "severe"},
      {"name": "Weight Gain", "severity": "moderate"},
      {"name": "Cold Intolerance", "severity": "moderate"}
    ],
    "age": 35,
    "gender": "female"
  }'
```

**Expected Response:**
```json
{
  "entry_id": "...",
  "result": {
    "condition": "hypothyroidism",
    "risk_level": "Moderate",
    "confidence": 92.5,
    "ml_prediction": {
      "condition": "hypothyroidism",
      "confidence": 92.5,
      "model_used": "Hypothyroid Binary Classifier",
      "model_accuracy": 0.97
    },
    "hybrid_analysis": true,
    ...
  }
}
```

### Using Python

```python
import requests

# Test symptom analysis
response = requests.post(
    'http://localhost:8000/api/analyze/symptoms',
    json={
        'user_id': 'test_user',
        'symptoms': [
            {'name': 'Fatigue', 'severity': 'severe'},
            {'name': 'Weight Gain', 'severity': 'moderate'},
            {'name': 'Cold Intolerance', 'severity': 'moderate'}
        ],
        'age': 35,
        'gender': 'female'
    }
)

result = response.json()
print(f"Condition: {result['result']['condition']}")
print(f"Confidence: {result['result']['confidence']}%")
print(f"Model: {result['result']['ml_prediction']['model_used']}")
```

---

## 🐛 Troubleshooting

### Issue: Models not loading

**Error:** `FileNotFoundError: Model file not found`

**Solution:**
1. Verify models exist in `backend/models/`
2. Check file names match exactly:
   - `thyroid_model.pkl`
   - `thyroid_lightgbm.pkl`
   - `label_encoder.pkl`
3. Ensure models are not corrupted

### Issue: ML prediction fails

**Error:** `RuntimeError: Hypothyroid prediction failed`

**Solution:**
1. Check model compatibility with scikit-learn version
2. Verify input feature format
3. Check backend logs for detailed error
4. System falls back to AI-only analysis

### Issue: Groq API errors

**Error:** `GROQ_API_KEY environment variable is not set`

**Solution:**
1. Verify `.env` file exists in backend directory
2. Check API key is valid
3. Restart backend server after adding key

### Issue: Frontend not showing ML predictions

**Problem:** ML prediction card not visible

**Solution:**
1. Check browser console for errors
2. Verify API response includes `ml_prediction` field
3. Check `hybrid_analysis` flag is true
4. Clear browser cache and reload

### Issue: Loading animation not working

**Problem:** Old loading overlay shows instead

**Solution:**
1. Clear browser cache
2. Check `PredictionProgress` component is imported
3. Verify `loadingStage` state is being updated
4. Check for JavaScript errors in console

---

## 📊 Performance Benchmarks

### Expected Response Times

| Operation | Expected Time | Notes |
|-----------|--------------|-------|
| Symptom Analysis | 2-4 seconds | Includes ML + AI |
| Blood Report OCR | 3-6 seconds | Depends on image size |
| Blood Report Analysis | 4-7 seconds | OCR + ML + AI |
| PDF Generation | 1-2 seconds | Local generation |
| Model Loading | <1 second | Cached after first load |

### Memory Usage

| Component | Memory | Notes |
|-----------|--------|-------|
| Hypothyroid Model | ~5 MB | Small binary model |
| General Model | ~15 MB | LightGBM model |
| Label Encoder | <1 MB | Minimal |
| Total ML Models | ~20 MB | Loaded once, cached |

---

## ✅ Validation Checklist

Before deployment, verify:

- [ ] Both ML models load successfully
- [ ] Model routing works correctly
- [ ] Hypothyroid model achieves 90%+ confidence on clear cases
- [ ] General model handles mixed symptoms
- [ ] Blood report analysis works with sample reports
- [ ] PDF exports include ML predictions
- [ ] Loading animations display correctly
- [ ] Error handling works (try invalid inputs)
- [ ] API endpoints respond within expected time
- [ ] Frontend displays all ML information
- [ ] Dark mode works properly
- [ ] Mobile responsive design works
- [ ] History saves ML predictions
- [ ] Disclaimer is always visible

---

## 🎯 Success Criteria

### Functional Requirements
✅ ML models integrate seamlessly
✅ Intelligent model routing works
✅ Predictions are accurate and fast
✅ UI displays ML information clearly
✅ PDF reports include ML data
✅ Error handling is robust

### Non-Functional Requirements
✅ Response time < 5 seconds
✅ Models load in < 1 second
✅ UI is intuitive and beautiful
✅ System handles failures gracefully
✅ Code is well-documented
✅ Architecture is maintainable

---

## 🚀 Deployment Checklist

Before going live:

1. **Backend:**
   - [ ] Set production Groq API key
   - [ ] Configure CORS for production domain
   - [ ] Set up proper logging
   - [ ] Enable rate limiting
   - [ ] Configure error monitoring

2. **Frontend:**
   - [ ] Update API endpoint to production
   - [ ] Build production bundle
   - [ ] Test on multiple browsers
   - [ ] Verify mobile responsiveness
   - [ ] Check accessibility

3. **ML Models:**
   - [ ] Verify model files are included
   - [ ] Test model loading in production
   - [ ] Monitor prediction accuracy
   - [ ] Set up model versioning

4. **Documentation:**
   - [ ] Update README with deployment info
   - [ ] Document API endpoints
   - [ ] Create user guide
   - [ ] Add troubleshooting section

---

## 📞 Support

For issues or questions:
- Check `HYBRID_ML_SYSTEM.md` for technical details
- Review backend logs for errors
- Test with sample data first
- Verify all dependencies are installed

---

**Happy Testing! 🎉**