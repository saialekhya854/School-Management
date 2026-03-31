from models import db

# users table
class Assignment(db.Model):
    __tablename__ = "teacher_assignments"

    id = db.Column(db.Integer, primary_key=True)
    teacher_id = db.Column(db.Integer, db.ForeignKey('teachers.id', ondelete="CASCADE"))      # foreign key references teacher table
    class_id = db.Column(db.Integer, db.ForeignKey('classes.id', ondelete="CASCADE"))       # foreign key references class table
    subject_id = db.Column(db.Integer, db.ForeignKey('subjects.id', ondelete="CASCADE"))      # foreign key references subjects table
    teacher = db.relationship('Teacher',
                backref='teachers_assignment',
                passive_deletes=True)
    classes = db.relationship(
        'Class', 
        backref = 'classes_assignment', 
        passive_deletes=True)
    
    subject = db.relationship(
        'Subject', 
        backref = 'subjects_assignment', 
        passive_deletes=True)

    def __repr__(self):
        return f"<Student {self.id}>"

    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}
