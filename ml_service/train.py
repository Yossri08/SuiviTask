# ml_service/train.py
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error
import joblib
import requests
import json

# URL de l'API des tâches
TASKS_API = "http://localhost:3000/api/tasks"

# Chemin pour sauvegarder le modèle
MODEL_PATH = "model_priority1.pkl"

# Mapping pour complexité et impact
COMPLEXITY_MAP = {"low": 0, "meduim": 1, "medium": 1, "high": 2}
IMPACT_MAP = {"low": 0, "medium": 1, "high": 2}

def load_data():
    response = requests.get(TASKS_API)
    tasks = response.json()
    df = pd.DataFrame(tasks)
    return df

def preprocess(df):
    # Convertir deadline en datetime et gérer tz
    df['deadline'] = pd.to_datetime(df['deadline']).dt.tz_localize(None)

    # Calculer days_left
    now = pd.Timestamp.now()
    df['days_left'] = (df['deadline'] - now).dt.days

    # Numeriser les colonnes catégorielles
    df['complexity'] = df['complexity'].map(COMPLEXITY_MAP).fillna(1)
    df['impact'] = df['impact'].map(IMPACT_MAP).fillna(1)
    df['is_blocking'] = df['isBlocking'].astype(int)

    # Compter le nombre de dépendances
    def count_dependencies(dep_str):
        try:
            deps = json.loads(dep_str)
            return len(deps)
        except:
            return 0

    df['num_dependencies'] = df['dependencies'].apply(count_dependencies)

    # Remplir les valeurs manquantes pour priorityScoreByManager
    df['priorityScoreByManager'] = df['priorityScoreByManager'].fillna(df['priorityScore'].mean())

    # Sélectionner les features et la target
    feature_cols = ['days_left', 'estimatedTime', 'complexity', 'impact', 'is_blocking', 'num_dependencies', 'priorityScoreByManager']
    X = df[feature_cols]
    y = df['priorityScore']

    return X, y

def train_model():
    df = load_data()
    
    X, y = preprocess(df)

    # Split train/test
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Créer et entraîner le modèle
    model = RandomForestRegressor(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    # Évaluer le modèle
    preds = model.predict(X_test)
    mae = mean_absolute_error(y_test, preds)
    print(f"MAE sur test set: {mae:.2f}")

    # Sauvegarder le modèle
    joblib.dump(model, MODEL_PATH)
    print(f"✅ Modèle sauvegardé dans {MODEL_PATH}")

if __name__ == "__main__":
    train_model()
