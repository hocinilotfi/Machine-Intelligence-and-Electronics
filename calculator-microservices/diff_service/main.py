from fastapi import FastAPI
from pydantic import BaseModel, condecimal

app = FastAPI()

class Numbers(BaseModel):
    a: condecimal()
    b: condecimal()

# Calculate the difference of two decimal numbers
@app.post("/diff")
def sum_numbers(numbers: Numbers):
    return {"result": numbers.a - numbers.b}
