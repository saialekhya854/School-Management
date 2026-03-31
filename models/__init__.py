from flask_sqlalchemy import SQLAlchemy
from flask_mail import Mail

db = SQLAlchemy()
mail = Mail()

from models.user import User
from models.student import Student
from models.teacher import Teacher
from models.subject import Subject
from models.class_model import Class
from models.assignment import Assignment
from models.marks import Marks