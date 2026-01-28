#!/bin/bash
# Enquiry Management System - Setup Script for Windows/MacOS/Linux

echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║     Enquiry Management System - Installation Script          ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""

# Check Python installation
echo "Checking Python installation..."
python --version
if [ $? -ne 0 ]; then
    echo "❌ Python not found. Please install Python 3.8 or higher."
    exit 1
fi

echo "✓ Python found"
echo ""

# Navigate to backend
echo "Setting up backend..."
cd backend

# Create virtual environment
echo "Creating virtual environment..."
python -m venv venv

# Activate virtual environment
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    source venv/Scripts/activate
else
    source venv/bin/activate
fi

echo "✓ Virtual environment created and activated"
echo ""

# Install dependencies
echo "Installing dependencies..."
pip install -r requirements.txt
if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✓ Dependencies installed successfully"
echo ""

# Create environment file
echo "Creating .env file..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✓ .env file created (remember to update SECRET_KEY for production)"
else
    echo "✓ .env file already exists"
fi

echo ""
echo "╔═══════════════════════════════════════════════════════════════╗"
echo "║                Installation Complete!                        ║"
echo "╚═══════════════════════════════════════════════════════════════╝"
echo ""
echo "📝 Next Steps:"
echo "1. Activate virtual environment:"
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    echo "   venv\\Scripts\\activate"
else
    echo "   source venv/bin/activate"
fi
echo ""
echo "2. Run the application:"
echo "   python run.py"
echo ""
echo "3. Open in browser:"
echo "   http://localhost:5000/frontend/index.html"
echo ""
echo "4. Login with demo credentials:"
echo "   Username: admin"
echo "   Password: admin123"
echo ""
echo "🔐 Security Reminder: Change credentials and SECRET_KEY before production!"
echo ""
