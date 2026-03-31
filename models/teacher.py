from models import db


# teachers table
class Teacher(db.Model):
    __tablename__ = "teachers"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete = "CASCADE")) #foreign key
    phone = db.Column(db.String(50))
    qualification = db.Column(db.String(50))
    experience = db.Column(db.Integer)
    address = db.Column(db.String(50))
    photo = db.Column(db.String(200))  # stores filename of uploaded photo
    user = db.relationship(
        'User',
        backref = "users_teachers", 
        passive_deletes = True)

    def __repr__(self):
        return f"<Teacher {self.id}>"

    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}
