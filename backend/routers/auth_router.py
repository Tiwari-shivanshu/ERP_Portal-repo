from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import get_db
import models, schemas
from auth import hash_password, verify_password, create_access_token

router = APIRouter(tags=["Authentication"])


@router.post("/login", response_model=schemas.TokenResponse)
def login(request: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(
        models.User.user_name == request.user_name,
        models.User.designation == request.designation
    ).first()

    if not user or not verify_password(request.user_password, user.user_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username, password, or designation"
        )

    token = create_access_token(data={"sub": user.user_name, "role": user.designation})

    # Get full name
    full_name = user.user_name
    if user.designation == "student" and user.student:
        full_name = f"{user.student.first_name} {user.student.last_name}"
    elif user.designation == "admin" and user.admin:
        full_name = f"{user.admin.first_name} {user.admin.last_name}"

    return schemas.TokenResponse(
        access_token=token,
        token_type="bearer",
        designation=user.designation,
        user_name=user.user_name,
        full_name=full_name
    )
