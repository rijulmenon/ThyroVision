from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
import logging

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

load_dotenv()

from routes import symptoms, blood_report, history, export_pdf
from config.models import get_model_info
from ml.feature_schema import print_feature_schema, get_feature_info

app = FastAPI(
    title="ThyroVision API",
    description="Hybrid AI-powered thyroid disorder detection backend",
    version="2.0.0",
)

origins = os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(symptoms.router, prefix="/api/analyze", tags=["Symptom Analysis"])
app.include_router(blood_report.router, prefix="/api/analyze", tags=["Blood Report"])
app.include_router(history.router, prefix="/api/history", tags=["History"])
app.include_router(export_pdf.router, prefix="/api/export", tags=["PDF Export"])


@app.on_event("startup")
async def startup_event():
    """Run diagnostics on startup."""
    logger.info("="*80)
    logger.info("THYROVISION STARTUP DIAGNOSTICS")
    logger.info("="*80)
    
    # Check environment
    groq_key = os.getenv("GROQ_API_KEY")
    logger.info(f"GROQ_API_KEY: {'✓ Set' if groq_key else '✗ Missing'}")
    logger.info(f"CORS Origins: {origins}")
    
    # Print model configuration
    model_info = get_model_info()
    logger.info(f"\nAI Models:")
    logger.info(f"  Text Model: {model_info['groq_text_model']}")
    logger.info(f"  Vision Model: {model_info['groq_vision_model']}")
    
    # Print ML model info
    logger.info(f"\nML Models:")
    for model_name, config in model_info['ml_models'].items():
        logger.info(f"  {model_name.title()}:")
        logger.info(f"    - Path: {config['path']}")
        logger.info(f"    - Type: {config['type']}")
        logger.info(f"    - Expected Features: {config['expected_features']}")
        logger.info(f"    - Accuracy: {config['accuracy']*100:.1f}%")
    
    # Print feature schema
    print_feature_schema()
    
    # Try loading models
    try:
        from ml.model_utils import get_hypothyroid_model, get_general_thyroid_model
        hypo_model = get_hypothyroid_model()
        gen_model = get_general_thyroid_model()
        logger.info("✓ ML models loaded successfully")
    except Exception as e:
        logger.error(f"✗ ML model loading failed: {str(e)}")
    
    logger.info("="*80)
    logger.info("ThyroVision is ready!")
    logger.info("="*80 + "\n")


@app.get("/")
async def root():
    return {
        "message": "ThyroVision API is running",
        "version": "2.0.0",
        "features": ["Hybrid ML+AI Analysis", "Intelligent Model Routing", "Vision OCR"]
    }


@app.get("/health")
async def health():
    """Health check endpoint with system status."""
    try:
        from ml.model_utils import get_hypothyroid_model, get_general_thyroid_model
        hypo_model = get_hypothyroid_model()
        gen_model = get_general_thyroid_model()
        ml_status = "ok"
    except Exception as e:
        ml_status = f"error: {str(e)}"
    
    return {
        "status": "ok",
        "ml_models": ml_status,
        "groq_api": "configured" if os.getenv("GROQ_API_KEY") else "missing"
    }


@app.get("/diagnostics")
async def diagnostics():
    """Detailed system diagnostics."""
    model_info = get_model_info()
    hypo_info = get_feature_info('hypothyroid')
    gen_info = get_feature_info('general')
    
    return {
        "ai_models": model_info,
        "feature_schemas": {
            "hypothyroid": hypo_info,
            "general": gen_info
        },
        "environment": {
            "groq_api_configured": bool(os.getenv("GROQ_API_KEY")),
            "cors_origins": origins
        }
    }
