from models import db


# users table
class Student(db.Model):
    __tablename__ = "students"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete = "CASCADE")) # foreign key references user table
    class_id = db.Column(db.Integer, db.ForeignKey('classes.id', ondelete="CASCADE")) # foreign key references class table
    age = db.Column(db.Integer)
    gender = db.Column(db.String(20))
    parent_name = db.Column(db.String(50))
    parent_phone = db.Column(db.String(15))
    address = db.Column(db.String(100))
    user = db.relationship(
        'User',
        backref = "users_students",
        passive_deletes=True)
    
    def __repr__(self):
        return f"<Student {self.id}>"

    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}
