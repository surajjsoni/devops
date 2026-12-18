"""Simple command-line calculator in Python."""


def add(a: float, b: float) -> float:
    return a + b


def subtract(a: float, b: float) -> float:
    return a - b


def multiply(a: float, b: float) -> float:
    return a * b


def divide(a: float, b: float) -> float:
    if b == 0:
        raise ZeroDivisionError("Cannot divide by zero.")
    return a / b


def modulo(a: float, b: float) -> float:
    if b == 0:
        raise ZeroDivisionError("Cannot perform modulo by zero.")
    return a % b


def power(a: float, b: float) -> float:
    return a ** b


OPERATIONS = {
    "+": ("Addition", add),
    "-": ("Subtraction", subtract),
    "*": ("Multiplication", multiply),
    "/": ("Division", divide),
    "%": ("Modulo", modulo),
    "**": ("Exponent", power),
}


def format_number(value: float) -> str:
    """Format whole floats without trailing .0 for cleaner output."""
    if value.is_integer():
        return str(int(value))
    return f"{value:.10g}"


def calculate(num1: float, operator: str, num2: float) -> float:
    if operator not in OPERATIONS:
        supported = ", ".join(OPERATIONS.keys())
        raise ValueError(f"Unsupported operator '{operator}'. Choose from: {supported}")
    _, func = OPERATIONS[operator]
    return func(num1, num2)


def get_number(prompt: str) -> float:
    while True:
        raw = input(prompt).strip()
        try:
            return float(raw)
        except ValueError:
            print("Invalid number. Please enter a valid numeric value.")


def get_operator() -> str:
    supported = ", ".join(OPERATIONS.keys())
    while True:
        op = input(f"Enter operator ({supported}) or 'q' to quit: ").strip()
        if op.lower() in {"q", "quit", "exit"}:
            return "q"
        if op in OPERATIONS:
            return op
        print(f"Invalid operator. Choose one of: {supported}")


def main() -> None:
    print("Simple Python Calculator")
    print("Operations: + (add), - (subtract), * (multiply), / (divide), % (modulo), ** (power)")
    print("Type 'q' at the operator prompt to exit.\n")

    while True:
        operator = get_operator()
        if operator == "q":
            print("Goodbye!")
            break

        num1 = get_number("Enter first number: ")
        num2 = get_number("Enter second number: ")

        try:
            result = calculate(num1, operator, num2)
            print(f"Result: {format_number(num1)} {operator} {format_number(num2)} = {format_number(result)}\n")
        except ZeroDivisionError as err:
            print(f"Error: {err}\n")


if __name__ == "__main__":
    main()
