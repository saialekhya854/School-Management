from flask import Flask, Blueprint, request, jsonify,redirect, render_template, session, url_for
from werkzeug.utils import secure_filename
from werkzeug.security import check_password_hash, generate_password_hash
import os
from models import db
from models.user import User

from sqlalchemy import text

auth_bp = Blueprint('auth', __name__)

@auth_bp.route("/login", methods=["GET","POST"])
def login():
    print(request.method)
    if request.method == "GET":
        return render_template("common/login.html")
    
    print("SSSSSSSSSSSSSS")
    data = request.get_json()
    email = data.get("email")
    password = data.get("password")

    user = User.query.filter_by(email=email).first()

    if user and check_password_hash(user.password, password):

        session['user_id'] = user.id
        session['role'] = user.role
        
        return jsonify({
            "status": "success",
            "role" : user.role,
        })
    print("EMAIL:", email)
    print("PASSWORD:", password)
    return jsonify({
        "status": "error",
        "message": "Invalid email or password"
    })

@auth_bp.route('/forgot')
def forgot_page():
    return render_template('common/forgot_pwd.html')

from werkzeug.security import generate_password_hash

@auth_bp.route('/reset_password', methods=['POST'])
def reset_password():
    try:
        data = request.get_json()

        email = data.get('email')
        new_password = data.get('password')

        user = User.query.filter_by(email=email).first()

        if not user:
            return jsonify({"message": "User not found"}), 404

        user.password = generate_password_hash(new_password)

        db.session.commit()

        return jsonify({"message": "Password updated successfully"})
    except Exception as e:
        print("Something went wrong", e)

@auth_bp.route('/logout')
def logout():
    session.clear()   # removes all session data (user_id, role, etc.)
    return redirect('/login')  # redirect to landing page