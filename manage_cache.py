#!/usr/bin/env python3
"""
Cache Management Script for rembg models
This script helps you manage the permanent cache for rembg models.
"""

import os
import shutil
from pathlib import Path

def get_cache_info():
    """Get information about the current cache"""
    home_dir = Path.home()
    cache_dir = home_dir / '.rembg_cache'
    model_dir = cache_dir / 'models'
    model_file = model_dir / 'u2net.onnx'
    
    print("📁 Cache Information:")
    print(f"   Cache directory: {cache_dir}")
    print(f"   Model directory: {model_dir}")
    print(f"   Model file: {model_file}")
    
    if cache_dir.exists():
        total_size = sum(f.stat().st_size for f in cache_dir.rglob('*') if f.is_file())
        total_size_mb = total_size / (1024 * 1024)
        print(f"   Total cache size: {total_size_mb:.1f} MB")
        
        if model_file.exists():
            model_size_mb = model_file.stat().st_size / (1024 * 1024)
            print(f"   ✅ Model cached: {model_size_mb:.1f} MB")
        else:
            print(f"   ❌ Model not cached")
    else:
        print(f"   ❌ Cache directory does not exist")

def clear_cache():
    """Clear the entire cache"""
    home_dir = Path.home()
    cache_dir = home_dir / '.rembg_cache'
    
    if cache_dir.exists():
        print(f"🗑️  Clearing cache directory: {cache_dir}")
        shutil.rmtree(cache_dir)
        print("✅ Cache cleared successfully!")
    else:
        print("ℹ️  Cache directory does not exist - nothing to clear")

def download_model():
    """Download the model to cache"""
    print("🔄 Downloading model to cache...")
    
    # Set up environment variables
    home_dir = Path.home()
    cache_dir = home_dir / '.rembg_cache'
    model_dir = cache_dir / 'models'
    pooch_cache_dir = cache_dir / 'pooch'
    numba_cache_dir = cache_dir / 'numba'
    
    # Create directories
    cache_dir.mkdir(exist_ok=True)
    model_dir.mkdir(exist_ok=True)
    pooch_cache_dir.mkdir(exist_ok=True)
    numba_cache_dir.mkdir(exist_ok=True)
    
    # Set environment variables
    os.environ['U2NET_HOME'] = str(model_dir)
    os.environ['POOCH_CACHE'] = str(pooch_cache_dir)
    os.environ['NUMBA_CACHE_DIR'] = str(numba_cache_dir)
    os.environ['NUMBA_DISABLE_CACHE'] = '0'
    os.environ['NUMBA_DISABLE_CACHING'] = '0'
    
    try:
        from PIL import Image
        from rembg import remove
        
        # Create a test image to trigger download
        test_image = Image.new('RGBA', (100, 100), (255, 255, 255, 255))
        _ = remove(test_image)
        
        print("✅ Model downloaded and cached successfully!")
        
    except Exception as e:
        print(f"❌ Failed to download model: {e}")

def main():
    """Main function"""
    print("=" * 60)
    print("🔧 rembg Cache Management Tool")
    print("=" * 60)
    
    while True:
        print("\nOptions:")
        print("1. Show cache information")
        print("2. Download model to cache")
        print("3. Clear cache")
        print("4. Exit")
        
        choice = input("\nEnter your choice (1-4): ").strip()
        
        if choice == '1':
            get_cache_info()
        elif choice == '2':
            download_model()
        elif choice == '3':
            confirm = input("Are you sure you want to clear the cache? (y/N): ").strip().lower()
            if confirm == 'y':
                clear_cache()
            else:
                print("Cache clearing cancelled.")
        elif choice == '4':
            print("Goodbye!")
            break
        else:
            print("Invalid choice. Please try again.")

if __name__ == '__main__':
    main()
