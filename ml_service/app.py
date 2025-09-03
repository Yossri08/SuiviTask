# ml_service/app.py
from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import joblib
import json

app = Flask(__name__)
CORS(app)

# Charger le modèle entraîné
MODEL_PATH = "model_priority1.pkl"
model = joblib.load(MODEL_PATH)

# Mapping pour complexité et impact
COMPLEXITY_MAP = {"low": 0, "meduim": 1, "medium": 1, "high": 2}
IMPACT_MAP = {"low": 0, "medium": 1, "high": 2}

def preprocess_input(data):
    # Vérifier que les champs requis sont présents
    required_fields = ["deadline", "estimatedTime", "complexity", "impact", "isBlocking", "dependencies", "priorityScoreByManager"]
    for f in required_fields:
        if f not in data:
            raise ValueError(f"Champ requis manquant: {f}")

    # Deadline → days_left
    deadline = pd.to_datetime(data.get("deadline")).tz_localize(None)
    days_left = (deadline - pd.Timestamp.now()).days

    # Complexité et impact numériques
    complexity = COMPLEXITY_MAP.get(data.get("complexity"), 1)
    impact = IMPACT_MAP.get(data.get("impact"), 1)
    is_blocking = int(data.get("isBlocking", False))

    # Nombre de dépendances
    deps_str = data.get("dependencies", "[]")
    try:
        num_dependencies = len(json.loads(deps_str))
    except:
        num_dependencies = 0

    # priorityScoreByManager
    priority_by_manager = data.get("priorityScoreByManager", 0)

    # Créer array des features
    X = [[days_left, data.get("estimatedTime", 0), complexity, impact, is_blocking, num_dependencies, priority_by_manager]]
    return X

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()
        X = preprocess_input(data)
        pred = model.predict(X)[0]
        return jsonify({
            "message": "✅ Score prédit avec succès",
            "predictedScore": float(pred)
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(port=5001)
