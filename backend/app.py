from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai as genai
import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# 🔴 READ KEY SAFELY
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY environment variable not set")

genai.configure(api_key=GEMINI_API_KEY)

model = genai.GenerativeModel("gemini-2.5-flash")

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class Message(BaseModel):
    text: str
    lang: str

@app.get("/")
def root():
    return {"status": "Gemini backend running"}

@app.post("/chat")
def chat(msg: Message):
    try:
        prompt = (
            "You are a helpful assistant.\n"
            "Reply in the SAME language as the user's input.\n"
            "Answer the question clearly.\n\n"
            f"User: {msg.text}"
        )

        response = model.generate_content(prompt)

        if not response.text:
            raise ValueError("Empty response from Gemini")

        return {"reply": response.text}

    except Exception as e:
        print("🔥 Gemini error:", e)
        raise HTTPException(status_code=500, detail=str(e))
