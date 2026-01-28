from flask_sqlalchemy import SQLAlchemy
from flask_login import UserMixin
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta
import json

db = SQLAlchemy()

class User(UserMixin, db.Model):
    """User model for authentication"""
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False, index=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), default='staff')  # admin, staff
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    last_login = db.Column(db.DateTime)
    
    # Relationships
    enquiries = db.relationship('Enquiry', backref='created_by_user', lazy=True, foreign_keys='Enquiry.created_by')
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
    
    def is_admin(self):
        return self.role == 'admin'
    
    def __repr__(self):
        return f'<User {self.username}>'


class Enquiry(db.Model):
    """Enquiry model to store customer enquiries"""
    __tablename__ = 'enquiries'
    
    id = db.Column(db.Integer, primary_key=True)
    customer_name = db.Column(db.String(120), nullable=False, index=True)
    mobile_number = db.Column(db.String(20), nullable=False, unique=True, index=True)
    email = db.Column(db.String(120), index=True)
    enquiry_source = db.Column(db.String(50), nullable=False)  # Walk-in, Phone, WhatsApp, Website, Reference
    product_service = db.Column(db.String(255), nullable=False)
    notes = db.Column(db.Text)
    status = db.Column(db.String(20), default='New', index=True)  # New, Contacted, Follow-up, Converted, Lost
    
    # Timestamps
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    last_contact_date = db.Column(db.DateTime)
    
    # Follow-up reminder
    followup_date = db.Column(db.DateTime, index=True)
    followup_completed = db.Column(db.Boolean, default=False)
    
    # User tracking
    created_by = db.Column(db.Integer, db.ForeignKey('users.id'))
    assigned_to = db.Column(db.Integer, db.ForeignKey('users.id'))
    
    # Relationships
    reminders = db.relationship('Reminder', backref='enquiry', lazy=True, cascade='all, delete-orphan')
    audit_logs = db.relationship('AuditLog', backref='enquiry', lazy=True, cascade='all, delete-orphan')
    assigned_user = db.relationship('User', foreign_keys=[assigned_to])
    
    def to_dict(self):
        return {
            'id': self.id,
            'customer_name': self.customer_name,
            'mobile_number': self.mobile_number,
            'email': self.email,
            'enquiry_source': self.enquiry_source,
            'product_service': self.product_service,
            'notes': self.notes,
            'status': self.status,
            'created_at': self.created_at.isoformat(),
            'last_contact_date': self.last_contact_date.isoformat() if self.last_contact_date else None,
            'followup_date': self.followup_date.isoformat() if self.followup_date else None,
            'followup_completed': self.followup_completed,
            'created_by': self.created_by,
            'assigned_to': self.assigned_to
        }
    
    def __repr__(self):
        return f'<Enquiry {self.customer_name}>'


class Reminder(db.Model):
    """Reminder model for call follow-ups"""
    __tablename__ = 'reminders'
    
    id = db.Column(db.Integer, primary_key=True)
    enquiry_id = db.Column(db.Integer, db.ForeignKey('enquiries.id'), nullable=False)
    reminder_date = db.Column(db.DateTime, nullable=False, index=True)
    reminder_type = db.Column(db.String(50), default='call')  # call, whatsapp, email
    is_notified = db.Column(db.Boolean, default=False)
    is_completed = db.Column(db.Boolean, default=False)
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    notified_at = db.Column(db.DateTime)
    
    def to_dict(self):
        return {
            'id': self.id,
            'enquiry_id': self.enquiry_id,
            'reminder_date': self.reminder_date.isoformat(),
            'reminder_type': self.reminder_type,
            'is_notified': self.is_notified,
            'is_completed': self.is_completed,
            'notes': self.notes,
            'created_at': self.created_at.isoformat(),
            'notified_at': self.notified_at.isoformat() if self.notified_at else None
        }
    
    def __repr__(self):
        return f'<Reminder {self.enquiry_id}>'


class AuditLog(db.Model):
    """Audit log for tracking enquiry changes"""
    __tablename__ = 'audit_logs'
    
    id = db.Column(db.Integer, primary_key=True)
    enquiry_id = db.Column(db.Integer, db.ForeignKey('enquiries.id'), nullable=False)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    action = db.Column(db.String(50), nullable=False)  # created, updated, status_changed, reminder_set
    field_name = db.Column(db.String(100))
    old_value = db.Column(db.Text)
    new_value = db.Column(db.Text)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow, index=True)
    
    user = db.relationship('User', backref='audit_logs')
    
    def to_dict(self):
        return {
            'id': self.id,
            'enquiry_id': self.enquiry_id,
            'user_id': self.user_id,
            'action': self.action,
            'field_name': self.field_name,
            'old_value': self.old_value,
            'new_value': self.new_value,
            'timestamp': self.timestamp.isoformat()
        }
    
    def __repr__(self):
        return f'<AuditLog {self.action}>'
