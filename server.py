from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
# Frontend dan so'rov qabul qilish uchun (production uchun CORS)
CORS(app, resources={r"/ask": {"origins": "*"}})

# API kalit — environment variable'dan
OPENMODEL_API_KEY = os.getenv("OPENMODEL_API_KEY")
# Anthropic format messages endpoint for OpenModel
OPENMODEL_URL = "https://api.openmodel.ai/v1/messages"

@app.route("/ask", methods=["POST"])
def ask():
    data = request.json
    user_message = data.get("message", "")
    
    # Frontend'dan kelgan system_prompt ni olamiz (rollar va fanlar uchun)
    default_prompt = "Siz EduAI — professional ta'lim yordamchisisiz. Javoblaringiz o'zbek tilida, tushunarli, qisqa va ilhomlantiruvchi bo'lishi kerak."
    system_prompt = data.get("system_prompt", default_prompt)

    # OpenModel/Anthropic formati
    payload = {
        "model": "deepseek-v4-flash",
        "system": system_prompt,
        "messages": [
            {"role": "user", "content": user_message}
        ],
        "max_tokens": 2048
    }

    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {OPENMODEL_API_KEY}"
    }

    try:
        response = requests.post(OPENMODEL_URL, json=payload, headers=headers, timeout=120)
        response_data = response.json()
        
        # Javobni ajratib olish (Anthropic formati)
        if "content" in response_data:
            text_block = next((block for block in response_data["content"] if block.get("type") == "text"), None)
            if text_block and "text" in text_block:
                reply = text_block["text"]
            else:
                reply = "Kechirasiz, matnli javob topilmadi."
        else:
            if "error" in response_data:
                reply = f"API Xatosi: {response_data['error'].get('message', 'Nomalum xato')}"
            else:
                reply = "Kechirasiz, hozir javob bera olmayman."
            
        return jsonify({"reply": reply})
        
    except Exception as e:
        return jsonify({"reply": f"Server xatosi: {str(e)}"}), 500

if __name__ == "__main__":
    port = int(os.getenv("PORT", 5001))
    print(f"EduAI orqa (Backend) serveri ishga tushdi - http://localhost:{port}")
    app.run(host="0.0.0.0", port=port, debug=False)
