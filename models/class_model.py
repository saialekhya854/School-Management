from models import db


# users table
class Class(db.Model):
    __tablename__ = "classes"

    id = db.Column(db.Integer, primary_key=True)
    class_name = db.Column(db.String(20))
    
    students = db.relationship(
        'Student',
        backref='class_',
        cascade="all, delete-orphan"
    )
    
    def __repr__(self):
        return f"<Student {self.id}>"

    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}
