"""
student_app.py — Student-facing Streamlit application.
Cognitive Learning Analytics System — Enhanced UI.

Run with:  streamlit run student_app.py --server.port 8502
"""

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))

import streamlit as st

import database
import services.session_service as svc

# ── Init ──────────────────────────────────────────────────────────────────────

database.init_db()

st.set_page_config(
    page_title="CLAS — Student Portal",
    page_icon="📝",
    layout="centered",
)

st.markdown("""
<style>
@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;600;700;900&display=swap');

html, body, [class*="css"], .stApp { 
    font-family: 'Outfit', sans-serif !important; 
    background: #03030b;
    background-image: 
        radial-gradient(circle at 10% 20%, rgba(37, 117, 252, 0.15) 0%, transparent 40%),
        radial-gradient(circle at 90% 80%, rgba(106, 17, 203, 0.15) 0%, transparent 40%);
    background-attachment: fixed;
    color: #e2e8f0;
}

/* Hide Streamlit Junk */
header {visibility: hidden;}
#MainMenu {visibility: hidden;}
footer {visibility: hidden;}

/* Score badge */
.score-badge {
    text-align: center;
    padding: 3rem 1rem;
    border-radius: 24px;
    margin-bottom: 2rem;
    font-size: 1.2rem;
    font-weight: 600;
    backdrop-filter: blur(15px);
    box-shadow: 0 15px 35px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1);
    transform: perspective(1000px) rotateX(2deg);
    transition: transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1);
}
.score-badge:hover {
    transform: perspective(1000px) rotateX(0deg) translateY(-5px);
}
.score-badge .big-num {
    font-size: 5rem;
    font-weight: 900;
    display: block;
    line-height: 1;
    background: -webkit-linear-gradient(-45deg, #fff, #a0aec0);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    text-shadow: 0 0 30px rgba(255,255,255,0.2);
}
.score-badge .tag {
    font-size: 1.3rem;
    font-weight: 700;
    display: block;
    margin-top: 1rem;
    text-transform: uppercase;
    letter-spacing: 2px;
}

.engaged-card    { background: linear-gradient(135deg, rgba(46,204,113,0.1), rgba(39,174,96,0.25)); border: 1px solid rgba(46,204,113,0.4); color: #fff;}
.partial-card    { background: linear-gradient(135deg, rgba(243,156,18,0.1), rgba(230,126,34,0.25)); border: 1px solid rgba(243,156,18,0.4); color: #fff;}
.disengaged-card { background: linear-gradient(135deg, rgba(231,76,60,0.1), rgba(192,57,43,0.25)); border: 1px solid rgba(231,76,60,0.4); color: #fff;}

/* Metric strip */
.metric-strip {
    display: flex;
    gap: 16px;
    margin: 2rem 0;
}
.metric-box {
    flex: 1;
    background: rgba(16, 20, 32, 0.6);
    border-radius: 16px;
    padding: 1.5rem 0.5rem;
    text-align: center;
    border: 1px solid rgba(255,255,255,0.05);
    backdrop-filter: blur(10px);
    transition: all 0.3s;
}
.metric-box:hover {
    transform: translateY(-3px);
    background: rgba(26, 30, 42, 0.8);
    border-color: rgba(255,255,255,0.1);
    box-shadow: 0 10px 20px rgba(0,0,0,0.3);
}
.metric-box .m-label {
    font-size: 0.8rem;
    color: #94a3b8;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 1px;
}
.metric-box .m-value {
    font-size: 2rem;
    font-weight: 800;
    color: #ffffff;
    margin-top: 8px;
}
.metric-box .m-value.up   { color: #4ade80; text-shadow: 0 0 10px rgba(74,222,128,0.4); }
.metric-box .m-value.down { color: #f87171; text-shadow: 0 0 10px rgba(248,113,113,0.4); }
.metric-box .m-value.neu  { color: #fbbf24; text-shadow: 0 0 10px rgba(251,191,36,0.4); }

/* Weak chips */
.chips-wrap { margin: 1rem 0; display: flex; flex-wrap: wrap; gap: 8px; }
.weak-chip {
    background: rgba(245, 158, 11, 0.1);
    border: 1px solid rgba(245, 158, 11, 0.3);
    color: #fbbf24;
    border-radius: 30px;
    padding: 6px 16px;
    font-size: 0.9rem;
    font-weight: 600;
    backdrop-filter: blur(5px);
    animation: float 3s ease-in-out infinite alternate;
}

/* Tip box */
.tip-box {
    background: linear-gradient(90deg, rgba(14,165,233,0.1), transparent);
    border-left: 4px solid #0ea5e9;
    border-radius: 0 16px 16px 0;
    padding: 1.5rem;
    color: #e0f2fe !important;
    font-size: 1.05rem;
    line-height: 1.6;
}
.tip-box b, .tip-box strong { color: #38bdf8 !important; }

/* Section headers */
.section-title {
    font-size: 0.9rem;
    font-weight: 700;
    letter-spacing: 2px;
    text-transform: uppercase;
    color: #64748b;
    margin: 2rem 0 1rem 0;
}

/* Reasoning row */
.reason-row {
    background: rgba(30,34,53,0.4);
    border-left: 3px solid #6366f1;
    border-radius: 0 12px 12px 0;
    padding: 0.8rem 1.2rem;
    margin: 8px 0;
    color: #c7d2fe;
    font-size: 0.95rem;
}

hr.styled { border: none; border-top: 1px solid rgba(255,255,255,0.05); margin: 2rem 0; }

/* Button Override */
div.stButton > button {
    background: linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%);
    color: white !important;
    font-weight: 700 !important;
    border: none !important;
    border-radius: 12px;
    padding: 0.8rem 2rem;
    font-size: 1.1rem;
    transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
    box-shadow: 0 4px 15px rgba(99, 102, 241, 0.3);
    text-transform: uppercase;
    letter-spacing: 1px;
}
div.stButton > button:hover {
    transform: translateY(-3px) scale(1.02);
    box-shadow: 0 10px 30px rgba(99, 102, 241, 0.5);
}

/* Inputs */
input, textarea {
    background: rgba(255, 255, 255, 0.03) !important;
    border: 1px solid rgba(255,255,255,0.08) !important;
    color: #fff !important;
    border-radius: 12px !important;
    padding: 1rem !important;
    transition: all 0.3s ease !important;
}
input:focus, textarea:focus {
    border-color: #0ea5e9 !important;
    box-shadow: 0 0 20px rgba(14, 165, 233, 0.2) !important;
    background: rgba(255, 255, 255, 0.05) !important;
}

@keyframes float {
    from { transform: translateY(0px); }
    to { transform: translateY(-3px); }
}
</style>
""", unsafe_allow_html=True)


# ── Helpers ───────────────────────────────────────────────────────────────────

def _go(view: str) -> None:
    st.session_state["view"] = view
    st.rerun()


def _gauge_chart(score: float, status: str) -> None:
    """Plotly donut-style gauge showing Understanding %."""
    import plotly.graph_objects as go

    color_map = {
        "Engaged":           "#2ecc71",
        "Partially Engaged": "#f39c12",
        "Disengaged":        "#e74c3c",
    }
    bar_color = color_map.get(status, "#7f8c8d")

    fig = go.Figure(go.Indicator(
        mode="gauge+number+delta",
        value=score,
        delta={"reference": 75, "increasing": {"color": "#2ecc71"}, "decreasing": {"color": "#e74c3c"}},
        number={"suffix": "%", "font": {"size": 48, "color": "#ffffff"}},
        gauge={
            "axis": {"range": [0, 100], "tickcolor": "#555", "tickwidth": 1,
                     "tickvals": [0, 25, 50, 75, 100],
                     "ticktext": ["0", "25", "50", "75", "100"]},
            "bar":  {"color": bar_color, "thickness": 0.28},
            "bgcolor": "#0e1824",
            "borderwidth": 0,
            "steps": [
                {"range": [0, 50],    "color": "#1a0a0a"},
                {"range": [50, 75],   "color": "#1a1000"},
                {"range": [75, 100],  "color": "#0a1a0f"},
            ],
            "threshold": {
                "line": {"color": "#ffffff", "width": 3},
                "thickness": 0.8,
                "value": 75,
            },
        },
        title={"text": "Understanding Score", "font": {"size": 16, "color": "#8faacc"}},
        domain={"x": [0, 1], "y": [0, 1]},
    ))
    fig.update_layout(
        paper_bgcolor="#0e1824",
        font_color="#ffffff",
        height=280,
        margin=dict(t=40, b=10, l=20, r=20),
    )
    st.plotly_chart(fig, use_container_width=True)


def _delta_bar(student_score: float, class_mean: float) -> None:
    """Mini horizontal bar comparing student vs class average."""
    import plotly.graph_objects as go

    fig = go.Figure()
    fig.add_trace(go.Bar(
        y=["Class Avg", "Your Score"],
        x=[class_mean, student_score],
        orientation="h",
        marker_color=["#3d5a80", "#2ecc71" if student_score >= class_mean else "#e74c3c"],
        text=[f"{class_mean:.1f}%", f"{student_score:.1f}%"],
        textfont={"size": 13, "color": "#ffffff"},
        textposition="inside",
    ))
    fig.update_layout(
        paper_bgcolor="#0e1824",
        plot_bgcolor="#0e1824",
        font_color="#ffffff",
        xaxis=dict(range=[0, 105], showgrid=False, zeroline=False,
                   ticksuffix="%", color="#8faacc"),
        yaxis=dict(showgrid=False, color="#c9e4fa"),
        height=140,
        margin=dict(t=10, b=10, l=10, r=20),
        showlegend=False,
    )
    st.plotly_chart(fig, use_container_width=True)


def _improvement_tip(status: str, missing: list[str], score: float, reason: str) -> str:
    if score == 0 and ("Mimics" in reason or "Source:" in reason):
        return "<strong>CRITICAL:</strong> This submission was flagged for invalidity (potential mimicry or copying). Please provide an original explanation in your own words to receive credit."
    if status == "Engaged":
        return "Excellent understanding demonstrated. Consider exploring advanced applications of this concept and connecting it to related topics."
    if missing:
        sample = " | ".join(f"<b>{m}</b>" for m in missing[:3])
        return f"Use more keywords! To strengthen your score, focus on these specific concept areas: {sample}. Try to explain each in your own words before the next session."
    if status == "Partially Engaged":
        return "Explain more clearly! Good start — your response captured some key ideas. Be more specific and include core terminology to push into the Engaged zone."
    return "Explain more clearly! This topic needs more attention. Re-read the material, write one clear sentence explaining the core concept, and use technical vocabulary in your next response."


# ── View: Entry ───────────────────────────────────────────────────────────────

def show_entry() -> None:
    st.markdown("## 📝 Student Learning Portal")
    st.markdown("Enter the **session code** your teacher shared, then your name.")
    st.divider()

    with st.form("entry_form"):
        raw_code = st.text_input("Session Code", placeholder="6-character code (e.g. AB3X7Y)", max_chars=6)
        name     = st.text_input("Your Full Name", placeholder="e.g. Alice Sharma")
        go       = st.form_submit_button("Continue →", use_container_width=True)

    if go:
        code = raw_code.strip().upper()
        name = name.strip()
        if not code:
            st.error("Please enter the session code."); return
        if len(code) != 6:
            st.error("Session code must be exactly 6 characters."); return
        if not name:
            st.error("Please enter your name."); return

        session = svc.get_session(code)
        if session is None:
            st.error(f"No session found for code **{code}**."); return
        if not session["is_active"]:
            st.error(f"Session **{code}** has been closed."); return

        st.session_state["session"]      = session
        st.session_state["student_name"] = name
        _go("answer")


# ── View: Answer ──────────────────────────────────────────────────────────────

def show_answer() -> None:
    session = st.session_state["session"]
    name    = st.session_state["student_name"]

    st.markdown(f"## 👋 Hello, **{name}**!")
    st.markdown(f"**Topic:** {session['topic'].title()}")
    st.divider()
    st.markdown("### 📌 Question")
    st.info(session["question"])
    st.markdown("### ✍️ Your Answer")
    st.caption("Use subject-specific terminology. Your response is evaluated for concept mastery — not graded.")

    with st.form("answer_form"):
        response = st.text_area("Answer", placeholder="Type your answer here…", height=160,
                                label_visibility="collapsed")
        submit   = st.form_submit_button("✅ Submit Answer", use_container_width=True, type="primary")

    if submit:
        if not response.strip():
            st.warning("Please write an answer before submitting."); return

        with st.spinner("Evaluating your response…"):
            success, message, score, status, reason, missing_kw_text = svc.submit_student_response(
                session["session_code"], name, response.strip(),
                topic=session["topic"], threshold=session["threshold"],
            )

        if success:
            st.session_state["result"] = {
                "score":            score,
                "status":           status,
                "reason":           reason,
                "response":         response.strip(),
                "missing_keywords": [k for k in missing_kw_text.split(" | ") if k],
            }
            _go("confirmation")
        else:
            st.error(f"⚠️ {message}")


# ── View: Confirmation ────────────────────────────────────────────────────────

def show_confirmation() -> None:
    result  = st.session_state["result"]
    name    = st.session_state["student_name"]
    session = st.session_state["session"]
    status  = result["status"]
    score   = result["score"]
    reason  = result.get("reason", "")
    missing = result["missing_keywords"]

    st.markdown(f"## ✅ Submitted — {name}")
    st.divider()

    # ── Gauge chart ──────────────────────────────────────────────────────────
    _gauge_chart(score, status)

    # ── Status badge ─────────────────────────────────────────────────────────
    css = {"Engaged": "engaged-card", "Partially Engaged": "partial-card",
           "Disengaged": "disengaged-card"}.get(status, "partial-card")
    icon = {"Engaged": "🟢", "Partially Engaged": "🟡", "Disengaged": "🔴"}.get(status, "⚪")
    st.markdown(
        f'<div class="score-badge {css}">'
        f'<span class="big-num">{score}%</span>'
        f'<span class="tag">{icon} {status}</span>'
        f'</div>',
        unsafe_allow_html=True,
    )

    # ── Class comparison bar ──────────────────────────────────────────────────
    summary    = svc.get_session_summary(session["session_code"])
    class_mean = summary.get("mean_score", 0.0)
    delta      = round(score - class_mean, 2)
    delta_str  = f"+{delta}%" if delta >= 0 else f"{delta}%"

    st.markdown('<p class="section-title">📊 Your Score vs Class Average</p>', unsafe_allow_html=True)
    _delta_bar(score, class_mean)

    # Metric strip
    delta_cls = "up" if delta >= 0 else "down"
    std       = summary.get("std_score", 0.0)
    st.markdown(
        f'<div class="metric-strip">'
        f'<div class="metric-box"><div class="m-label">Your Score</div><div class="m-value">{score}%</div></div>'
        f'<div class="metric-box"><div class="m-label">Class Avg</div><div class="m-value">{class_mean}%</div></div>'
        f'<div class="metric-box"><div class="m-label">vs Class</div><div class="m-value {delta_cls}">{delta_str}</div></div>'
        f'<div class="metric-box"><div class="m-label">Std Dev</div><div class="m-value neu">±{std}%</div></div>'
        f'</div>',
        unsafe_allow_html=True,
    )

    st.markdown('<hr class="styled">', unsafe_allow_html=True)

    # ── Weak concepts ─────────────────────────────────────────────────────────
    st.markdown('<p class="section-title">📌 Concepts to Strengthen</p>', unsafe_allow_html=True)
    
    if score == 0 and ("Mimics" in reason or "Source:" in reason):
        st.error("⚠️ **Submission Invalidated**: Copying or mimicry detected. Original thought is required for credit.")
    elif missing:
        chips = "".join(f'<span class="weak-chip">⚡ {kw}</span>' for kw in missing)
        st.markdown(f'<div class="chips-wrap">{chips}</div>', unsafe_allow_html=True)
        st.caption("These topic keywords were absent from your response — include them next time.")
    else:
        st.success("All expected concept areas were covered in your response.")

    st.markdown('<hr class="styled">', unsafe_allow_html=True)

    # ── Study tip ─────────────────────────────────────────────────────────────
    st.markdown('<p class="section-title">💡 Study Tip</p>', unsafe_allow_html=True)
    tip_html = _improvement_tip(status, missing, score, reason)
    st.markdown(f'<div class="tip-box">💡 {tip_html}</div>', unsafe_allow_html=True)

    st.markdown('<hr class="styled">', unsafe_allow_html=True)

    # ── Explainable AI ────────────────────────────────────────────────────────
    if result["reason"]:
        with st.expander("🤖 Explainable AI: Why you got this score", expanded=True):
            st.markdown(f'<div class="reason-row"><b>Why student got score:</b></div>', unsafe_allow_html=True)
            for r in result["reason"].split(", "):
                if r.strip():
                    st.markdown(f'<div class="reason-row">• {r.strip()}</div>',
                                unsafe_allow_html=True)

    st.caption(f"Session `{session['session_code']}` · Topic: **{session['topic'].title()}**")
    st.markdown("<br>", unsafe_allow_html=True)
    if st.button("🔄 Join another session", use_container_width=False):
        st.session_state.clear()
        _go("entry")


# ── Router ────────────────────────────────────────────────────────────────────

def main() -> None:
    if "view" not in st.session_state:
        st.session_state["view"] = "entry"
    view = st.session_state["view"]
    if view == "answer" and "session" in st.session_state:
        show_answer()
    elif view == "confirmation" and "result" in st.session_state:
        show_confirmation()
    else:
        show_entry()


main()
