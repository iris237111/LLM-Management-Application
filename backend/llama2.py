from flask import Flask, request, Response, stream_with_context
import requests

app = Flask(__name__)

@app.route("/api/ask", methods=["POST"])
def ask_model():
    data = request.get_json()
    model_name = data.get("model", "").lower()
    prompt = data.get("prompt", "")

    if model_name != "llama2":
        return {"error": "Unsupported model"}, 400

    def generate():
        try:
            with requests.post(
                "http://localhost:11434/api/generate",
                json={
                    "model": model_name,
                    "prompt": prompt,
                    "stream": True
                },
                headers={"Content-Type": "application/json"},
                stream=True,
            ) as r:
                for line in r.iter_lines():
                    if line:
                        try:
                            json_data = line.decode("utf-8")
                            yield json_data + "\n"
                        except Exception:
                            continue
        except Exception as e:
            yield f"Erreur: {str(e)}"

    return Response(stream_with_context(generate()), content_type="text/plain")