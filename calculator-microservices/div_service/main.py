from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, condecimal

app = FastAPI()

class Numbers(BaseModel):
    a: condecimal()
    b: condecimal()
    
# Calculate the division of two decimal numbers
@app.post("/div")
def div_numbers(numbers: Numbers):
    if numbers.b == 0:
        raise HTTPException(status_code=400, detail="Division by zero not allowed")
    return {"result": numbers.a / numbers.b}
