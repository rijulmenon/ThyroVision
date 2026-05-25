# 🩺 ThyroVision — Hybrid AI Thyroid Health Platform

**ThyroVision** is a cutting-edge full-stack web application that combines **Machine Learning models** with **AI-powered natural language processing** to provide comprehensive thyroid health screening. The platform uses intelligent model routing to deliver highly accurate predictions with human-readable explanations.

> ⚠️ **Medical Disclaimer:** ThyroVision is an AI-assisted early screening tool. It is **not a replacement** for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider.

---

## 🌟 Key Features

| Feature | Description |
|---|---|
| 🤖 **Hybrid ML System** | Combines two specialized ML models (97% & 70% accuracy) with Groq AI explanations |
| 🧠 **Intelligent Routing** | Automatically selects the best model based on symptom profile |
| 🩺 **Symptom Checker** | Multi-step wizard with 14 symptoms, severity rating, ML + AI analysis |
| 🔬 **Blood Report Analyzer** | Upload PDF/image, Llama Vision extracts biomarkers, ML prediction + AI analysis |
| 📊 **Advanced Dashboard** | ML prediction card, confidence metrics, model accuracy, risk assessment |
| 📄 **Enhanced PDF Export** | Includes ML model details, accuracy metrics, hybrid analysis badge |
| 📋 **Smart History** | Stores ML predictions, confidence scores, and full analysis timeline |
| 🎨 **Beautiful UX** | Animated loading stages, dark mode, modern medical dashboard design |

---

## 🚀 What Makes ThyroVision Unique

### Hybrid AI Architecture

```
User Input → ML Model Selection → Prediction → Groq AI Enhancement → Natural Language Explanation
```

**Two Specialized Models:**

1. **Hypothyroid Binary Classifier** (97% accuracy)
   - Focused on hypothyroid detection
   - Used when symptoms match hypothyroid profile
   - Higher reliability for screening

2. **General Thyroid Multi-Class Classifier** (68-73% accuracy)
   - Covers multiple thyroid conditions
   - Used for blood reports and mixed symptoms
   - Broader condition coverage

**Intelligent Model Routing:**
- Analyzes symptom profile automatically
- Routes to the most appropriate model
- Maximizes prediction accuracy
- Provides confidence scores

**AI Enhancement Layer:**
- Groq AI (Llama 3.3 70B) for text analysis
- Llama 3.2 Vision for OCR/image processing
- Natural language explanations
- Personalized recommendations

---

## 🛠️ Tech Stack

### Frontend
- **React 18** + **Vite** - Modern build tooling
- **TailwindCSS** - Utility-first styling
- **Framer Motion** - Smooth animations
- **Lucide Icons** - Beautiful icon set

### Backend
- **FastAPI** (Python 3.10+) - High-performance API
- **scikit-learn** - ML model framework
- **LightGBM** - Gradient boosting
- **joblib** - Model serialization

### AI & ML
- **Groq AI** - Natural language processing
  - Llama 3.3 70B Versatile (text)
  - Llama 3.2 90B Vision (OCR)
- **Custom ML Models** - Thyroid prediction
- **ReportLab** - PDF generation

### Storage
- Local JSON (development)
- MongoDB/Firebase ready (production)

---

## 📁 Project Structure

```
ThyroVision/
├── frontend/                      # React + Vite + Tailwind
│   ├── src/
│   │   ├── pages/                 # Home, SymptomChecker, BloodReport, Dashboard, History
│   │   ├── components/            # ResultsDashboard, PredictionProgress, ConfidenceRing, etc.
│   │   ├── api/                   # API client + thyroApi.js
│   │   └── hooks/                 # useDarkMode, useLocalHistory
│   ├── package.json
│   └── vite.config.js
├── backend/                       # FastAPI
│   ├── main.py
│   ├── ml/                        # 🆕 Machine Learning Module
│   │   ├── __init__.py
│   │   ├── model_utils.py         # Model loading & utilities
│   │   ├── predict_hypothyroid.py # Hypothyroid-specific prediction
│   │   └── predict_general_thyroid.py # General thyroid prediction
│   ├── models/                    # ML Models & Schemas
│   │   ├── thyroid_model.pkl      # 🆕 Hypothyroid binary model (97%)
│   │   ├── thyroid_lightgbm.pkl   # 🆕 General multi-class model (70%)
│   │   ├── label_encoder.pkl      # 🆕 Label encoder
│   │   └── schemas.py             # Pydantic models
│   ├── routes/                    # API endpoints
│   │   ├── symptoms.py            # 🔄 Enhanced with ML
│   │   ├── blood_report.py        # 🔄 Enhanced with ML
│   │   ├── history.py
│   │   └── export_pdf.py
│   ├── services/                  # Business logic
│   │   ├── groq_service.py        # 🔄 Enhanced with ML context
│   │   ├── ocr_service.py
│   │   ├── pdf_service.py         # 🔄 Includes ML predictions
│   │   └── storage_service.py
│   └── requirements.txt           # 🔄 Added ML dependencies
├── .env.example
├── README.md
├── HYBRID_ML_SYSTEM.md            # 🆕 Detailed ML documentation
└── SETUP_AND_TESTING.md           # 🆕 Setup & testing guide
```

---

## 🚀 Quick Start

### Prerequisites

- **Python 3.10+**
- **Node.js 18+**
- **Groq API Key** ([Get one here](https://console.groq.com/))
- ML models (included in `backend/models/`)

### 1. Clone & Configure

```bash
# Clone the repository
git clone <repository-url>
cd ThyroVision

# Copy environment file
cp .env.example .env

# Edit .env and add your Groq API key
GROQ_API_KEY=your_groq_api_key_here
CORS_ORIGINS=http://localhost:5173
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies (includes ML libraries)
pip install -r requirements.txt

# Verify ML models exist
ls models/
# Should show: thyroid_model.pkl, thyroid_lightgbm.pkl, label_encoder.pkl

# Start the FastAPI server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Backend available at:** `http://localhost:8000`
**API docs:** `http://localhost:8000/docs`

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

**Frontend available at:** `http://localhost:5173`

---

## 📚 Documentation

- **[HYBRID_ML_SYSTEM.md](HYBRID_ML_SYSTEM.md)** - Complete ML system documentation
- **[SETUP_AND_TESTING.md](SETUP_AND_TESTING.md)** - Detailed setup & testing guide
- **API Docs** - Available at `/docs` when backend is running

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/analyze/symptoms` | Analyze symptoms, returns risk prediction |
| `POST` | `/api/analyze/blood-report` | Upload blood report file, returns extracted values + prediction |
| `GET` | `/api/history/{userId}` | Get past analyses for a user |
| `DELETE` | `/api/history/{userId}/{entryId}` | Delete a history entry |
| `POST` | `/api/export/pdf` | Generate and download a PDF report |

### Example: Symptom Analysis Request

```json
POST /api/analyze/symptoms
{
  "user_id": "user123",
  "symptoms": [
    { "name": "Fatigue / Low Energy", "severity": "moderate" },
    { "name": "Weight Gain", "severity": "mild" },
    { "name": "Cold Intolerance", "severity": "severe" }
  ],
  "age": 35,
  "gender": "female"
}
```

### Example Response (with ML)

```json
{
  "entry_id": "uuid-here",
  "result": {
    "condition": "hypothyroidism",
    "risk_level": "Moderate",
    "confidence": 92.5,
    "explanation": "Based on the analysis of 5 hypothyroid-related symptoms...",
    "contributing_factors": ["Fatigue / Low Energy (severe)", "Cold Intolerance (moderate)"],
    "recommendations": ["Schedule a TSH blood test", "Consult an endocrinologist", ...],
    "ml_prediction": {
      "condition": "hypothyroidism",
      "confidence": 92.5,
      "model_used": "Hypothyroid Binary Classifier",
      "model_accuracy": 0.97
    },
    "hybrid_analysis": true,
    "disclaimer": "This is an AI-assisted screening tool..."
  }
}
```

---

## Risk Levels

| Level | Color | Meaning |
|---|---|---|
| 🟢 Normal | Green | No significant thyroid concerns detected |
| 🟡 Mild | Yellow | Minor indicators; monitor and retest |
| 🟠 Moderate | Orange | Notable indicators; consult a doctor |
| 🔴 Severe | Red | Strong indicators; seek medical attention |
| ⛔ Urgent | Purple | Critical indicators; seek immediate care |

---

## Blood Biomarkers Analyzed

| Marker | Normal Range | Significance |
|---|---|---|
| TSH | 0.4 – 4.0 mIU/L | Primary thyroid screening test |
| T3 | 80 – 200 ng/dL | Active thyroid hormone |
| T4 | 5.0 – 12.0 µg/dL | Total thyroxine |
| Free T3 | 2.3 – 4.2 pg/mL | Unbound active hormone |
| Free T4 | 0.8 – 1.8 ng/dL | Unbound thyroxine |
| Anti-TPO | < 35 IU/mL | Autoimmune marker |
| Anti-TG | < 115 IU/mL | Autoimmune marker |

---

## 🎯 ML Model Performance

| Model | Type | Accuracy | Best For | Dataset |
|-------|------|----------|----------|---------|
| Hypothyroid Classifier | Binary | **97%** | Focused hypothyroid screening | hypothyroid.data |
| General Thyroid Classifier | Multi-class | **68-73%** | Comprehensive screening | thyroid0387.data |

### When Each Model is Used

**Hypothyroid Model:**
- 60%+ symptoms match hypothyroid profile
- Symptoms: fatigue, weight gain, cold intolerance, dry skin, hair loss, etc.
- Higher accuracy for focused detection

**General Model:**
- Blood report analysis
- Mixed or unclear symptom profiles
- Broader condition coverage needed

---

## 🎨 UI Features

### Loading Animation
- **3-stage progress indicator:**
  1. 🧠 Analyzing symptoms/report
  2. 🤖 ML model prediction
  3. ✨ AI explanation generation
- Animated icons and pulse effects
- Stage-by-stage visualization

### Results Dashboard
- **ML Prediction Card** - Shows model used, accuracy, confidence
- **Hybrid AI Badge** - Indicates ML + AI analysis
- **Confidence Ring** - Visual confidence meter
- **Risk Assessment** - Color-coded risk levels
- **Contributing Factors** - Key symptoms/markers
- **Recommendations** - Actionable next steps
- **Preventive Tips** - Lifestyle suggestions

### PDF Reports
- ML model information
- Model accuracy metrics
- Hybrid analysis badge
- Complete analysis breakdown
- Professional medical report format

---

## 🔧 Environment Variables

```env
# Required
GROQ_API_KEY=your_groq_api_key_here

# Optional
CORS_ORIGINS=http://localhost:5173
BACKEND_HOST=0.0.0.0
BACKEND_PORT=8000
VITE_API_BASE_URL=http://localhost:8000
```

---

## 🚀 Production Deployment

### Backend
- Ensure ML models are included in deployment
- Set production Groq API key
- Configure CORS for production domain
- Enable rate limiting
- Set up error monitoring

### Frontend
- Update API endpoint to production URL
- Build production bundle: `npm run build`
- Deploy to Vercel/Netlify/etc.

### ML Models
- Models are loaded once and cached
- ~20MB total size
- Fast inference (<1 second)

---

## 🤝 Contributing

Contributions are welcome! Areas for improvement:
- Model retraining pipeline
- Additional ML models
- Enhanced UI/UX
- Mobile app
- Multi-language support

---

## 📄 License

This project is for educational and demonstration purposes.

---

## 🙏 Acknowledgments

- **Groq** - Fast AI inference
- **Llama Models** - Open-source AI
- **UCI ML Repository** - Thyroid datasets
- **React & FastAPI** - Excellent frameworks

---

## ⚠️ Important Notes

1. **Not Medical Advice** - Always consult healthcare professionals
2. **Screening Tool** - For early detection, not diagnosis
3. **Model Limitations** - 68-97% accuracy depending on model
4. **Data Privacy** - No data is stored on servers (local only)
5. **Continuous Improvement** - Models can be retrained with more data

---

**Built with ❤️ for better thyroid health screening**

For detailed technical documentation, see [HYBRID_ML_SYSTEM.md](HYBRID_ML_SYSTEM.md)
