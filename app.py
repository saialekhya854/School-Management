from flask import Flask
from config import Config
from models import db
from extensions import mail   

app = Flask(__name__)

app.config.from_object(Config)

# mail config
app.config['MAIL_SERVER'] = 'smtp.gmail.com'
app.config['MAIL_PORT'] = 587
app.config['MAIL_USE_TLS'] = True
app.config['MAIL_USERNAME'] = 'saialekhya25@gmail.com'
app.config['MAIL_PASSWORD'] = 'yyyk jeqp qfzs cfmp'  # app password
app.config['MAIL_DEFAULT_SENDER'] = 'saialekhya25@gmail.com'

# init extensions
db.init_app(app)
mail.init_app(app)

# routes
from routes.auth_routes import auth_bp
from routes.common_routes import common_bp
from routes.admin_routes import admin_bp
from routes.student_routes import student_bp
from routes.teacher_routes import teacher_bp

app.register_blueprint(auth_bp)
app.register_blueprint(common_bp)
app.register_blueprint(admin_bp)
app.register_blueprint(student_bp)
app.register_blueprint(teacher_bp)

with app.app_context():
    db.create_all()

if __name__ == "__main__":
    app.run(debug=True)
