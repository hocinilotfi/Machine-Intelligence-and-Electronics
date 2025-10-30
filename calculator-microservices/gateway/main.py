from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import httpx
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# CORS : Authorizing frontend access from specific origins
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]


# Middleware setup for CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mapping of operations to their respective microservice URLs
SERVICES = {
    "sum": "http://sum-service:8000/sum",
    "diff": "http://diff-service:8000/diff",
    "prod": "http://prod-service:8000/prod",
    "div": "http://div-service:8000/div",
}

# Request model for calculation
class CalculationRequest(BaseModel):
    a: float  
    b: float
    operation: str

# Endpoint to handle calculation requests and route them to appropriate microservices
@app.post("/calculate")
async def calculate(request: CalculationRequest):
    operation = request.operation.lower()
    if operation not in SERVICES:
        raise HTTPException(status_code=400, detail="Unsupported operation")

    service_url = SERVICES[operation]
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(service_url, json=request.dict())
            response.raise_for_status()  # Raise exception if 4xx/5xx
            return response.json()
    except httpx.ConnectError:
        raise HTTPException(status_code=503, detail=f"Service '{operation}' temporairement indisponible")
    except httpx.HTTPStatusError as e:
        raise HTTPException(status_code=e.response.status_code, detail=e.response.text)
    except Exception:
        raise HTTPException(status_code=500, detail="Erreur interne")