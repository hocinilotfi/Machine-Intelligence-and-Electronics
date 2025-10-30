# Calculator Microservices
![alt text](calculator-microservices.gif)
This repository is a small demo of a calculator implemented as microservices. Each arithmetic operation is its own FastAPI microservice. A gateway routes calculation requests to the appropriate service, and a React frontend provides a simple UI.

## Architecture

- gateway: FastAPI service that exposes a single `/calculate` endpoint. It routes incoming calculation requests to the operation-specific microservices.
- sum_service, diff_service, prod_service, div_service: FastAPI microservices that each expose one endpoint (`/sum`, `/diff`, `/prod`, `/div`) and return a JSON object with the result.
- frontend: React app that lets users enter two numbers and choose an operation. It sends requests to the gateway.
- docker-compose.yml ties everything together and exposes ports for the gateway and frontend.

## Project structure

The repository layout (top-level files and folders):

- `docker-compose.yml` - Compose file that defines services and exposed ports.
- `gateway/`
  - `Dockerfile` - Docker image build for the gateway.
  - `main.py` - FastAPI gateway that routes calculation requests to operation services.
- `sum_service/`, `diff_service/`, `prod_service/`, `div_service/`
  - `Dockerfile` - Docker image build for each microservice.
  - `main.py` - FastAPI app implementing the respective operation endpoint (`/sum`, `/diff`, `/prod`, `/div`).
- `frontend/`
  - `Dockerfile` - Docker image build for the React frontend.
  - `package.json` - frontend dependencies and scripts.
  - `public/index.html` - HTML entry page.
  - `src/App.jsx` - main React component and UI.
  - `src/index.jsx`, `src/index.css` - app bootstrap and styles.

Diagram (simplified):

Frontend (3000) ---> Gateway (8000) ---> Operation services (internal)

## Services & Endpoints

- Gateway
  - POST /calculate
  - Request body: { "a": number, "b": number, "operation": string }
  - Supported operations: `sum`, `diff`, `prod`, `div`

- Sum service
  - POST /sum
  - Body: { "a": number, "b": number }
  - Response: { "result": a + b }

- Diff service
  - POST /diff
  - Body: { "a": number, "b": number }
  - Response: { "result": a - b }

- Prod service
  - POST /prod
  - Body: { "a": number, "b": number }
  - Response: { "result": a * b }

- Div service
  - POST /div
  - Body: { "a": number, "b": number }
  - Response: { "result": a / b }
  - On division by zero returns HTTP 400 with detail message.

## Example request (gateway)

POST http://localhost:8000/calculate

Request JSON:

{
  "a": 12,
  "b": 3,
  "operation": "sum"
}

Response JSON:

{
  "result": 15
}

## Notable implementation details

- The gateway uses `httpx.AsyncClient` to forward requests to services. Service hostnames used inside Docker are the service names from `docker-compose.yml` (for example `http://sum-service:8000/sum`).
- Each microservice validates inputs with Pydantic models. Decimal-like types (`condecimal`) are used in the services to handle numeric input.
- The React frontend uses Axios and calls `http://localhost:8000/calculate` when running locally. It maps UI-friendly operation names (`difference`, `product`, `division`) to the service operation names.

## How to run (development)

Requirements:
- Docker and docker-compose installed on your machine.

Start everything with docker-compose from the repository root:

```bash
docker compose up --build
```

This will:
- Build and run the gateway on port 8000 (exposed to the host).
- Build and run the frontend on port 3000 (exposed to the host).
- Start the four operation services (not directly exposed to the host; the gateway calls them by service name).

Open the frontend in your browser at:

http://localhost:3000

Or call the gateway directly (e.g., with curl):

```bash
curl -X POST http://localhost:8000/calculate \
  -H "Content-Type: application/json" \
  -d '{"a":5, "b":2, "operation":"prod"}'
```

## Code snippets

Gateway: calculate endpoint (routing to services)

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import httpx

app = FastAPI()

SERVICES = {
    "sum": "http://sum-service:8000/sum",
    "diff": "http://diff-service:8000/diff",
    "prod": "http://prod-service:8000/prod",
    "div": "http://div-service:8000/div",
}

class CalculationRequest(BaseModel):
    a: float
    b: float
    operation: str

@app.post("/calculate")
async def calculate(request: CalculationRequest):
    operation = request.operation.lower()
    if operation not in SERVICES:
        raise HTTPException(status_code=400, detail="Unsupported operation")

    service_url = SERVICES[operation]
    async with httpx.AsyncClient() as client:
        response = await client.post(service_url, json=request.dict())
        response.raise_for_status()
        return response.json()

```

One microservice (division) example with validation and error handling:

```python
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, condecimal

app = FastAPI()

class Numbers(BaseModel):
    a: condecimal()
    b: condecimal()

@app.post("/div")
def div_numbers(numbers: Numbers):
    if numbers.b == 0:
        raise HTTPException(status_code=400, detail="Division by zero not allowed")
    return {"result": numbers.a / numbers.b}

```

Frontend snippet (calling the gateway using Axios):

```javascript
axios.post('http://localhost:8000/calculate', {
  a: parseFloat(a),
  b: parseFloat(b),
  operation: 'sum'
}).then(res => console.log(res.data))
  .catch(err => console.error(err))
```

## License

This project is provided as-is for demo and learning purposes.
