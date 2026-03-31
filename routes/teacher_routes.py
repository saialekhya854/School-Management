from flask import Flask, Blueprint, jsonify,redirect, request, render_template, session
from models import db

from models.user import User
from models.student import Student
from models.subject import Subject
from models.marks import Marks
from models.assignment import Assignment
from models.teacher import Teacher
from models.class_model import Class

teacher_bp = Blueprint('teachers', __name__)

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

@teacher_bp.route('/teacher_dashboard')
@login_required('teacher')
def teacher_dashboard():
    print("Teacher Dashboard")
    if session.get('role') != 'teacher':
        return redirect('/login')

    return render_template('teacher/dashboard.html')

@teacher_bp.route('/teacher_dashboard_data')
@handle_exceptions
def teacher_dashboard_data():

    if session.get('role') != 'teacher':
        return redirect('/login')

    user_id = session.get('user_id')

    teacher = Teacher.query.filter_by(user_id=user_id).first()

    # assigned classes
    classes_count = db.session.query(Assignment.class_id)\
        .filter_by(teacher_id=teacher.id)\
        .distinct().count()

    # assigned subjects
    subjects_count = db.session.query(Assignment.subject_id)\
        .filter_by(teacher_id=teacher.id)\
        .distinct().count()

    # total students in assigned classes
    students_count = db.session.query(Student.id)\
        .join(Assignment, Student.class_id == Assignment.class_id)\
        .filter(Assignment.teacher_id == teacher.id)\
        .distinct().count()

    return jsonify({
        "classes": classes_count,
        "subjects": subjects_count,
        "students": students_count
    })

@teacher_bp.route('/teacher_students')
@handle_exceptions
def teacher_students():

    user_id = session.get('user_id')
    teacher = Teacher.query.filter_by(user_id=user_id).first()

    class_id = request.args.get('class_id')
    subject_id = request.args.get('subject_id')

    # get assigned classes
    assigned_classes = db.session.query(Assignment.class_id)\
        .filter(Assignment.teacher_id == teacher.id)\
        .distinct().subquery()

    # base query (ONLY class filter)
    query = db.session.query(Student, User, Class)\
        .join(User, Student.user_id == User.id)\
        .join(Class, Student.class_id == Class.id)\
        .filter(Student.class_id.in_(assigned_classes))

    # apply class filter
    if class_id and class_id != "all":
        query = query.filter(Class.id == class_id)

    students = query.all()

    result = []

    for s, u, c in students:

        # STEP 3: get subjects assigned for teacher in this class
        subject_query = db.session.query(Subject)\
            .join(Assignment, Assignment.subject_id == Subject.id)\
            .filter(
                Assignment.teacher_id == teacher.id,
                Assignment.class_id == c.id
            )

        if subject_id and subject_id != "all":
            subject_query = subject_query.filter(Subject.id == subject_id)

        subjects = subject_query.all()

        # STEP 4: loop subjects
        for sub in subjects:

            mark = Marks.query.filter_by(
                student_id=s.id,
                subject_id=sub.id
            ).first()

            result.append({
                "student_id": s.id,
                "name": u.name,
                "class": c.class_name,
                "class_id": c.id,
                "subject": sub.subject_name,
                "subject_id": sub.id,
                "marks": mark.marks if mark else ""
            })
            
    print(result)
    return jsonify(result)


@teacher_bp.route('/save_marks', methods=['POST'])
@handle_exceptions
def save_marks():
    data = request.get_json()

    student_id = data.get('student_id')
    subject_id = data.get('subject_id')
    marks_value = data.get('marks')

    record = Marks.query.filter_by(
        student_id=student_id,
        subject_id=subject_id
    ).first()

    if record:
        record.marks = marks_value
    else:
        new_mark = Marks(
            student_id=student_id,
            subject_id=subject_id,
            marks=marks_value
        )
        db.session.add(new_mark)

    db.session.commit()

    return jsonify({"message": "Marks saved successfully"})

@teacher_bp.route('/teacher/profile')
@handle_exceptions
def teacher_profile():

    user_id = session.get('user_id')

    if not user_id:
        return redirect('/login')

    # Fetch teacher + user details
    result = db.session.query(Teacher, User)\
        .join(User, Teacher.user_id == User.id)\
        .filter(User.id == user_id)\
        .first()

    if not result:
        return "Profile not found", 404

    t, u = result
    print(result)
    return render_template(
        'teacher/profile.html',
        user=u,
        teacher=t
    )