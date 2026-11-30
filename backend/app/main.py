from contextlib import asynccontextmanager

from fastapi import FastAPI

from . import database
from .routes import router


@asynccontextmanager
async def lifespan(app):
    database.init()
    yield


app = FastAPI(title="DukaanSaathi AI", lifespan=lifespan)
app.include_router(router)
