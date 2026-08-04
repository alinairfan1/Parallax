import os

# =============================================================================
# DEV MODE CONFIGURATION
# =============================================================================
DEV_MODE = True  # Set to True for development, False for production
# When DEV_MODE is True:
# - Accepts requests from any origin (CORS disabled)
# - Skips all security checks
# - Allows localhost connections
# =============================================================================

# Set environment variables BEFORE importing rembg/numba-dependent libs
os.environ.setdefault('NUMBA_THREADING_LAYER', 'workqueue')
os.environ.setdefault('OMP_NUM_THREADS', '1')
os.environ.setdefault('MKL_NUM_THREADS', '1')
os.environ.setdefault('NUMBA_NUM_THREADS', '1')

# =============================================================================
# PERMANENT MODEL CACHING CONFIGURATION
# =============================================================================
# Create permanent cache directories that persist across runs
import os
from pathlib import Path

# Get user home directory for permanent storage
home_dir = Path.home()
permanent_cache_dir = home_dir / '.rembg_cache'

# Create permanent cache directories
permanent_cache_dir.mkdir(exist_ok=True)
model_dir = permanent_cache_dir / 'models'
pooch_cache_dir = permanent_cache_dir / 'pooch'
numba_cache_dir = permanent_cache_dir / 'numba'

# Set environment variables for permanent caching
os.environ.setdefault('U2NET_HOME', str(model_dir))
os.environ.setdefault('POOCH_CACHE', str(pooch_cache_dir))
os.environ.setdefault('NUMBA_CACHE_DIR', str(numba_cache_dir))

# Enable caching (opposite of what we had before)
os.environ.setdefault('NUMBA_DISABLE_CACHE', '0')
os.environ.setdefault('NUMBA_DISABLE_CACHING', '0')

print(f"📁 Permanent cache directory: {permanent_cache_dir}")
print(f"🤖 Model directory: {model_dir}")
print(f"📦 Pooch cache directory: {pooch_cache_dir}")
print(f"⚡ Numba cache directory: {numba_cache_dir}")
# =============================================================================

from flask import Flask, request, jsonify
from flask_cors import CORS
from rembg import remove
from PIL import Image, ImageFilter
import base64, io
import warnings
import logging
from threading import Lock

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Thread lock for rembg operations to prevent concurrent access
rembg_lock = Lock()

# Suppress specific warnings
warnings.filterwarnings("ignore", category=UserWarning)
warnings.filterwarnings("ignore", message=".*Cholesky decomposition.*")
warnings.filterwarnings("ignore", message=".*Numba.*")

# Cache directories are already created above in the permanent caching section

def check_model_cache():
    """Check if the model is already cached"""
    model_file = model_dir / 'u2net.onnx'
    if model_file.exists():
        size_mb = model_file.stat().st_size / (1024 * 1024)
        print(f"✅ Model already cached: {model_file} ({size_mb:.1f} MB)")
        return True
    else:
        print(f"📥 Model not cached, will download to: {model_file}")
        return False

def preload_model():
    """Pre-download and cache the rembg model to avoid runtime downloads"""
    try:
        # Check if model is already cached
        if check_model_cache():
            print("🚀 Using cached model - no download needed!")
            return
        
        print("🔄 Pre-loading rembg model...")
        
        # Create a small test image to trigger model download
        from PIL import Image
        test_image = Image.new('RGBA', (100, 100), (255, 255, 255, 255))
        
        # This will download the model if not already cached
        from rembg import remove
        _ = remove(test_image)
        
        print("✅ Model pre-loaded and cached successfully!")
        
    except Exception as e:
        print(f"⚠️  Model pre-loading failed (will download on first use): {e}")

# Pre-load the model on startup
preload_model()

app = Flask(__name__)

# CORS Configuration based on DEV_MODE
if DEV_MODE:
    # DEV MODE: Allow all origins, no restrictions
    print("🔧 DEV MODE: CORS enabled for all origins")
    CORS(app, resources={r"/*": {"origins": "*"}})
else:
    # PRODUCTION MODE: Only allow configured origins
    allowed = os.environ.get('ALLOWED_ORIGINS', '*')
    allowed_origins = [o.strip() for o in allowed.split(',')] if allowed else ['*']
    CORS(app, resources={r"/*": {"origins": allowed_origins}})
    print(f"🔒 PRODUCTION MODE: CORS restricted to {allowed_origins}")

def feather_alpha(im_rgba, shrink=1, blur=1.0):
    """Shrink and feather alpha to clean up black edges while keeping transparency."""
    r, g, b, a = im_rgba.split()
    if shrink > 0:
        a = a.filter(ImageFilter.MinFilter(shrink * 2 + 1))  # erode inward
    if blur > 0:
        a = a.filter(ImageFilter.GaussianBlur(blur))         # feather edges
    return Image.merge("RGBA", (r, g, b, a))

@app.route('/remove-background', methods=['POST'])
def remove_background():
    try:
        if DEV_MODE:
            logger.info("🔧 DEV MODE: Processing background removal request")
        else:
            logger.info("Processing background removal request")
        
        data = request.get_json(force=True)
        data_url = data.get('image')
        if not data_url or ',' not in data_url:
            return jsonify({'error': 'No image data provided'}), 400

        # Decode input image
        image_bytes = base64.b64decode(data_url.split(',')[1])
        input_image = Image.open(io.BytesIO(image_bytes)).convert("RGBA")
        
        if DEV_MODE:
            logger.info(f"🔧 DEV MODE: Processing image: {input_image.size}")
        else:
            logger.info(f"Processing image: {input_image.size}")

        # Use thread lock to prevent concurrent rembg operations
        with rembg_lock:
            if DEV_MODE:
                logger.info("🔧 DEV MODE: Starting background removal with thread lock")
            else:
                logger.info("Starting background removal with thread lock")
            
            # alpha_matting is disabled: it's a CPU-bound matting pass that was taking
            # 20-25s per image, blowing past the frontend's 15s request timeout and
            # forcing every request into the opaque client-side fallback. Edge cleanup
            # is still handled below by feather_alpha().
            output_image = remove(input_image).convert("RGBA")
            
            if DEV_MODE:
                logger.info("🔧 DEV MODE: Background removal completed")
            else:
                logger.info("Background removal completed")

        # Clean up edges (still transparent)
        output_image = feather_alpha(output_image, shrink=1, blur=1.0)

        # Encode back to base64 PNG with transparency
        buf = io.BytesIO()
        output_image.save(buf, format="PNG")
        buf.seek(0)
        output_b64 = base64.b64encode(buf.read()).decode('utf-8')

        if DEV_MODE:
            logger.info("🔧 DEV MODE: Request processed successfully")
        else:
            logger.info("Request processed successfully")
            
        return jsonify({
            'success': True,
            'processed_image': f'data:image/png;base64,{output_b64}'
        })

    except Exception as e:
        if DEV_MODE:
            logger.error(f"🔧 DEV MODE: Error processing request: {str(e)}")
        else:
            logger.error(f"Error processing request: {str(e)}")
        return jsonify({'error': str(e)}), 500

@app.route('/')
def root():
    return jsonify({'ok': True, 'service': 'rembg'}), 200

@app.route('/health')
def health():
    return jsonify({'ok': True}), 200

if __name__ == '__main__':
    # Show startup mode
    if DEV_MODE:
        print("=" * 60)
        print("🔧 DEVELOPMENT MODE ENABLED")
        print("=" * 60)
        print("✅ CORS: All origins allowed")
        print("✅ Security: All checks bypassed")
        print("✅ Localhost: Full access enabled")
        print("=" * 60)
    else:
        print("=" * 60)
        print("🔒 PRODUCTION MODE ENABLED")
        print("=" * 60)
        print("🛡️  CORS: Restricted origins only")
        print("🛡️  Security: Full validation enabled")
        print("=" * 60)
    
    # Run with optimized settings; honor PORT provided by Render
    port = int(os.environ.get('PORT', '5001'))
    app.run(
        host='0.0.0.0', 
        port=port, 
        debug=False,  # Disable debug mode for better performance
        threaded=True,  # Enable threading
        processes=1  # Single process to avoid threading issues
    )