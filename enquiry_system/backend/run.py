import os
from dotenv import load_dotenv
from app import create_app

# Load environment variables
load_dotenv()

# Get config from environment
config_name = os.environ.get('FLASK_ENV', 'development')

# Create and run app
if __name__ == '__main__':
    app = create_app(config_name)
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('DEBUG', 'True') == 'True'
    
    print(f"Starting Enquiry Management System on http://localhost:{port}")
    app.run(host='0.0.0.0', port=port, debug=debug)
