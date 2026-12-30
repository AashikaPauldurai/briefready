def ask_gemini(message: str) -> Brief:
    last_error = None
    for model in [MODEL, "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]:
        try:
            r = httpx.post(
                f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"]},
                json={"contents": [{"parts": [{"text": PROMPT + message}]}],
                      "generationConfig": {"responseMimeType": "application/json"}},
                timeout=18,
            )
            r.raise_for_status()
            parts = r.json()["candidates"][0]["content"]["parts"]
            text = "".join(p.get("text", "") for p in parts if not p.get("thought"))
            return Brief(**json.loads(text))
        except Exception as e:
            print("model failed:", model, repr(e))
            last_error = e
    raise last_error