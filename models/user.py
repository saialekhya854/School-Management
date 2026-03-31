from models import db

# users table
class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50))
    email = db.Column(db.String(50), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    role = db.Column(db.String(20))  # admin, teacher, student

    def __repr__(self):
        return f"<Student {self.name}>"

    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}
