FROM python:3.11-slim

WORKDIR /app

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy all application files (frontend and backend)
COPY . .

# Expose web & API port
EXPOSE 3000

ENV PORT=3000
ENV PYTHONUNBUFFERED=1

# Run with zero secret keys required out of the box
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "3000"]
