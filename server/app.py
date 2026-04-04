import os
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from util import get_location_names, get_estimated_price, load_saved_artifacts

_BASE_DIR = os.path.dirname(os.path.abspath(__file__))
_CLIENT_DIST = os.path.normpath(os.path.join(_BASE_DIR, '..', 'client', 'dist'))

app = Flask(__name__)
CORS(app)

# Load saved model artifacts when the server starts.
load_saved_artifacts()

@app.route('/get_location_names', methods=['GET'])
def get_location_names_endpoint():
    """Return the list of available locations for the client dropdown."""
    try:
        locations = get_location_names()
        return jsonify({'locations': locations})
    except Exception as error:
        return jsonify({'error': 'Failed to load location names.', 'details': str(error)}), 500

@app.route('/predict_price', methods=['POST'])
def predict_price_endpoint():
    """Predict the house price for a given location, sqft, bath, and bhk."""
    request_data = request.get_json(force=True, silent=True)
    if not request_data:
        return jsonify({'error': 'Invalid request. JSON body expected.'}), 400

    required_fields = ['location', 'sqft', 'bath', 'bhk']
    missing_fields = [field for field in required_fields if field not in request_data]
    if missing_fields:
        return jsonify({'error': f"Missing fields: {', '.join(missing_fields)}"}), 400

    location = request_data.get('location')
    try:
        sqft = float(request_data.get('sqft'))
        bath = float(request_data.get('bath'))
        bhk = int(request_data.get('bhk'))
    except (TypeError, ValueError) as error:
        return jsonify({'error': 'Invalid numeric input for sqft, bath, or bhk.', 'details': str(error)}), 400

    if sqft <= 0 or bath <= 0 or bhk <= 0:
        return jsonify({'error': 'sqft, bath, and bhk must be positive numbers.'}), 400

    valid_locations = get_location_names()
    if location not in valid_locations:
        return jsonify({
            'error': f'Invalid location: {location}',
            'valid_locations': valid_locations,
        }), 400

    try:
        lakhs = round(float(get_estimated_price(location, sqft, bath, bhk)), 2)
        rupees = int(round(lakhs * 100_000))
        return jsonify({
            'estimated_price_lakhs': lakhs,
            'estimated_price_rupees': rupees,
            'currency': 'INR',
            'model_output_unit': 'lakhs',
        })
    except Exception as error:
        return jsonify({'error': 'Failed to compute prediction.', 'details': str(error)}), 500


@app.route('/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})


@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve_frontend(path):
    """Serve the Vite production build when present (same-origin API + UI)."""
    index_path = os.path.join(_CLIENT_DIST, 'index.html')
    if not os.path.isfile(index_path):
        return jsonify({
            'error': 'Frontend build not found.',
            'hint': 'Run npm install && npm run build in the client/ folder.',
        }), 503
    if path:
        file_path = os.path.join(_CLIENT_DIST, path)
        if os.path.isfile(file_path):
            return send_from_directory(_CLIENT_DIST, path)
    return send_from_directory(_CLIENT_DIST, 'index.html')


if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('FLASK_DEBUG', '').lower() in ('1', 'true', 'yes')
    app.run(host='0.0.0.0', port=port, debug=debug)
