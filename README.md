Intern ID- CITS2218

# XGBoost Credit Risk Assessment Dashboard

An interactive dashboard for credit risk assessment powered by an XGBoost machine learning model.

## Project Structure
- `frontend/`: React + Vite frontend application.
- `server.py`: Flask API for training models and handling data uploads.
- `train_model.py`: Python script to train the XGBoost classifier.

## Quick Start

### 1. Start the Backend API
You will need Python installed. Open a terminal in the project root:

```bash
# Install required Python packages
python -m pip install flask flask-cors xgboost pandas scikit-learn numpy

# Start the Flask server
python server.py
```
The server will run on `http://localhost:5000`.

### 2. Start the Frontend Dashboard
You will need Node.js installed. Open a new terminal and navigate to the frontend folder:

```bash
cd frontend

# Install Node dependencies
npm install

# Start the Vite development server
npm run dev
```
Click the local link shown in your terminal (usually `http://localhost:5173`) to view the dashboard.

## Features
- **Custom Dataset Upload:** Train the XGBoost model on your own CSV data directly from the browser UI.
- **Explainable AI:** Dynamic SHAP waterfall charts to explain credit decisions.
- **Interactive Decision Trees:** Visual exploration of the trained XGBoost trees.
