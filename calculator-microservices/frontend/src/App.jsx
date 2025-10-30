import React, { useState } from "react";
import axios from "axios";
import { Container, Form, Button, Alert } from "react-bootstrap";

export default function App() {
    // State for inputs, result, error, and loading
    const [a, setA] = useState("");
    const [b, setB] = useState("");
    const [operation, setOperation] = useState("sum");
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);

    // Map UI operation names to service names
    const mapOperationToService = (op) => {
        if (op === "difference") return "diff";
        if (op === "product") return "prod";
        if (op === "division") return "div";
        return op;
    };

    // Get symbol for display
    const getOperationSymbol = (op) => {
        if (op === "sum") return "+";
        if (op === "difference") return "-";
        if (op === "product") return "×";
        if (op === "division") return "÷";
        return "?";
    };

    // Handle calculation
    const handleCalculate = async () => {
        if (!a || !b) {
            setError("Please enter both numbers.");
            return;
        }

        setError(null);
        setResult(null);
        setLoading(true);

        try {
            const response = await axios.post("http://localhost:8000/calculate", {
                a: parseFloat(a),
                b: parseFloat(b),
                operation: mapOperationToService(operation),
            });

            const equation = `${a} ${getOperationSymbol(operation)} ${b} = ${response.data.result}`;
            setResult({ value: response.data.result, equation });
        } catch (err) {
            const errorMsg = err.response?.data?.detail || err.message || "Service temporarily unavailable.";
            setError(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="d-flex justify-content-center align-items-center min-vh-100 bg-dark">
            <div className="w-100" style={{ maxWidth: "400px" }}>
                {/* Title */}
                <h1 className="text-white text-center mb-4">Calculator Microservices</h1>

                {/* Form with stacked fields */}
                <Form className="space-y-3">
                    {/* Number A input */}
                    <Form.Group className="mb-3">
                        <Form.Control
                            type="number"
                            placeholder="Number A"
                            value={a}
                            onChange={(e) => setA(e.target.value)}
                            className="no-spinner"
                            disabled={loading}
                        />
                    </Form.Group>

                    {/* Number B input */}
                    <Form.Group className="mb-3">
                        <Form.Control
                            type="number"
                            placeholder="Number B"
                            value={b}
                            onChange={(e) => setB(e.target.value)}
                            className="no-spinner"
                            disabled={loading}
                        />
                    </Form.Group>

                    {/* Operation select */}
                    <Form.Group className="mb-3">
                        <Form.Select
                            value={operation}
                            onChange={(e) => setOperation(e.target.value)}
                            disabled={loading}
                        >
                            <option value="sum">Sum (+)</option>
                            <option value="difference">Difference (-)</option>
                            <option value="product">Product (×)</option>
                            <option value="division">Division (÷)</option>
                        </Form.Select>
                    </Form.Group>

                    {/* Calculate button */}
                    <Button
                        variant="primary"
                        onClick={handleCalculate}
                        disabled={loading}
                        block
                        className="mb-3"
                    >
                        {loading ? "Calculating..." : "Calculate"}
                    </Button>
                </Form>

                {/* Result */}
                {result && (
                    <Alert variant="success">
                        <code className="d-block text-center mb-2">{result.equation}</code>
                        <div className="text-center">Result: {result.value}</div>
                    </Alert>
                )}

                {/* Error */}
                {error && (
                    <Alert variant="danger" className="text-center">
                        {error}
                    </Alert>
                )}
            </div>
        </Container>
    );
}