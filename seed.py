# seed.py
from app import app
from models import db
from models.user import User
from werkzeug.security import generate_password_hash

with app.app_context():
    admin = User.query.filter_by(email="admin@gmail.com").first()

    if not admin:
        db.session.add(User(
            name="Admin",
            email="admin@gmail.com",
            password= generate_password_hash("123"),
            role="admin"
        ))
        db.session.commit()
        print("Admin created")

