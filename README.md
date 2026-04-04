# 🏡 Bangalore House Price Prediction

A full-stack Machine Learning web application that predicts real estate prices in Bangalore based on property features.
This project converts a Jupyter Notebook model into a production-ready system using a Flask backend and a React + Tailwind frontend.

---

## 🚀 Features

* 📊 ML-based price prediction
* ⚡ Fast REST API using Flask
* 🎨 Modern UI with React + Tailwind CSS
* 📍 Location-based predictions
* 💰 Output in Lakhs & Rupees (INR)

---

## 🏗️ Project Structure

server/ → Flask backend

* app.py → API endpoints
* util.py → Model logic
* model.pickle → Trained model
* columns.json → Feature columns
* requirements.txt → Dependencies

client/ → React frontend

* src/App.jsx → Main UI
* src/main.jsx → Entry point
* src/index.css → Styling

Other files:

* Real_Estate_Price_Prediction.ipynb → Model training & EDA
* Bengaluru_House_Data.csv → Dataset 
* .gitignore
* README.md

---

## 📊 Dataset

* Dataset: Bangalore House Price Dataset
* Source: Kaggle
* File: `Bengaluru_House_Data.csv` 

---

## ⚙️ Setup Instructions

### 🔹 Backend

cd server
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py

Runs on: http://127.0.0.1:5000

---

### 🔹 Frontend

cd client
npm install
npm run dev

---

### 🔹 Production Build

cd client && npm run build
cd ../server && python app.py

---

## 🔌 API Endpoints

GET /get_location_names

POST /predict_price

Example Request:
{
"location": "HSR Layout",
"sqft": 1200,
"bath": 2,
"bhk": 3
}

Example Response:
{
"estimated_price_lakhs": 53.04,
"estimated_price_rupees": 5304000,
"currency": "INR"
}

---

## 🧠 Model Details

* Algorithm: Linear Regression
* Features: Location, Area (sqft), BHK, Bathrooms

Note: Model output is in Lakhs (100 = ₹1 Crore)

---

## ☁️ Deployment

Set API URL in frontend:
VITE_API_URL=https://your-backend-url.com

---

## 🛠️ Troubleshooting

* Backend not starting → Check model.pickle & columns.json
* No locations → Ensure API is running
* Notebook issues → Ensure CSV file is in project root

---

## 📌 Future Improvements

* Add advanced ML models (Random Forest, XGBoost)
* Improve accuracy with better feature engineering
* Deploy to cloud (Render / AWS)
* Add map-based visualization

---

## 👨‍💻 Author

Harshit Mishra

---

## ⭐ Support

If you like this project, give it a ⭐ on GitHub!