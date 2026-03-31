from flask import Flask, Blueprint, request, jsonify, redirect, render_template, session, url_for, current_app, send_from_directory
from werkzeug.security import generate_password_hash
from werkzeug.utils import secure_filename
from models import db
from extensions import mail
import random, os
from flask_mail import Message

from models.user import User
from models.student import Student
from models.teacher import Teacher
from models.class_model import Class
from models.subject import Subject
from models.assignment import Assignment
from models.marks import Marks
from models.contact import Contact

admin_bp = Blueprint('admin', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'webp'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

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

@admin_bp.route('/admin_dashboard')
@login_required('admin')
def admin_dashboard():
    if session.get('role') != 'admin':
        return redirect('/login')
    return render_template('admin/dashboard.html')

@admin_bp.route('/admin_dashboard_data')
@handle_exceptions
def admin_dashboard_data():
    if session.get('role') != 'admin':
        return redirect('/login')
    
    students = Student.query.count()
    teachers = Teacher.query.count()
    classes = Class.query.count()

    return jsonify({"teachers":teachers, "students":students, "classes": classes})

@admin_bp.route('/manage_teachers')
def manage_teachers():
    if session.get('role') != 'admin':
        return redirect('/login')
    return render_template('admin/manage_teachers.html')

@admin_bp.route('/get_teachers')
@handle_exceptions
def get_teachers():
    page = request.args.get("page", 1, type=int)

    limit = request.args.get(
        "limit",
        current_app.config['PAGE_LIMIT'],
        type=int
    )
    offset = (page - 1) * limit

    data = db.session.query(Teacher, User)\
        .join(User, Teacher.user_id == User.id)\
        .offset(offset).limit(limit).all()

    total = Teacher.query.count()

    result = []
    for t, u in data:
        photo_url = url_for('static', filename='img/teacher_photos/' + t.photo) if t.photo else None
        result.append({
            "id": t.id,
            "name": u.name,
            "email": u.email,
            "phone": t.phone,
            "qualification": t.qualification,
            "experience": t.experience,
            "address": t.address,
            "photo": photo_url
        })

    return jsonify({"data": result, "total": total, "limit": limit})

@admin_bp.route('/add_teacher', methods=['POST'])
@handle_exceptions
def add_teacher():
    photo_filename = None
    if request.content_type and 'multipart/form-data' in request.content_type:
        data = request.form
        file = request.files.get('photo')
        if file and file.filename and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            unique_name = f"{random.randint(10000,99999)}_{filename}"
            upload_folder = os.path.join(current_app.root_path, 'static', 'img', 'teacher_photos')
            os.makedirs(upload_folder, exist_ok=True)
            file.save(os.path.join(upload_folder, unique_name))
            photo_filename = unique_name
    else:
        data = request.get_json()

    plain_password = str(random.randint(100000, 999999))
    hashed_password = generate_password_hash(plain_password)

    user = User(
        name=data['name'],
        email=data['email'],
        password=hashed_password,
        role="teacher"
    )
    db.session.add(user)
    db.session.commit()

    teacher = Teacher(
        user_id=user.id,
        phone=data['phone'],
        qualification=data['qualification'],
        experience=data['experience'],
        address=data['address'],
        photo=photo_filename
    )
    db.session.add(teacher)
    db.session.commit()
    send_email(data['email'], data['name'], plain_password)
    return jsonify({"message": "Teacher added successfully"})

def send_email(to_email, name, password):
    try:
        msg = Message(
            subject="Your Login Credentials",
            recipients=[to_email]
        )
        msg.body = f"""
        Hello {name},

        Your account has been created.

        Email: {to_email}
        Password: {password}

        Please login and change your password.

        Thank you,
        School Admin
        """
        mail.send(msg)
    except Exception as e:
        print("EMAIL ERROR:", e)

@admin_bp.route('/view_teacher/<int:id>')
@handle_exceptions
def view_teacher(id):
    teacher = db.session.query(Teacher, User)\
        .join(User, Teacher.user_id == User.id)\
        .filter(Teacher.id == id)\
        .first()

    if not teacher:
        return jsonify({"message": "Teacher not found"}), 404

    t, u = teacher
    photo_url = url_for('static', filename='img/teacher_photos/' + t.photo) if t.photo else None

    result = {
        "id": t.id,
        "name": u.name,
        "email": u.email,
        "phone": t.phone,
        "qualification": t.qualification,
        "experience": t.experience,
        "address": t.address,
        "photo": photo_url
    }
    return jsonify(result)

@admin_bp.route('/update_teacher', methods=['POST'])
@handle_exceptions
def update_teacher():
    try:
        photo_filename = None

        if request.content_type and 'multipart/form-data' in request.content_type:
            data = request.form
            file = request.files.get('photo')
            if file and file.filename and allowed_file(file.filename):
                filename = secure_filename(file.filename)
                unique_name = f"{random.randint(10000,99999)}_{filename}"
                upload_folder = os.path.join(current_app.root_path, 'static', 'img', 'teacher_photos')
                os.makedirs(upload_folder, exist_ok=True)
                file.save(os.path.join(upload_folder, unique_name))
                photo_filename = unique_name
        else:
            data = request.get_json()

        teacher_id = data.get('id')

        result = db.session.query(Teacher, User)\
            .join(User, Teacher.user_id == User.id)\
            .filter(Teacher.id == teacher_id)\
            .first()

        if not result:
            return jsonify({"message": "Teacher not found"}), 404

        t, u = result

        u.name = data.get('name')
        u.email = data.get('email')
        t.phone = data.get('phone')
        t.qualification = data.get('qualification')
        t.experience = data.get('experience')
        t.address = data.get('address')

        # Only update photo if a new one was uploaded
        if photo_filename:
            t.photo = photo_filename

        db.session.commit()
        return jsonify({"message": "Teacher updated successfully"})

    except Exception as e:
        print("UPDATE ERROR:", e)
        return jsonify({"message": "Error updating teacher"}), 500

@admin_bp.route('/delete_teacher/<int:id>', methods=['DELETE'])
@handle_exceptions
def delete_teacher(id):
    teacher = Teacher.query.get(id)
    if not teacher:
        return jsonify({"message": "Teacher not found"}), 404

    assignments = Assignment.query.filter_by(teacher_id=id).first()
    if assignments:
        return jsonify({"message": "Teacher assigned, cannot delete"}), 400

    user = User.query.get(teacher.user_id)
    db.session.delete(teacher)
    if user:
        db.session.delete(user)
    db.session.commit()
    return jsonify({"message": "Teacher deleted successfully"})

@admin_bp.route('/manage_students')
def manage_students():
    if session.get('role') != 'admin':
        return redirect('/login')
    return render_template('admin/manage_students.html')

@admin_bp.route('/get_students')
@handle_exceptions
def get_students():
    page = request.args.get("page", 1, type=int)

    limit = request.args.get(
        "limit",
        current_app.config['PAGE_LIMIT'],
        type=int
    )

    # limit = request.args.get("limit", 10, type=int)
    offset = (page - 1) * limit

    data = db.session.query(Student, User, Class)\
        .outerjoin(User, Student.user_id == User.id)\
        .outerjoin(Class, Student.class_id == Class.id)\
        .all()

    total = Student.query.count()

    result = []
    for s, u, c in data:
        result.append({
            "id": s.id,
            "name": u.name,
            "email": u.email,
            "class_name": c.class_name,
            "age": s.age,
            "gender": s.gender,
            "parent_name": s.parent_name,
            "parent_phone": s.parent_phone,
            "address": s.address
        })
    print("Result",result)
    return jsonify({"data": result, "total": total, "limit": limit})

@admin_bp.route('/get_classes')
@handle_exceptions
def get_classes():
    page = request.args.get("page", 1, type=int)
    limit = request.args.get("limit", 8, type=int)
    offset = (page - 1) * limit

    classes = Class.query.order_by(Class.id).offset(offset).limit(limit).all()
    total = Class.query.count()

    return jsonify({
        "data": [{"id": c.id, "class_name": c.class_name} for c in classes],
        "total": total
    })


@admin_bp.route('/add_student', methods=['POST'])
@handle_exceptions
def add_student():
    data = request.get_json()
    plain_password = str(random.randint(100000, 999999))
    hashed_password = generate_password_hash(plain_password)

    user = User(
        name=data.get('name'),
        email=data.get('email'),
        password=hashed_password,
        role="student"
    )
    db.session.add(user)
    db.session.commit()

    student = Student(
        user_id=user.id,
        class_id=int(data.get('class_id')),
        age=data.get('age'),
        gender=data.get('gender'),
        parent_name=data.get('parent_name'),
        parent_phone=data.get('parent_phone'),
        address=data.get('address')
    )
    db.session.add(student)
    db.session.commit()

    send_email(data['email'], data['name'], plain_password)
    return jsonify({"message": "Student added successfully"})

@admin_bp.route('/manage_classes')
def manage_classes():
    if session.get('role') != 'admin':
        return redirect('/login')
    return render_template('admin/manage_classes.html')

@admin_bp.route('/add_class', methods=['POST'])
@handle_exceptions
def add_class():
    data = request.get_json()
    class_name = data.get('class_name')

    if not class_name:
            return jsonify({"message": "Please enter class name"}), 400
    class_name = class_name.strip()
    existing = Class.query.filter(
        db.func.lower(Class.class_name) == class_name.lower()
    ).first()

    if existing:
        return jsonify({"message": "Class already exists"}), 400
    new_class = Class(class_name = class_name)

    db.session.add(new_class)
    db.session.commit()
    return jsonify({"message": "Class added successfully", "id": new_class.id, "class_name": new_class.class_name})

@admin_bp.route('/update_class/<int:id>', methods=['POST'])
def update_class(id):
    data = request.get_json()
    c = Class.query.get(data.get('id'))
    if not c:
        return jsonify({"message": "Class not found"}), 404
    c.class_name = data.get('class_name')
    db.session.commit()
    return jsonify({"message": "Class updated successfully"})
    
# @admin_bp.route('/delete_class/<int:id>', methods=['DELETE'])
# @handle_exceptions
# def delete_class(id):
#     students = Student.query.filter_by(class_id=id).first()
#     if students:
#         return jsonify({"message": "Cannot delete class (students assigned)"}), 400
#     c = Class.query.get(id)
#     if not c:
#         return jsonify({"message": "Class not found"}), 404
#     db.session.delete(c)
#     db.session.commit()
#     return jsonify({"message": "Class deleted successfully"})
   
@admin_bp.route('/view_student/<int:id>')
@handle_exceptions
def view_student(id):
    data = db.session.query(Student, User, Class)\
        .join(User, Student.user_id == User.id)\
        .join(Class, Student.class_id == Class.id)\
        .filter(Student.id == id)\
        .first()

    if not data:
        return jsonify({"message": "Student not found"}), 404

    s, u, c = data
    return jsonify({
        "id": s.id, "name": u.name, "email": u.email,
        "class_id": c.id, "class_name": c.class_name,
        "age": s.age, "gender": s.gender,
        "parent_name": s.parent_name, "parent_phone": s.parent_phone,
        "address": s.address
    })

@admin_bp.route('/update_student', methods=['POST'])
@handle_exceptions
def update_student():
    data = request.get_json()
    result = db.session.query(Student, User)\
        .join(User, Student.user_id == User.id)\
        .filter(Student.id == data.get('id'))\
        .first()

    if not result:
        return jsonify({"message": "Student not found"}), 404

    s, u = result
    u.name = data.get('name')
    u.email = data.get('email')
    s.class_id = int(data.get('class_id'))
    s.age = data.get('age')
    s.gender = data.get('gender')
    s.parent_name = data.get('parent_name')
    s.parent_phone = data.get('parent_phone')
    s.address = data.get('address')
    db.session.commit()
    return jsonify({"message": "Student updated successfully"})
    
@admin_bp.route('/delete_student/<int:id>', methods=['DELETE'])
@handle_exceptions
def delete_student(id):
    student = Student.query.get(id)
    if not student:
        return jsonify({"message": "Student not found"}), 404
    user = User.query.get(student.user_id)
    db.session.delete(student)

    has_marks = Marks.query.filter_by(student_id = id).first()

    if has_marks:
        return jsonify({"message": "Cannot delete student. Marks records exists."})

    if Student.user_id:
        user = User.query.get(student.user_id)
        if user:
            db.session.delete(user)
    db.session.delete(student)
    db.session.commit()
    return jsonify({"message": "Student deleted successfully"})
    
@admin_bp.route('/get_subjects')
@handle_exceptions
def get_subjects():
    page = request.args.get("page", 1, type=int)
    limit = request.args.get("limit", 5, type=int)

    offset = (page - 1) * limit
    subjects = Subject.query.offset(offset).limit(limit).all()
    total = Subject.query.count()
    
    return jsonify({
        "data": [{"id": c.id, "subject_name": c.subject_name} 
                 for c in subjects],
        "total": total
    })

@admin_bp.route('/view_subject/<int:id>')
@handle_exceptions
def view_subject(id):
    subject = Subject.query.get(id)
    if not subject:
        return jsonify({"message": "Subject not found"}), 404
    return jsonify({"id": subject.id, "subject_name": subject.subject_name})

@admin_bp.route('/manage_subjects')
def manage_subjects():
    if session.get('role') != 'admin':
        return redirect('/login')
    return render_template('admin/manage_subjects.html')

@admin_bp.route('/add_subject', methods=['POST'])
@handle_exceptions
def add_subject():
    data = request.get_json()
    subject_name = data.get('subject_name')

    if not subject_name:
        return jsonify({"message": "Please enter subject"}), 400
    
    subject_name = subject_name.strip()
    
    existing = Subject.query.filter(
        db.func.lower(Subject.subject_name) == subject_name.lower()
    ).first()

    if existing:
        return jsonify({"message": "Subject already exists"}),400
    
    new_subject = Subject(subject_name=subject_name)

    db.session.add(new_subject)
    db.session.commit()
    return jsonify({"message": "Subject added successfully", "id": new_subject.id, "subject_name": new_subject.subject_name})

@admin_bp.route('/update_subject', methods=['POST'])
@handle_exceptions
def update_subject():
    data = request.get_json()
    c = Subject.query.get(data.get('id'))
    if not c:
        return jsonify({"message": "Subject not found"}), 404
    c.subject_name = data.get('subject_name')
    db.session.commit()
    return jsonify({"message": "Subject updated successfully"})

# @admin_bp.route('/delete_subject/<int:id>', methods=['DELETE'])
# @handle_exceptions
# def delete_subject(id):
#     c = Subject.query.get(id)
#     if not c:
#         return jsonify({"message": "Subject not found"}), 404
#     db.session.delete(c)
#     db.session.commit()
#     return jsonify({"message": "Subject deleted successfully"})
    
@admin_bp.route('/assign_teachers')
def assign_teachers():
    if session.get('role') != 'admin':
        return redirect('/login')
    return render_template('admin/assign_teachers.html')

@admin_bp.route('/add_assignment', methods=['POST'])
@handle_exceptions
def add_assignment():
    data = request.get_json()

    teacher_id = data.get("teacher_id")
    class_id = data.get("class_id")
    subject_id = data.get("subject_id")
    
    # Check duplicate
    existing = Assignment.query.filter_by(
        class_id=class_id,
        subject_id=subject_id
    ).first()

    if existing:
        return{"error": "Already assigned"}
    
    assignment = Assignment(
        teacher_id=teacher_id,
        class_id=class_id,
        subject_id=subject_id
    )
    db.session.add(assignment)
    db.session.commit()
    return jsonify({"message": "Assigned successfully"})

@admin_bp.route('/get_assignments')
@handle_exceptions
def get_assignments():
    data = db.session.query(Assignment, Teacher, Class, Subject, User)\
        .join(Teacher, Assignment.teacher_id == Teacher.id)\
        .join(User, Teacher.user_id == User.id)\
        .join(Class, Assignment.class_id == Class.id)\
        .join(Subject, Assignment.subject_id == Subject.id)\
        .all()

    result = []
    for a, t, c, s, u in data:
        result.append({
            "id": a.id,
            "teacher_name": u.name,
            "class_name": c.class_name,
            "subject_name": s.subject_name
        })
    return jsonify(result)

@admin_bp.route('/view_assignment/<int:id>')
@handle_exceptions
def view_assignment(id):
    a = Assignment.query.get(id)
    if not a:
        return jsonify({"message": "Not found"}), 404
    return jsonify({"id": a.id, "teacher_id": a.teacher_id, "class_id": a.class_id, "subject_id": a.subject_id})

@admin_bp.route('/update_assignment', methods=['POST'])
@handle_exceptions
def update_assignment():
    data = request.get_json()
    a = Assignment.query.get(data.get('id'))
    if not a:
        return jsonify({"message": "Not found"}), 404
    a.teacher_id = data.get('teacher_id')
    a.class_id = data.get('class_id')
    a.subject_id = data.get('subject_id')
    db.session.commit()
    return jsonify({"message": "Updated successfully"})

@admin_bp.route('/delete_assignment/<int:id>', methods=['DELETE'])
@handle_exceptions
def delete_assignment(id):
    a = Assignment.query.get(id)
    if not a:
        return jsonify({"message": "Not found"}), 404
    db.session.delete(a)
    db.session.commit()
    return jsonify({"message": "Deleted successfully"})


# contacts form
@admin_bp.route('/manage_contacts')
def manage_contacts():
    return render_template("admin/manage_contacts.html")

@admin_bp.route('/submit_contact', methods=['POST'])
def submit_contact():
    data = request.get_json()

    print("Contact route hit")
    print(request.get_json())

    name = data.get("name")
    email = data.get("email")
    subject = data.get("subject")
    message = data.get("message")

    new_contact = Contact(
        name=name,
        email=email,
        message=message,
        subject=subject,
        status="pending"
    )

    db.session.add(new_contact)
    db.session.commit()

    return {"message": "Your message has been sent successfully"}

# 
@admin_bp.route('/admin/contacts')
def get_contacts():
    contacts = Contact.query.order_by(Contact.created_at.desc()).all()

    return {
        "contacts": [c.to_dict() for c in contacts]
    }

# update contacts in contact page
@admin_bp.route('/update_contact/<int:id>', methods=['POST'])
def update_contact(id):
    data = request.get_json()

    contact = Contact.query.get(id)

    if not contact:
        return {"error": "Contact not found"}

    contact.status = data.get("status")
    contact.admin_response = data.get("response")

    db.session.commit()

    return {"message": "Updated successfully"}