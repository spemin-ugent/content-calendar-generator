from __future__ import annotations

import os
import json
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__, static_folder="public", static_url_path="/content-calendar-generator")
CORS(app)

api_key = os.getenv("OPENAI_API_KEY")
model = os.getenv("OPENAI_MODEL", "gpt-5-nano")

client = OpenAI(api_key=api_key) if api_key else None

@app.get("/content-calendar-generator/")
def index():
    return send_from_directory("public", "index.html")

@app.post("/content-calendar-generator/api/generate")
def generate():
    data = request.get_json(silent=True) or {}

    business_niche = (data.get("niche") or "").strip()
    frequency = (data.get("frequency") or "Daily").strip()
    platforms = (data.get("platforms") or "Instagram, TikTok").strip()
    goal = (data.get("goal") or "Brand Awareness").strip()
    language = (data.get("language") or "English").strip() or "English"

    if not api_key or client is None:
        return jsonify({"error": "OpenAI API key is not configured."}), 500

    if not business_niche:
        return jsonify({"error": "Business niche is required."}), 400

    prompt = (
        f"Create a 30-day social media content calendar for a business in the {business_niche} niche.\n\n"
        f"Goal: {goal}\n"
        f"Platforms: {platforms}\n"
        f"Frequency: {frequency}\n"
        f"Language: {language}\n\n"
        "Requirements:\n"
        "- Generate exactly 30 entries (Day 1 to Day 30).\n"
        "- For each day, provide a 'day', 'topic', 'idea', and 'format' (e.g., Reel, Carousel, Photo, Story).\n"
        "- Ensure the content strategy is cohesive and aligned with the goal.\n"
        "- Return ONLY a JSON object with a key 'calendar' containing an array of these 30 objects."
    )

    try:
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You are a professional social media manager and content strategist."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"}
        )
        
        result_text = response.choices[0].message.content.strip()
        result = json.loads(result_text)
        
        return jsonify(result)
    except Exception as exc:
        return jsonify({"error": str(exc) or "Unexpected error during calendar generation."}), 500

if __name__ == "__main__":
    port = int(os.getenv("PORT", "3007"))
    app.run(host="0.0.0.0", port=port)
