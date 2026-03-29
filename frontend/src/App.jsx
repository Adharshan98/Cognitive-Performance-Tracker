import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import './index.css';

const API_URL = "http://localhost:8000/api";

export default function App() {
  const [view, setView] = useState("landing"); // landing, t_login, t_dash, t_live, s_entry, s_answer, s_result
  const [teacherId, setTeacherId] = useState(null);
  const [activeSession, setActiveSession] = useState(null);
  const [studentName, setStudentName] = useState("");
  const [studentResult, setStudentResult] = useState(null);

  // --- Views ---
  const go = (v) => setView(v);

  return (
    <div>
      <div className="nav-bar">
        <div className="logo" onClick={() => go("landing")}>Class<span>IQ</span></div>
        {teacherId && view.startsWith("t_") && (
          <div style={{ color: "var(--text-secondary)", fontWeight: "500" }}>
            Teacher ID: <span style={{ color: "white" }}>{teacherId}</span> 
            <button onClick={() => { setTeacherId(null); go("landing"); }} style={{marginLeft: "15px", background:"none", color:"var(--accent-red)", border:"none", cursor:"pointer", fontWeight:"bold"}}>LOGOUT</button>
          </div>
        )}
      </div>
      
      <div className="container fade-in">
        {view === "landing" && <Landing go={go} />}
        {view === "t_login" && <TeacherLogin go={go} setTeacherId={setTeacherId} />}
        {view === "t_dash" && <TeacherDashboard go={go} teacherId={teacherId} setActiveSession={setActiveSession} />}
        {view === "t_live" && <TeacherLive go={go} session={activeSession} setActiveSession={setActiveSession} teacherId={teacherId} />}
        
        {view === "s_entry" && <StudentEntry go={go} setActiveSession={setActiveSession} setStudentName={setStudentName} />}
        {view === "s_answer" && <StudentAnswer go={go} session={activeSession} studentName={studentName} setStudentResult={setStudentResult} />}
        {view === "s_result" && <StudentResult go={go} session={activeSession} studentName={studentName} result={studentResult} />}
      </div>
    </div>
  );
}

// ------ LANDING ------
function Landing({ go }) {
  return (
    <div style={{marginTop: "5rem"}}>
      <h1 className="title">Cognitive Learning Analytics</h1>
      <p className="subtitle">AI-powered pedological feedback and live class insights.</p>
      <div className="role-selector">
        <div className="glass-card role-card" onClick={() => go("t_login")}>
          <span className="role-icon">👩‍🏫</span>
          <h2 style={{fontSize: "2rem", marginBottom: "1rem"}}>TEACHER</h2>
          <p style={{color: "var(--text-secondary)"}}>Create sessions & monitor live analytics</p>
        </div>
        <div className="glass-card role-card" onClick={() => go("s_entry")}>
          <span className="role-icon">👨‍🎓</span>
          <h2 style={{fontSize: "2rem", marginBottom: "1rem"}}>STUDENT</h2>
          <p style={{color: "var(--text-secondary)"}}>Join session & submit answers</p>
        </div>
      </div>
    </div>
  );
}

// ------ TEACHER LOGIN ------
function TeacherLogin({ go, setTeacherId }) {
  const [id, setId] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  
  const handleLogin = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teacher_id: id, password: pass })
      });
      const data = await res.json();
      if (data.success) {
        setTeacherId(data.teacher_id);
        go("t_dash");
      } else {
        setErr(data.detail);
      }
    } catch { setErr("Network error"); }
  };

  return (
    <div style={{maxWidth: "500px", margin: "4rem auto"}}>
      <div className="glass-card">
        <h2 style={{fontSize: "2rem", marginBottom: "2rem", textAlign: "center"}}>Teacher Portal</h2>
        {err && <div className="alert-box alert-error">{err}</div>}
        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="form-label">Teacher ID</label>
            <input className="input-field" value={id} onChange={e=>setId(e.target.value)} required placeholder="e.g. DEMO" />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="input-field" type="password" value={pass} onChange={e=>setPass(e.target.value)} required />
          </div>
          <button type="submit" className="btn" style={{marginTop:"1rem"}}>Login</button>
        </form>
        <p style={{textAlign:"center", marginTop:"2rem", color:"var(--text-secondary)", fontSize:"0.9rem"}}>Demo: ID <b>DEMO</b> | Pass <b>demo123</b></p>
      </div>
    </div>
  );
}

// ------ TEACHER DASHBOARD ------
function TeacherDashboard({ go, teacherId, setActiveSession }) {
  const [topic, setTopic] = useState("");
  const [question, setQuestion] = useState("");
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    fetch(`${API_URL}/sessions/${teacherId}`)
      .then(r => r.json())
      .then(d => setSessions(Array.isArray(d) ? d : []))
      .catch();
  }, [teacherId]);

  const suggest = async () => {
    if(!topic) return;
    const res = await fetch(`${API_URL}/topics/suggest/${topic}`);
    const data = await res.json();
    setQuestion(data.question);
  };

  const create = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API_URL}/sessions`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ teacher_id: teacherId, topic, question, threshold: 75 })
    });
    const data = await res.json();
    if(data.success) {
      setActiveSession({ session_code: data.session_code, topic, question, threshold: 75, is_active: 1 });
      go("t_live");
    }
  };

  return (
    <div className="grid-2">
      <div className="glass-card">
        <h2 style={{marginBottom:"2rem", fontSize:"1.8rem"}}>Create Session</h2>
        <form onSubmit={create}>
          <div className="form-group">
            <label className="form-label">Topic</label>
            <input className="input-field" value={topic} onChange={e=>setTopic(e.target.value)} onBlur={suggest} required placeholder="e.g. recursion" />
          </div>
          <div className="form-group">
            <label className="form-label">Question</label>
            <textarea className="input-field" value={question} onChange={e=>setQuestion(e.target.value)} required placeholder="Draft question..."></textarea>
          </div>
          <button type="submit" className="btn">Deploy Live Session 🚀</button>
        </form>
      </div>
      <div>
        <h2 style={{marginBottom:"2rem", fontSize:"1.8rem"}}>Past Sessions</h2>
        {sessions.length === 0 && <p style={{color:"var(--text-secondary)"}}>No sessions found.</p>}
        {sessions.map(s => (
          <div key={s.session_code} className="glass-card" style={{padding:"1.5rem", marginBottom:"1.5rem", cursor:"pointer"}} onClick={() => { setActiveSession(s); go("t_live"); }}>
            <div style={{display:"flex", justifyContent:"space-between", marginBottom:"1rem"}}>
              <strong style={{fontSize:"1.2rem", color:"var(--accent-cyan)"}}>{s.topic.toUpperCase()}</strong>
              <span>{s.is_active ? "🟢 LIVE" : "⚫ CLOSED"}</span>
            </div>
            <code style={{background:"rgba(255,255,255,0.1)", padding:"4px 8px", borderRadius:"4px"}}>{s.session_code}</code>
            <div style={{marginTop:"1rem", fontSize:"0.9rem", color:"var(--text-secondary)"}}>{s.created_at}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ------ TEACHER LIVE ------
function TeacherLive({ go, session, setActiveSession, teacherId }) {
  const [data, setData] = useState(null);

  const poll = () => {
    if(!session) return;
    fetch(`${API_URL}/session/${session.session_code}`)
      .then(r => r.json())
      .then(d => setData(d))
      .catch();
  };

  const [topicSessions, setTopicSessions] = useState([]);
  useEffect(() => {
    poll();
    const int = setInterval(poll, 3000); // 3s auto-refresh
    
    if (teacherId && session) {
      fetch(`${API_URL}/sessions/${teacherId}`)
        .then(r => r.json())
        .then(d => {
           if (Array.isArray(d)) {
             setTopicSessions(d.filter(s => s.topic.toLowerCase() === session.topic.toLowerCase()).reverse());
           }
        }).catch();
    }
    return () => clearInterval(int);
  }, [session, teacherId]);

  const closeSession = async () => {
    if(!window.confirm("Close session and generate AI Pedagogical Report?")) return;
    await fetch(`${API_URL}/session/${session.session_code}/close`, { method: "POST" });
    poll();
    setActiveSession({...session, is_active: 0});
  };

  if(!data) return <div className="spinner"></div>;

  return (
    <div>
      <button onClick={() => go("t_dash")} style={{background:"none", border:"none", color:"var(--accent-cyan)", cursor:"pointer", marginBottom:"2rem", fontSize:"1.1rem"}}>← Back to Dashboard</button>
      
      <div className="glass-card" style={{marginBottom: "2rem"}}>
        <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
          <div>
            <h2 style={{fontSize:"2rem", color:"var(--accent-cyan)", textTransform:"uppercase"}}>{data.session.topic}</h2>
            <p style={{marginTop:"1rem", fontSize:"1.2rem"}}>{data.session.question}</p>
          </div>
          <div>
            <div className="session-code-display" style={{margin:0, padding:"1rem 2rem", fontSize:"3rem"}}>{session.session_code}</div>
            <div style={{textAlign:"center", marginTop:"1rem"}}>
              {data.session.is_active ? <button className="btn danger" onClick={closeSession}>Stop Session</button> : <b style={{color:"var(--accent-red)"}}>CLOSED</b>}
            </div>
          </div>
        </div>
      </div>

      <div className="metric-strip" style={{display:"flex", flexWrap:"wrap"}}>
        <div className="metric-box">
          <div className="form-label">Submissions</div>
          <div className="metric-value blue">{data.summary.total || 0}</div>
        </div>
        <div className="metric-box">
          <div className="form-label">Engaged</div>
          <div className="metric-value green">{data.summary.engaged || 0}</div>
        </div>
        <div className="metric-box">
          <div className="form-label">Partial</div>
          <div className="metric-value orange">{data.summary.partial || 0}</div>
        </div>
        <div className="metric-box">
          <div className="form-label">Disengaged</div>
          <div className="metric-value red">{data.summary.disengaged || 0}</div>
        </div>
        <div className="metric-box">
          <div className="form-label">Class Health</div>
          <div className="metric-value green">{data.summary.total ? Math.round(((data.summary.engaged || 0) + (data.summary.partial || 0)) / data.summary.total * 100) : 0}%</div>
        </div>
        <div className="metric-box">
           <div className="form-label">Confusion Index</div>
           <div className="metric-value orange">{data.summary.total ? Math.round((data.submissions.filter(s => (s.reason||"").toLowerCase().includes("confus")).length / data.summary.total) * 100) : 0}%</div>
        </div>
        <div className="metric-box">
           <div className="form-label">Semantic Density</div>
           <div className="metric-value blue">{data.summary.total ? Math.round(data.submissions.reduce((acc, s)=>acc+((s.response_length)||s.reason.length), 0)/data.summary.total) : 0}</div>
        </div>
      </div>

      <div className="glass-card" style={{marginBottom:"2rem"}}>
        <h3 style={{marginBottom:"1rem"}}>🎯 Teaching Recommendation</h3>
        {data.summary.total > 0 ? (
          <div className="alert-box" style={{margin:0, background: data.summary.disengaged/data.summary.total >= 0.3 ? "rgba(231,76,60,0.2)" : data.submissions.some(s=>(s.reason||"").toLowerCase().includes("confus")) ? "rgba(243,156,18,0.2)" : "rgba(46,204,113,0.2)"}}>
            {data.summary.disengaged/data.summary.total >= 0.3 ? "👉 Recommendation: Re-explain concept. A high percentage of students need attention." :
             data.submissions.some(s=>(s.reason||"").toLowerCase().includes("confus")) ? "👉 Recommendation: Use real-life examples and simplify. High confusion detected." :
             "👉 Recommendation: Provide additional examples and practice. Class is generally engaged."}
          </div>
        ) : (
          <p style={{color:"var(--text-secondary)", fontStyle:"italic"}}>Waiting for student submissions to generate recommendation...</p>
        )}
      </div>

      <div className="grid-2" style={{marginBottom:"2rem"}}>
        <div className="glass-card">
          <h3 style={{marginBottom:"1rem"}}>Engagement Distribution</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={[
              { name: 'Engaged', count: data.summary.engaged || 0 },
              { name: 'Partial', count: data.summary.partial || 0 },
              { name: '!Attention', count: data.summary.disengaged || 0 }
            ]}>
              <XAxis dataKey="name" stroke="#fff" />
              <YAxis stroke="#fff" allowDecimals={false} />
              <RechartsTooltip contentStyle={{backgroundColor:"#1E293B", color:"#fff"}} />
              <Bar dataKey="count" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-card">
          <h3 style={{marginBottom:"1rem"}}>Class Cognitive Profile (Radar)</h3>
          {data.summary.total > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={[
                { subject: 'Mastery', A: data.summary.mean_score || 0, fullMark: 100 },
                { subject: 'Engagement', A: data.summary.total ? ((data.summary.engaged+(data.summary.partial*0.5))/data.summary.total)*100 : 0, fullMark: 100 },
                { subject: 'Originality', A: Math.max(0, 100 - (data.plag_mean || 0)), fullMark: 100 },
                { subject: 'Clarity', A: data.summary.total ? 100 - ((data.submissions.filter(s=>s.reason.includes("confus")).length/data.summary.total)*100) : 0, fullMark: 100 },
                { subject: 'Velocity', A: data.submissions.length > 0 ? Math.min(100, Math.round(data.summary.engaged * 15)) : 50, fullMark: 100 }
              ]}>
                <PolarGrid stroke="#4B5563" />
                <PolarAngleAxis dataKey="subject" tick={{fill: '#e2e8f0', fontSize: 13}} />
                <Radar name="Class Metrics" dataKey="A" stroke="#a855f7" fill="#a855f7" fillOpacity={0.5} />
                <RechartsTooltip contentStyle={{backgroundColor:"#1E293B", color:"#fff", border: "none"}} />
              </RadarChart>
            </ResponsiveContainer>
          ) : (
            <p style={{color:"var(--text-secondary)", fontStyle:"italic"}}>Waiting for sufficient responses to map cognitive vectors...</p>
          )}
        </div>
      </div>
        <div className="glass-card">
          <h3 style={{marginBottom:"1rem"}}>Learning Polarization</h3>
          {data.summary.total > 1 ? (() => {
             const engPct = data.summary.engaged / data.summary.total;
             const disPct = data.summary.disengaged / data.summary.total;
             if (engPct >= 0.3 && disPct >= 0.3) {
                return <div className="alert-box alert-warning" style={{height:"100%", margin:0}}><b>Polarized Class 🔀</b><br/>High variance in understanding. Setup peer-to-peer breakout rooms pairing engaged students with those needing attention.</div>;
             } else if (engPct > 0.6) {
                return <div className="alert-box alert-success" style={{height:"100%", margin:0}}><b>Cohesive Mastery 🎯</b><br/>The class is moving uniformly. Safe to advance to more complex concepts.</div>;
             } else if (disPct > 0.6) {
                return <div className="alert-box alert-error" style={{height:"100%", margin:0}}><b>Systemic Disconnect 🛑</b><br/>Majority of class is lost. Halting current progression and resetting the foundation is required.</div>;
             } else {
                return <div className="alert-box alert-info" style={{height:"100%", margin:0}}><b>Distributed Learning 🌊</b><br/>Expected bell curve distribution. Target middle-tier students with scaffolding hints.</div>;
             }
          })() : <p style={{color:"var(--text-secondary)", fontStyle:"italic"}}>Waiting for sufficient responses to analyze class polarization...</p>}
        </div>

      <div className="glass-card" style={{marginBottom:"2rem"}}>
        <h3 style={{marginBottom:"1rem"}}>📈 Topic Mastery Progression & Engagement Trend</h3>
        {topicSessions.length > 0 ? (
          <>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={topicSessions.map((s,i) => ({name: `S${i+1}`, score: s.summary.mean_score||0}))}>
                <XAxis dataKey="name" stroke="#fff" />
                <YAxis stroke="#fff" />
                <RechartsTooltip contentStyle={{backgroundColor:"#1E293B", color:"#fff"}} />
                <Line type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={3} />
              </LineChart>
            </ResponsiveContainer>
            {topicSessions.length >= 2 ? (
              <div className={`alert-box alert-${(topicSessions[topicSessions.length-1].summary.mean_score||0) > (topicSessions[0].summary.mean_score||0) ? "success" : (topicSessions[topicSessions.length-1].summary.mean_score||0) < (topicSessions[0].summary.mean_score||0) ? "warning" : "info"}`} style={{marginTop:"1rem"}}>
                 {topicSessions[topicSessions.length-1].summary.mean_score > topicSessions[0].summary.mean_score ? "📈 Trend: Engagement improved over time" : topicSessions[topicSessions.length-1].summary.mean_score < topicSessions[0].summary.mean_score ? "📉 Trend: Engagement decreased over time" : "📊 Trend: Engagement stable over time"}
              </div>
            ) : (
              <p style={{color:"var(--text-secondary)", marginTop:"1rem", fontStyle:"italic"}}>Join and close a second live session for this topic to unlock engagement trend analysis.</p>
            )}
          </>
        ) : (
          <p style={{color:"var(--text-secondary)", fontStyle:"italic"}}>Gathering session data...</p>
        )}
      </div>

      <div className="grid-2" style={{marginBottom:"2rem"}}>
        <div className="glass-card">
          <h3 style={{marginBottom:"1rem"}}>📉 Students Needing Attention (Active Risk)</h3>
          {(() => {
            const weak = data.submissions.filter(s => s.status === "Needs Attention" || s.status === "Disengaged" || (s.reason||"").includes("Risk:"));
            if (weak.length > 0) return (
               <div>
                 <div className="alert-box alert-error" style={{marginBottom:"1rem", margin:0}}>
                   <strong>{weak.length} students require attention:</strong> {weak.map(w=>w.student_name).join(", ")}
                 </div>
                 <div className="alert-box alert-info" style={{margin:0, marginTop:"1rem"}}>
                   💡 <strong>Scaffolding Suggestion:</strong> Ask the student to explain step-by-step.
                 </div>
               </div>
            );
            return <p style={{color:"var(--text-secondary)", fontStyle:"italic"}}>All students are currently engaged! No intervention needed.</p>;
          })()}
        </div>
        
        <div className="glass-card" style={{borderColor:"#8b5cf6", background:"rgba(139, 92, 246, 0.03)"}}>
          <h3 style={{color:"#a855f7", marginBottom:"1rem"}}>👻 Silent Struggle Predictor</h3>
          {(() => {
            const silentArgs = data.submissions.filter(s => s.score < 55 && !s.reason.includes("confus") && !s.reason.includes("Risk:"));
            if (silentArgs.length > 0) return (
               <div className="alert-box" style={{background:"rgba(139, 92, 246, 0.15)", margin:0}}>
                 <strong>High Risk (Under the Radar):</strong> {silentArgs.map(w=>w.student_name).join(", ")} submitted unusually brief or weak responses without explicitly asking for help. 
                 <br/><br/>
                 💡 <strong>AI Tactic:</strong> Check in with them privately; they may be masking their confusion.
               </div>
            );
            return <p style={{color:"var(--text-secondary)", fontStyle:"italic"}}>No passive "silent struggles" detected in the current cohort.</p>;
          })()}
        </div>
      </div>

      <div className="glass-card" style={{marginBottom:"2rem"}}>
        <h3 style={{marginBottom:"1rem"}}>🚨 Plagiarism & Similarity Detection</h3>
        {data.plag_mean > 0 ? (
           <div className="alert-box alert-error" style={{margin:0}}>
             ⚠️ Class Plagiarism / AI-Generation Average: {data.plag_mean.toFixed(1)}%
             <div style={{marginTop:"0.5rem"}}>
               {data.submissions.map(s => {
                  if ((s.reason||"").includes("Source:") && !(s.reason||"").includes("Original")) {
                     return <div key={s.id}>• <b>{s.student_name}</b>: {s.reason.split("Source:")[1]?.split("|")[0]?.trim()} (Similarity detected)</div>;
                  }
                  return null;
               })}
             </div>
           </div>
        ) : (
           <p style={{color:"var(--text-secondary)", fontStyle:"italic"}}>✅ No similarities or AI mimicry detected.</p>
        )}
      </div>
      
      <div className="grid-2" style={{marginBottom:"2rem"}}>
        <div className="glass-card" style={{borderColor:"var(--accent-orange)"}}>
          <h3 style={{color:"var(--accent-orange)", marginBottom:"1rem"}}>⚠️ Concept Gap Alerts</h3>
          {data.gaps && data.gaps.filter(g => g.flagged).length > 0 ? (
            data.gaps.filter(g=>g.flagged).map(g => (
              <div key={g.keyword} className="alert-box alert-warning">
                <b>{g.keyword}</b> (Cluster: {g.cluster}) — Gap: {g.gap_index.toFixed(2)}
              </div>
            ))
          ) : (
            <p style={{color:"var(--text-secondary)", fontStyle:"italic"}}>✅ No significant concept gaps detected yet.</p>
          )}
        </div>
        
        <div className="glass-card" style={{borderColor:"var(--accent-green)"}}>
          <h3 style={{color:"var(--accent-green)", marginBottom:"1rem"}}>🏅 Top Mastered Concepts</h3>
          {data.gaps && data.gaps.filter(g => g.coverage_ratio >= 0.7).length > 0 ? (
            data.gaps.filter(g=>g.coverage_ratio >= 0.7).map(g => (
              <div key={g.keyword} className="alert-box alert-success">
                <b>{g.keyword}</b> (Cluster: {g.cluster}) — Retained by {Math.round(g.coverage_ratio*100)}%
              </div>
            ))
          ) : (
            <p style={{color:"var(--text-secondary)", fontStyle:"italic"}}>Waiting for highly mastered concepts to emerge...</p>
          )}
        </div>
      </div>
      
      <div className="glass-card" style={{marginBottom:"2rem", borderColor:"#ec4899", background:"rgba(236, 72, 153, 0.05)"}}>
         <h3 style={{color:"#f472b6", marginBottom:"1rem"}}>🧠 Predictive Next-Best-Action (Auto-Curator)</h3>
         {data.gaps && data.gaps.filter(g=>g.flagged).length > 0 ? (
            <p style={{lineHeight: 1.6, fontSize: "1.1rem"}}>
               Based on current high-density cognitive gaps across the cohort, the AI engine strongly recommends your next 5 minutes of instruction focus explicitly on: 
               <br/><br/>
               <i style={{background:"rgba(244,114,182,0.15)", padding:"0.4rem 0.8rem", borderRadius:"6px", display:"inline-block", color:"#f9a8d4"}}>
                 &quot;How <b>{data.gaps.filter(g=>g.flagged)[0]?.keyword || 'this concept'}</b> conceptually interacts with <b>{(data.gaps.filter(g=>g.flagged)[1]||data.gaps[0])?.keyword || 'the system'}</b>.&quot;
               </i>
               <br/><br/>
               <b style={{color:"#fff"}}>Suggested Question to Ask the Class Now:</b> <br/>
               &quot;Who can explain why {data.gaps.filter(g=>g.flagged)[0]?.keyword || 'this concept'} is the most critical dependency here?&quot;
            </p>
         ) : (
            <p style={{color:"var(--text-secondary)", fontStyle:"italic"}}>Awaiting missing concept thresholds to generate a predictive instruction path...</p>
         )}
      </div>

      {data.session.inference_ai && (
        <div className="glass-card" style={{marginBottom:"2rem", borderColor:"var(--accent-cyan)", background:"rgba(0, 212, 255, 0.05)"}}>
          <h3 style={{color:"var(--accent-cyan)", marginBottom:"1rem"}}>✨ AI Pedagogical Insights</h3>
          <pre style={{whiteSpace:"pre-wrap", fontFamily:"inherit", lineHeight:1.6, fontSize:"1.05rem"}}>{data.session.inference_ai}</pre>
        </div>
      )}

      <div className="glass-card">
        <h3>Live Submissions</h3>
        <div style={{marginTop:"1.5rem"}}>
          {data.submissions.map(s => {
            const isPlag = (s.reason || "").includes("Source:") && !(s.reason || "").includes("Original");
            return (
              <div key={s.id} className="list-item" style={isPlag ? {borderLeftColor:"var(--accent-red)", background:"rgba(231,76,60,0.15)"} : {}}>
                <div style={{display:"flex", justifyContent:"space-between", marginBottom:"0.5rem"}}>
                  <strong style={{fontSize:"1.1rem", color:"white"}}>{s.student_name}</strong>
                  <b style={{color: s.status==="Engaged"?"var(--accent-green)":s.status==="Disengaged"?"var(--accent-red)":"var(--accent-orange)"}}>{s.score}% - {s.status}</b>
                </div>
                <div>{s.reason}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ------ STUDENT ENTRY ------
function StudentEntry({ go, setActiveSession, setStudentName }) {
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");

  const join = async (e) => {
    e.preventDefault();
    setErr("");
    try {
      const res = await fetch(`${API_URL}/session/${code.trim().toUpperCase()}`);
      if(res.ok) {
        const data = await res.json();
        if(!data.session.is_active) { setErr("This session is closed."); return; }
        setActiveSession(data.session);
        setStudentName(name.trim());
        go("s_answer");
      } else {
        setErr("Session not found.");
      }
    } catch { setErr("Network error"); }
  };

  return (
    <div style={{maxWidth: "500px", margin: "4rem auto"}}>
      <div className="glass-card">
         <h2 style={{fontSize: "2rem", marginBottom: "2rem", textAlign: "center"}}>Join Session</h2>
         {err && <div className="alert-box alert-error">{err}</div>}
         <form onSubmit={join}>
           <div className="form-group">
            <label className="form-label">Session Code</label>
            <input className="input-field" value={code} onChange={e=>setCode(e.target.value)} required maxLength="6" placeholder="e.g. AB12XY" style={{textTransform:"uppercase", letterSpacing:"3px", fontSize:"1.5rem", textAlign:"center"}} />
           </div>
           <div className="form-group">
            <label className="form-label">Full Name</label>
            <input className="input-field" value={name} onChange={e=>setName(e.target.value)} required />
           </div>
           <button type="submit" className="btn" style={{marginTop:"1rem"}}>Join Class</button>
         </form>
      </div>
    </div>
  );
}

// ------ STUDENT ANSWER ------
function StudentAnswer({ go, session, studentName, setStudentResult }) {
  const [resp, setResp] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if(!resp) return;
    setLoading(true);
    const res = await fetch(`${API_URL}/submissions`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_code: session.session_code, student_name: studentName, response: resp })
    });
    const data = await res.json();
    setLoading(false);
    if(data.success) {
      setStudentResult(data);
      go("s_result");
    } else {
      alert("Error: " + data.message);
    }
  };

  return (
    <div style={{maxWidth: "800px", margin: "2rem auto"}}>
      <div className="glass-card">
        <h2 style={{color:"var(--accent-cyan)", marginBottom:"0.5rem"}}>{session.topic.toUpperCase()}</h2>
        <p style={{fontSize:"1.3rem", marginBottom:"2rem"}}>{session.question}</p>
        <form onSubmit={submit}>
          <textarea className="input-field" placeholder="Write your explanation here..." value={resp} onChange={e=>setResp(e.target.value)} required style={{height:"250px", fontSize:"1.1rem"}}></textarea>
          {loading ? <div className="spinner"></div> : <button type="submit" className="btn" style={{marginTop:"1.5rem"}}>Evaluate Answer ✨</button>}
        </form>
      </div>
    </div>
  );
}

// ------ STUDENT RESULT ------
function StudentResult({ go, session, studentName, result }) {
  const cssCls = result.status === "Engaged" ? "Engaged" : result.status === "Disengaged" ? "Disengaged" : "Partially";
  
  let missingText = `Use more keywords! To strengthen your score, focus on these specific concept areas: ${result.missing_keywords?.slice(0,3).join(" | ")}. Try to explain each in your own words before the next session.`;
  let tipText = result.status === "Engaged" ? "Excellent understanding demonstrated. Consider exploring advanced applications of this concept and connecting it to related topics." :
    result.missing_keywords?.length > 0 ? missingText : 
    (result.status === "Disengaged" || result.status === "Needs Attention") ? "Explain more clearly! This topic needs more attention. Re-read the material, write one clear sentence explaining the core concept, and use technical vocabulary in your next response." :
    "Explain more clearly! Good start — your response captured some key ideas. Be more specific and include core terminology to push into the Engaged zone.";

  return (
    <div style={{maxWidth: "800px", margin: "2rem auto"}}>
      <div className={`score-badge ${cssCls}`}>
        <span className="score-big">{result.score}%</span>
        <span style={{letterSpacing:"2px", textTransform:"uppercase"}}>{result.status}</span>
      </div>

      <div className="glass-card">
        {result.missing_keywords && result.missing_keywords.length > 0 ? (
          <div style={{marginBottom:"2rem"}}>
            <h3 style={{color:"var(--text-secondary)", marginBottom:"1rem"}}>⚡ Missing Concepts to Strengthen</h3>
            <div>
              {result.missing_keywords.map(k => <span key={k} className="gap-pill">{k}</span>)}
            </div>
            <p className="alert-box alert-warning" style={{marginTop:"1rem"}}>{tipText}</p>
          </div>
        ) : (
          <div className="alert-box alert-info">✅ Excellent! You covered all the expected core concepts.<br/><br/>{tipText}</div>
        )}

        <h3 style={{color:"var(--text-secondary)", marginBottom:"1rem", marginTop:"2rem"}}>🤖 Explainable AI: Why you got this score</h3>
        {result.reason.split(",").map((r, i) => (
          <div key={i} className="list-item">• {r.trim()}</div>
        ))}
      </div>

      <div style={{textAlign:"center", marginTop:"3rem"}}>
        <button className="btn" style={{width:"auto"}} onClick={() => go("s_entry")}>Join Another Session</button>
      </div>
    </div>
  );
}
