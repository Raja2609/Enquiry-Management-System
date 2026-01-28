from flask import Flask
from flask_cors import CORS
from flask_login import LoginManager
from .models import db, User
import os

def create_app(config_name='development'):
    """Application factory"""
    # Get the absolute path to the frontend directory
    frontend_path = os.path.join(os.path.dirname(__file__), '../../frontend')
    app = Flask(__name__, static_folder=frontend_path, static_url_path='')
    
    # Load configuration
    from config import config
    app.config.from_object(config[config_name])
    
    # Initialize extensions
    db.init_app(app)
    CORS(app, supports_credentials=True)
    
    # Setup Flask-Login
    login_manager = LoginManager()
    login_manager.init_app(app)
    login_manager.session_protection = 'strong'
    
    @login_manager.user_loader
    def load_user(user_id):
        return User.query.get(int(user_id))
    
    @login_manager.unauthorized_handler
    def unauthorized():
        from flask import jsonify
        return jsonify({'error': 'Authentication required'}), 401
    
    # Register blueprints
    from .auth import auth_bp
    from .enquiries import enquiry_bp
    
    app.register_blueprint(auth_bp)
    app.register_blueprint(enquiry_bp)
    
    # Create database tables
    with app.app_context():
        db.create_all()
        
        try:
            # Delete all existing users to start fresh
            User.query.delete()
            db.session.commit()
            print('Cleared existing users')
        except:
            db.session.rollback()
        
        # Create default admin user
        admin = User(
            username='Ommotors',
            email='ommotors9516@gmail.com',
            role='admin',
            is_active=True
        )
        admin.set_password('Ommotors@9516')
        db.session.add(admin)
        db.session.commit()
        print('Default admin user created (username: Ommotors, email: ommotors9516@gmail.com)')
    
    # Health check endpoint
    @app.route('/health', methods=['GET'])
    def health():
        from flask import jsonify
        return jsonify({'status': 'healthy'}), 200
    
    # Serve index.html at root
    @app.route('/')
    def index():
        from flask import send_from_directory
        return send_from_directory(app.static_folder, 'index.html')
    
    # Serve HTML files from frontend folder
    @app.route('/<path:filename>')
    def serve_static(filename):
        from flask import send_from_directory
        import os
        
        # Don't serve files starting with 'api/'
        if filename.startswith('api/'):
            from flask import abort
            abort(404)
        
        # Check if file exists in static folder
        filepath = os.path.join(app.static_folder, filename)
        if os.path.isfile(filepath):
            return send_from_directory(app.static_folder, filename)
        
        # If it's a request for an HTML page that doesn't exist, return 404
        return send_from_directory(app.static_folder, 'index.html'), 404
    
    return app
