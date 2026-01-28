from flask import Blueprint, request, jsonify
from flask_login import login_required, current_user
from sqlalchemy import func, and_
from datetime import datetime, timedelta
from .models import db, Enquiry, Reminder, AuditLog, User
from .auth import admin_required
import csv
import io
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment

enquiry_bp = Blueprint('enquiries', __name__, url_prefix='/api/enquiries')

def log_audit(enquiry_id, action, field_name=None, old_value=None, new_value=None):
    """Create audit log entry"""
    # Only log if user is authenticated
    if not current_user.is_authenticated:
        return
    
    audit = AuditLog(
        enquiry_id=enquiry_id,
        user_id=current_user.id,
        action=action,
        field_name=field_name,
        old_value=old_value,
        new_value=new_value
    )
    db.session.add(audit)

@enquiry_bp.route('/', methods=['POST'])
def create_enquiry():
    """Create a new enquiry"""
    data = request.get_json()
    
    # Validation
    if not data or not data.get('customer_name') or not data.get('mobile_number'):
        return jsonify({'error': 'Customer name and mobile number are required'}), 400
    
    # Check if mobile number already exists
    if Enquiry.query.filter_by(mobile_number=data['mobile_number']).first():
        return jsonify({'error': 'Mobile number already exists'}), 409
    
    enquiry = Enquiry(
        customer_name=data['customer_name'],
        mobile_number=data['mobile_number'],
        email=data.get('email'),
        enquiry_source=data.get('enquiry_source', 'Website'),
        product_service=data.get('product_service', ''),
        notes=data.get('notes', ''),
        created_by=current_user.id if current_user.is_authenticated else None
    )
    
    db.session.add(enquiry)
    db.session.flush()
    
    log_audit(enquiry.id, 'created')
    db.session.commit()
    
    return jsonify({
        'message': 'Enquiry created successfully',
        'enquiry': enquiry.to_dict()
    }), 201

@enquiry_bp.route('/<int:enquiry_id>', methods=['GET'])
@login_required
def get_enquiry(enquiry_id):
    """Get enquiry details"""
    enquiry = Enquiry.query.get(enquiry_id)
    
    if not enquiry:
        return jsonify({'error': 'Enquiry not found'}), 404
    
    reminders = [r.to_dict() for r in enquiry.reminders]
    audit_logs = [a.to_dict() for a in enquiry.audit_logs]
    
    return jsonify({
        'enquiry': enquiry.to_dict(),
        'reminders': reminders,
        'audit_logs': audit_logs
    }), 200

@enquiry_bp.route('/', methods=['GET'])
@login_required
def list_enquiries():
    """List all enquiries with filters and search"""
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    search = request.args.get('search', '')
    status = request.args.get('status')
    source = request.args.get('source')
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    sort_by = request.args.get('sort_by', 'newest')  # newest, oldest, pending
    
    query = Enquiry.query
    
    # Search by name or mobile number
    if search:
        search_term = f"%{search}%"
        query = query.filter(
            (Enquiry.customer_name.ilike(search_term)) |
            (Enquiry.mobile_number.ilike(search_term))
        )
    
    # Filter by status
    if status:
        query = query.filter_by(status=status)
    
    # Filter by source
    if source:
        query = query.filter_by(enquiry_source=source)
    
    # Filter by date range
    if start_date:
        start = datetime.fromisoformat(start_date)
        query = query.filter(Enquiry.created_at >= start)
    
    if end_date:
        end = datetime.fromisoformat(end_date)
        query = query.filter(Enquiry.created_at <= end)
    
    # Sorting
    if sort_by == 'newest':
        query = query.order_by(Enquiry.created_at.desc())
    elif sort_by == 'oldest':
        query = query.order_by(Enquiry.created_at.asc())
    elif sort_by == 'pending':
        query = query.filter(
            (Enquiry.status == 'Follow-up') |
            (Enquiry.followup_date <= datetime.utcnow())
        ).order_by(Enquiry.followup_date.asc())
    
    paginated = query.paginate(page=page, per_page=per_page, error_out=False)
    
    return jsonify({
        'enquiries': [e.to_dict() for e in paginated.items],
        'total': paginated.total,
        'pages': paginated.pages,
        'current_page': page
    }), 200

@enquiry_bp.route('/<int:enquiry_id>', methods=['PUT'])
@login_required
def update_enquiry(enquiry_id):
    """Update enquiry details"""
    enquiry = Enquiry.query.get(enquiry_id)
    
    if not enquiry:
        return jsonify({'error': 'Enquiry not found'}), 404
    
    data = request.get_json()
    
    # Track changes for audit log
    for field in ['customer_name', 'email', 'product_service', 'notes']:
        if field in data:
            old_val = getattr(enquiry, field)
            new_val = data[field]
            if old_val != new_val:
                log_audit(enquiry_id, 'updated', field, str(old_val), str(new_val))
                setattr(enquiry, field, new_val)
    
    # Handle status change
    if 'status' in data:
        old_status = enquiry.status
        new_status = data['status']
        if old_status != new_status:
            log_audit(enquiry_id, 'status_changed', 'status', old_status, new_status)
            enquiry.status = new_status
    
    # Update last contact date
    if 'last_contact_date' in data:
        enquiry.last_contact_date = datetime.fromisoformat(data['last_contact_date'])
    
    if 'assigned_to' in data:
        enquiry.assigned_to = data['assigned_to']
    
    db.session.commit()
    
    return jsonify({
        'message': 'Enquiry updated successfully',
        'enquiry': enquiry.to_dict()
    }), 200

@enquiry_bp.route('/<int:enquiry_id>/reminder', methods=['POST'])
@login_required
def set_reminder(enquiry_id):
    """Set a follow-up reminder for an enquiry"""
    enquiry = Enquiry.query.get(enquiry_id)
    
    if not enquiry:
        return jsonify({'error': 'Enquiry not found'}), 404
    
    data = request.get_json()
    
    if not data or not data.get('reminder_date'):
        return jsonify({'error': 'Reminder date is required'}), 400
    
    reminder_date = datetime.fromisoformat(data['reminder_date'])
    
    reminder = Reminder(
        enquiry_id=enquiry_id,
        reminder_date=reminder_date,
        reminder_type=data.get('reminder_type', 'call'),
        notes=data.get('notes')
    )
    
    enquiry.followup_date = reminder_date
    enquiry.status = 'Follow-up'
    
    db.session.add(reminder)
    log_audit(enquiry_id, 'reminder_set', 'followup_date', None, reminder_date.isoformat())
    db.session.commit()
    
    return jsonify({
        'message': 'Reminder set successfully',
        'reminder': reminder.to_dict()
    }), 201

@enquiry_bp.route('/reminders/today', methods=['GET'])
@login_required
def get_today_reminders():
    """Get today's follow-up reminders"""
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    today_end = today_start + timedelta(days=1)
    
    reminders = Reminder.query.filter(
        and_(
            Reminder.reminder_date >= today_start,
            Reminder.reminder_date < today_end,
            Reminder.is_completed == False
        )
    ).all()
    
    result = []
    for reminder in reminders:
        enquiry = reminder.enquiry
        result.append({
            'reminder': reminder.to_dict(),
            'enquiry': enquiry.to_dict()
        })
    
    return jsonify({
        'reminders': result,
        'count': len(result)
    }), 200

@enquiry_bp.route('/reminders/pending', methods=['GET'])
@login_required
def get_pending_reminders():
    """Get all pending reminders"""
    reminders = Reminder.query.filter(
        Reminder.is_completed == False
    ).order_by(Reminder.reminder_date.asc()).all()
    
    result = []
    for reminder in reminders:
        enquiry = reminder.enquiry
        result.append({
            'reminder': reminder.to_dict(),
            'enquiry': enquiry.to_dict()
        })
    
    return jsonify({
        'reminders': result,
        'count': len(result)
    }), 200

@enquiry_bp.route('/reminders/<int:reminder_id>/complete', methods=['PUT'])
@login_required
def complete_reminder(reminder_id):
    """Mark reminder as completed"""
    reminder = Reminder.query.get(reminder_id)
    
    if not reminder:
        return jsonify({'error': 'Reminder not found'}), 404
    
    reminder.is_completed = True
    reminder.enquiry.followup_completed = True
    
    db.session.commit()
    
    return jsonify({
        'message': 'Reminder marked as completed',
        'reminder': reminder.to_dict()
    }), 200

@enquiry_bp.route('/reminders/<int:reminder_id>/snooze', methods=['PUT'])
@login_required
def snooze_reminder(reminder_id):
    """Snooze a reminder (extend by 24 hours)"""
    reminder = Reminder.query.get(reminder_id)
    
    if not reminder:
        return jsonify({'error': 'Reminder not found'}), 404
    
    data = request.get_json()
    hours = data.get('hours', 24)
    
    reminder.reminder_date = reminder.reminder_date + timedelta(hours=hours)
    
    db.session.commit()
    
    return jsonify({
        'message': 'Reminder snoozed successfully',
        'reminder': reminder.to_dict()
    }), 200

@enquiry_bp.route('/analytics', methods=['GET'])
@login_required
def get_analytics():
    """Get dashboard analytics"""
    today = datetime.utcnow().date()
    today_start = datetime.utcnow().replace(hour=0, minute=0, second=0, microsecond=0)
    today_end = today_start + timedelta(days=1)
    
    total_enquiries = Enquiry.query.count()
    new_enquiries = Enquiry.query.filter_by(status='New').count()
    contacted = Enquiry.query.filter_by(status='Contacted').count()
    followup = Enquiry.query.filter_by(status='Follow-up').count()
    converted = Enquiry.query.filter_by(status='Converted').count()
    lost = Enquiry.query.filter_by(status='Lost').count()
    
    pending_reminders = Reminder.query.filter(
        Reminder.is_completed == False
    ).count()
    
    today_reminders = Reminder.query.filter(
        and_(
            Reminder.reminder_date >= today_start,
            Reminder.reminder_date < today_end,
            Reminder.is_completed == False
        )
    ).count()
    
    conversion_rate = (converted / total_enquiries * 100) if total_enquiries > 0 else 0
    
    # Enquiries by source
    sources = db.session.query(
        Enquiry.enquiry_source,
        func.count(Enquiry.id)
    ).group_by(Enquiry.enquiry_source).all()
    
    return jsonify({
        'total_enquiries': total_enquiries,
        'new': new_enquiries,
        'contacted': contacted,
        'followup': followup,
        'converted': converted,
        'lost': lost,
        'pending_reminders': pending_reminders,
        'today_reminders': today_reminders,
        'conversion_rate': round(conversion_rate, 2),
        'sources': {source: count for source, count in sources}
    }), 200

@enquiry_bp.route('/export/csv', methods=['GET'])
@login_required
def export_csv():
    """Export enquiries to CSV"""
    enquiries = Enquiry.query.all()
    
    output = io.StringIO()
    writer = csv.writer(output)
    
    # Headers
    writer.writerow(['ID', 'Customer Name', 'Mobile', 'Email', 'Source', 'Product/Service', 
                     'Status', 'Created Date', 'Last Contact', 'Follow-up Date', 'Notes'])
    
    for e in enquiries:
        writer.writerow([
            e.id,
            e.customer_name,
            e.mobile_number,
            e.email or '',
            e.enquiry_source,
            e.product_service,
            e.status,
            e.created_at.strftime('%Y-%m-%d %H:%M'),
            e.last_contact_date.strftime('%Y-%m-%d %H:%M') if e.last_contact_date else '',
            e.followup_date.strftime('%Y-%m-%d %H:%M') if e.followup_date else '',
            e.notes or ''
        ])
    
    output.seek(0)
    return output.getvalue(), 200, {
        'Content-Disposition': 'attachment; filename=enquiries.csv',
        'Content-Type': 'text/csv'
    }

@enquiry_bp.route('/export/excel', methods=['GET'])
@login_required
def export_excel():
    """Export enquiries to Excel"""
    enquiries = Enquiry.query.all()
    
    wb = Workbook()
    ws = wb.active
    ws.title = 'Enquiries'
    
    # Headers with styling
    headers = ['ID', 'Customer Name', 'Mobile', 'Email', 'Source', 'Product/Service', 
               'Status', 'Created Date', 'Last Contact', 'Follow-up Date', 'Notes']
    
    header_fill = PatternFill(start_color='4472C4', end_color='4472C4', fill_type='solid')
    header_font = Font(bold=True, color='FFFFFF')
    
    for col, header in enumerate(headers, 1):
        cell = ws.cell(row=1, column=col)
        cell.value = header
        cell.fill = header_fill
        cell.font = header_font
        cell.alignment = Alignment(horizontal='center')
    
    # Data rows
    for row_idx, enquiry in enumerate(enquiries, 2):
        ws.cell(row=row_idx, column=1).value = enquiry.id
        ws.cell(row=row_idx, column=2).value = enquiry.customer_name
        ws.cell(row=row_idx, column=3).value = enquiry.mobile_number
        ws.cell(row=row_idx, column=4).value = enquiry.email or ''
        ws.cell(row=row_idx, column=5).value = enquiry.enquiry_source
        ws.cell(row=row_idx, column=6).value = enquiry.product_service
        ws.cell(row=row_idx, column=7).value = enquiry.status
        ws.cell(row=row_idx, column=8).value = enquiry.created_at.strftime('%Y-%m-%d %H:%M')
        ws.cell(row=row_idx, column=9).value = enquiry.last_contact_date.strftime('%Y-%m-%d %H:%M') if enquiry.last_contact_date else ''
        ws.cell(row=row_idx, column=10).value = enquiry.followup_date.strftime('%Y-%m-%d %H:%M') if enquiry.followup_date else ''
        ws.cell(row=row_idx, column=11).value = enquiry.notes or ''
    
    # Auto-adjust column widths
    for column in ws.columns:
        max_length = 0
        column_letter = column[0].column_letter
        for cell in column:
            try:
                if len(str(cell.value)) > max_length:
                    max_length = len(cell.value)
            except:
                pass
        ws.column_dimensions[column_letter].width = min(max_length + 2, 50)
    
    output = io.BytesIO()
    wb.save(output)
    output.seek(0)
    
    return output.getvalue(), 200, {
        'Content-Disposition': 'attachment; filename=enquiries.xlsx',
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    }

@enquiry_bp.route('/<int:enquiry_id>', methods=['DELETE'])
@admin_required
def delete_enquiry(enquiry_id):
    """Delete an enquiry (admin only)"""
    enquiry = Enquiry.query.get(enquiry_id)
    
    if not enquiry:
        return jsonify({'error': 'Enquiry not found'}), 404
    
    db.session.delete(enquiry)
    db.session.commit()
    
    return jsonify({'message': 'Enquiry deleted successfully'}), 200
