from models import db


# users table
class Marks(db.Model):
    __tablename__ = "marks"

    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.Integer, db.ForeignKey('students.id', ondelete="CASCADE"))      # foreign key references student table
    subject_id = db.Column(db.Integer, db.ForeignKey('subjects.id', ondelete="CASCADE"))      # foreign key references subjects table
    teacher_assignment_id = db.Column(db.Integer, db.ForeignKey('teacher_assignments.id', ondelete="CASCADE"))      # foreign key references assignments table
    marks = db.Column(db.Integer)
    student = db.relationship(
        'Student',
        backref = "students_marks",
        passive_deletes=True)
    
    subject = db.relationship(
        'Subject',
        backref = "subjects_marks",
        passive_deletes=True)
    
    teacher_assignment = db.relationship(
        'Assignment',
        backref = "teacher_marks",
        passive_deletes=True)

    def __repr__(self):
        return f"<Student {self.id}>"

    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}
