class Config:
    SECRET_KEY = 'alekhya123'
    SQLALCHEMY_DATABASE_URI = "postgresql://postgres:Alekhya@localhost:5432/school_app1"
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    PAGE_LIMIT = 2; # number of record per page limit for teachers and students 