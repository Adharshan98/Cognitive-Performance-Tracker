from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import config
import database
import services.session_service as svc

# Initialize Database
database.init_db()

app = FastAPI(title="ClassIQ Pedagogical API")

# Add CORS so React frontend can call it
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Models ---
class LoginRequest(BaseModel):
    teacher_id: str
    password: str

class CreateSessionRequest(BaseModel):
    teacher_id: str
    topic: str
    question: str
    threshold: int = 75

class SubmitResponseRequest(BaseModel):
    session_code: str
    student_name: str
    response: str

# --- Endpoints ---

@app.post("/api/login")
def login(req: LoginRequest):
    creds = config.TEACHER_CREDENTIALS
    if req.teacher_id in creds and creds[req.teacher_id] == req.password:
        return {"success": True, "teacher_id": req.teacher_id}
    raise HTTPException(status_code=401, detail="Invalid Teacher ID or password")

@app.post("/api/sessions")
def create_session(req: CreateSessionRequest):
    code = svc.create_session(
        teacher_id=req.teacher_id,
        topic=req.topic,
        question=req.question,
        threshold=req.threshold
    )
    return {"success": True, "session_code": code}

@app.get("/api/sessions/{teacher_id}")
def get_teacher_sessions(teacher_id: str):
    sessions = svc.get_teacher_sessions(teacher_id)
    # attach basic summary for each
    for s in sessions:
        summary = svc.get_session_summary(s["session_code"])
        s["summary"] = summary
    return sessions

@app.get("/api/session/{session_code}")
def get_live_session(session_code: str):
    session = svc.get_session(session_code)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    summary = svc.get_session_summary(session_code)
    subs = svc.get_submissions(session_code)
    gaps = svc.get_concept_gaps(session_code)
    
    # Check for Plagiarism risks across all submissions
    plag_mean = sum(s.get("plagiarism_rate", 0) for s in subs) / len(subs) if subs else 0
    
    return {
        "session": session,
        "summary": summary,
        "submissions": subs,
        "gaps": gaps,
        "plag_mean": plag_mean
    }

@app.post("/api/session/{session_code}/close")
def close_session(session_code: str):
    session = svc.get_session(session_code)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    svc.close_session(session_code)
    inference = svc.generate_session_inference(session_code)
    return {"success": True, "inference": inference}

@app.post("/api/submissions")
def submit_student_response(req: SubmitResponseRequest):
    session = svc.get_session(req.session_code)
    if not session:
        return {"success": False, "message": "Session not found."}
    if not session["is_active"]:
        return {"success": False, "message": "Session is closed."}
        
    success, message, score, status, reason, missing_kw_text = svc.submit_student_response(
        req.session_code, req.student_name, req.response,
        topic=session["topic"], threshold=session["threshold"],
    )
    
    if success:
        return {
            "success": True,
            "score": score,
            "status": status,
            "reason": reason,
            "missing_keywords": [k for k in missing_kw_text.split(" | ") if k],
        }
    else:
        return {"success": False, "message": message}

# Topic Idea Generator helper
@app.get("/api/topics/suggest/{topic}")
def suggest_question(topic: str):
    suggestion = config.generate_question(topic)
    clusters = config.get_topic_clusters(topic)
    return {
        "question": suggestion,
        "clusters": [c[0] for c in clusters] if clusters else []
    }
