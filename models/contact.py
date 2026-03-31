from models import db


class Contact(db.Model):
    __tablename__ = "contacts"

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50))
    email = db.Column(db.String(100))
    message = db.Column(db.Text)
    subject = db.Column(db.String(100))
    
    status = db.Column(db.String(20), default="pending")  # pending, approved, rejected

    created_at = db.Column(db.DateTime, default=db.func.current_timestamp())

    def to_dict(self):
        return {c.name: getattr(self, c.name) for c in self.__table__.columns}