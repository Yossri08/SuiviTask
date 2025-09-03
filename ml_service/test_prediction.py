# ml_service/test_prediction.py

import pandas as pd
import json
import requests
import joblib
from sklearn.metrics import mean_absolute_error

# URL de l'API pour récupérer les tâches
TASKS_API = "http://localhost:3000/api/tasks"

# Chemin vers le modèle sauvegardé
MODEL_PATH = "model_priority1.pkl"

# Mapping pour complexité et impact
COMPLEXITY_MAP = {"low": 0, "meduim": 1, "medium": 1, "high": 2}
IMPACT_MAP = {"low": 0, "medium": 1, "high": 2}

def count_dependencies(dep_str):
    try:
        deps = json.loads(dep_str)
        return len(deps)
    except:
        return 0

def preprocess_task(task):
    df = pd.DataFrame([task])
    
    df['deadline'] = pd.to_datetime(df['deadline']).dt.tz_localize(None)
    now = pd.Timestamp.now()
    df['days_left'] = (df['deadline'] - now).dt.days
    
    df['complexity'] = df['complexity'].map(COMPLEXITY_MAP).fillna(1)
    df['impact'] = df['impact'].map(IMPACT_MAP).fillna(1)
    df['is_blocking'] = df['isBlocking'].astype(int)
    df['num_dependencies'] = df['dependencies'].apply(count_dependencies)
    
    if 'priorityScoreByManager' not in df.columns or df['priorityScoreByManager'].isna().all():
        df['priorityScoreByManager'] = 50

    feature_cols = ['days_left', 'estimatedTime', 'complexity', 'impact', 'is_blocking', 'num_dependencies', 'priorityScoreByManager']
    X = df[feature_cols]
    
    return X

def main():
    # Charger le modèle
    model = joblib.load(MODEL_PATH)
    
    # Récupérer toutes les tâches
    response = requests.get(TASKS_API)
    tasks = response.json()
    
    if not tasks:
        print("❌ Pas de tâches récupérées depuis l'API")
        return
    
    y_true = []
    y_pred = []
    
    print("=== TEST PREDICTIONS SUR TOUTES LES TÂCHES ===")
    for task in tasks:
        X_task = preprocess_task(task)
        predicted = model.predict(X_task)[0]
        
        true_score = task.get('priorityScore')
        y_pred.append(predicted)
        y_true.append(true_score if true_score is not None else predicted)  # si score manquant, on ignore l'erreur
        
        print(f"Tâche: {task['title']}")
        print(f"PriorityScore réel: {true_score}")
        print(f"PriorityScore prédit: {predicted:.2f}")
        if true_score is not None:
            print(f"Erreur absolue: {abs(predicted - true_score):.2f}")
        print("-"*40)
    
    # Calculer le MAE global
    mae = mean_absolute_error(y_true, y_pred)
    print(f"\nMAE global sur toutes les tâches: {mae:.2f}")

if __name__ == "__main__":
    main()
