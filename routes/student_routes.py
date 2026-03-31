from flask import Flask, Blueprint, jsonify,redirect, render_template, session
from models import db

from models.user import User
from models.student import Student
from models.subject import Subject
from models.marks import Marks

student_bp = Blueprint('student', __name__)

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


@student_bp.route('/student_dashboard')
@login_required('student')
def student_dashboard():
    print("Student Dashboard")
    if session.get('role') != 'student':
        return redirect('/login')

    return render_template('student/dashboard.html')


@student_bp.route('/student_dashboard_data')
@handle_exceptions
@login_required('student') 
def student_dashboard_data():
    print("student data")

    user_id = session.get('user_id')
    print("SESSION USER ID:", user_id)
    # get student + user details
    student_data = db.session.query(Student, User)\
        .join(User, Student.user_id == User.id)\
        .filter(Student.user_id == user_id)\
        .first()


    if not student_data:
        return jsonify({"message": "Student not found"}), 404

    s, u = student_data

    # get marks + subjects
    marks_data = db.session.query(Marks, Subject)\
        .join(Subject, Marks.subject_id == Subject.id)\
        .filter(Marks.student_id == s.id)\
        .all()

    marks = []

    for m, sub in marks_data:
        marks.append({
            "subject": sub.subject_name,
            "marks": m.marks
        })

    result = {
        "student": {
            "name": u.name,
            "email": u.email,
            "age": s.age,
            "gender": s.gender
        },
        "marks": marks
    }
    
    print(result)
    
    return jsonify(result)