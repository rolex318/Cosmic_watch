from fastapi import APIRouter

router = APIRouter()

@router.get("/asteroids")
def get_asteroids():
    return {"message": "Asteroid route working"}
