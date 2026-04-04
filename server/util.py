import json
import os
import pickle

import numpy as np
import pandas as pd

__data_columns = None
__locations = None
__location_name_map = None
__model = None


def load_saved_artifacts():
    """Load the saved model and the data column structure from disk."""
    global __data_columns, __locations, __location_name_map, __model

    base_path = os.path.dirname(os.path.abspath(__file__))
    columns_path = os.path.join(base_path, 'columns.json')
    model_path = os.path.join(base_path, 'model.pickle')

    if not os.path.exists(columns_path):
        raise FileNotFoundError(f'columns.json not found at {columns_path}')
    if not os.path.exists(model_path):
        raise FileNotFoundError(f'model.pickle not found at {model_path}')

    with open(columns_path, 'r', encoding='utf-8') as columns_file:
        data = json.load(columns_file)
        __data_columns = data.get('data_columns') or data.get('columns') or []

    # Assuming the first three columns are sqft, bath, and bhk.
    __locations = __data_columns[3:]
    __location_name_map = {name.lower(): name for name in __locations}

    with open(model_path, 'rb') as model_file:
        __model = pickle.load(model_file)


def get_location_names():
    """Return the list of locations loaded from columns.json."""
    if __locations is None:
        raise ValueError('Model artifacts are not loaded yet.')
    return sorted(__locations)


def get_estimated_price(location, sqft, bath, bhk):
    """Build the feature vector, apply the model, and return the predicted price."""
    if __model is None or __data_columns is None:
        raise ValueError('Model artifacts are not loaded yet.')

    location_key = location.lower().strip() if isinstance(location, str) else ''
    location_name = __location_name_map.get(location_key)

    x = np.zeros(len(__data_columns))
    x[0] = sqft
    x[1] = bath
    x[2] = bhk

    if location_name:
        location_index = __data_columns.index(location_name)
        x[location_index] = 1

    features = pd.DataFrame([x], columns=__data_columns)
    return float(__model.predict(features)[0])
