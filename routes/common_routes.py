from flask import Blueprint, request, jsonify, redirect, render_template, session, url_for
from werkzeug.utils import secure_filename
from werkzeug.security import check_password_hash, generate_password_hash
from models import db
from models.teacher import Teacher
from models.student import Student
from models.class_model import Class
from models.user import User

common_bp = Blueprint('common', __name__)

def login_required(required_role):
    def decorator(f):
        def wrapper(*args, **kwargs):
            if not session.get('user_id'):
                return redirect('/login')
            if session.get('role') != required_role:
                return "Unauthorized", 403
            return f(*args, **kwargs)
        wrapper.__name__ = f.__name__
        return wrapper
    return decorator

def handle_exceptions(f):
    def wrapper(*args, **kwargs):
        try:
            return f(*args, **kwargs)
        except Exception as e:
            return {"message": str(e)}, 500
    wrapper.__name__ = f.__name__
    return wrapper


@common_bp.route('/')
@handle_exceptions
def home_page():
    # Load 4 teachers for the landing page faculty preview
    teachers_data = db.session.query(Teacher, User)\
        .join(User, Teacher.user_id == User.id)\
        .limit(4).all()
    
    teachers = []
    for t, u in teachers_data:
        photo_url = url_for('static', filename='img/teacher_photos/' + t.photo) if t.photo else url_for('static', filename='img/team-1.jpg')
        teachers.append({
            "id": t.id,
            "name": u.name,
            "qualification": t.qualification,
            "experience": t.experience,
            "photo": photo_url
        })
    return render_template('common/home_page.html', teachers=teachers)

@common_bp.route('/about')
def about_page():
    return render_template('common/about.html')

@common_bp.route('/faculty')
@handle_exceptions
def faculty_page():
    # Load all teachers for the faculty page
    teachers_data = db.session.query(Teacher, User)\
        .join(User, Teacher.user_id == User.id)\
        .all()

    teachers = []
    for t, u in teachers_data:
        photo_url = url_for('static', filename='img/teacher_photos/' + t.photo) if t.photo else url_for('static', filename='img/team-1.jpg')
        teachers.append({
            "id": t.id,
            "name": u.name,
            "qualification": t.qualification,
            "experience": t.experience,
            "address": t.address,
            "photo": photo_url
        })

    return render_template('common/faculty.html', teachers=teachers)

@common_bp.route('/contact')
def contact_page():
    return render_template('common/contact.html')
