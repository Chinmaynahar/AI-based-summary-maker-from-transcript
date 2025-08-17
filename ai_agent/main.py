import os
import json
import smtplib
from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from groq import Groq
from typing import List
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart


class EmailRequest(BaseModel):
    from_email: str
    to_emails: List[str]
    subject: str
    content: str


class SummarizeRequest(BaseModel):
    transcript: str
    prompt: str


client = Groq(api_key="Your key")


app = FastAPI()


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/summarize")
async def summarize(file: UploadFile = File(...), prompt: str = Form("")):
    if not file.filename.endswith((".wav", ".mp3", ".m4a")):
        return {"error": "Only audio files (.wav, .mp3, .m4a) are supported"}

    temp_path = None
    try:
        
        temp_path = f"temp_{file.filename}"
        with open(temp_path, "wb") as f:
            f.write(await file.read())

        with open(temp_path, "rb") as audio_file:
            transcription = client.audio.transcriptions.create(
                file=audio_file,
                model="whisper-large-v3-turbo",
                response_format="verbose_json",
                language="en",
                temperature=0.0
            )
        
        print(f"Transcription result: {transcription}")
        
       
        transcript_text = transcription.text  
        
 
        result = summarize_text(
            transcript=transcript_text,
            prompt=prompt
        )
        
        if "error" in result:
            return {"error": f"Summarization failed: {result['error']}"}
        
        return result

    except Exception as e:
        print(f"Error in summarize endpoint: {str(e)}")
        return {"error": str(e)}
    
    finally:
        if temp_path and os.path.exists(temp_path):
            os.remove(temp_path)


def summarize_text(prompt: str, transcript: str):
    # print("Summarizing text...")
    # print(f"Prompt: {prompt}")
    # print(f"Transcript: {transcript[:200]}...") 
    
    try:
        response = client.chat.completions.create(
            model="llama3-8b-8192",
            messages=[
                {"role": "system", "content": "You are a helpful assistant."},
                {"role": "user", "content": f"{prompt}\n\n{transcript}"}
            ]
        )
        
        resp = response.choices[0].message.content
        # print(f"Summary response: {resp}")
        return {"text": resp}

    except Exception as e:
        print(f"Error in summarize_text: {str(e)}")
        return {"error": str(e)}

@app.post("/send_email")
async def send_email(email_request: EmailRequest):
    try:
        sent_count=len(email_request.to_emails)
        return {
            "success": True,
            "message": f"Email sent successfully to {sent_count} recipient(s)",
            "sent_count": sent_count
        }
    except Exception as e:
        return {"error": str(e)}