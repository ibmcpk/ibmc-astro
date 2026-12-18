import React, { useEffect, useRef, useState } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import "mathlive/fonts.css";
import "./exam.css";

type Part = { id: string; marks: number; prompt: string; image?: string; imageAlt?: string; markscheme?: string[] };
type Question = { id: string; title: string; context?: string; image?: string; imageAlt?: string; parts: Part[] };
type ExamData = { id: string; title: string; subtitle?: string; questions: Question[] };
type Answer = { text: string; images: string[] };
type Answers = Record<string, Answer>;
type Lease = { version: number; expires: string };
const leaseKey = "ibmc-exams-access-v1";
const answerKey = (id: string) => `ibmc-exam-answers-${id}`;
const toolbarStyle: React.CSSProperties = { display: "flex", flexWrap: "wrap", alignItems: "center", gap: "5px", padding: "6px", minHeight: "36px", background: "linear-gradient(#fafafa, #d5d5d5)", border: "1px solid #aaa", borderBottom: 0 };
const toolGroupStyle: React.CSSProperties = { display: "inline-flex", alignItems: "center", border: "1px solid #aaa", borderRadius: "3px", background: "linear-gradient(#fff, #e4e4e4)", boxShadow: "0 1px 1px #aaa" };
const toolButtonStyle: React.CSSProperties = { display: "inline-flex", alignItems: "center", justifyContent: "center", minWidth: "32px", height: "26px", padding: "2px 6px", color: "#343434", fontFamily: "Arial, sans-serif", fontSize: "14px", lineHeight: 1, fontWeight: 600, cursor: "pointer" };
const empty: Answer = { text: "", images: [] };

// Clamp month-end dates instead of rolling them into the following month.
function nextMonth(date: Date) {
  const result = new Date(date);
  const day = result.getDate();
  result.setDate(1);
  result.setMonth(result.getMonth() + 1);
  result.setDate(Math.min(day, new Date(result.getFullYear(), result.getMonth() + 1, 0).getDate()));
  return result;
}
function readLease(): Lease | null {
  try { return JSON.parse(localStorage.getItem(leaseKey) || "null"); } catch { return null; }
}
function MathText({ text }: { text: string }) {
  return <>{text.split(/(\$[^$\n]+\$)/g).map((segment, i) => segment.startsWith("$") && segment.endsWith("$") ? <span key={i} dangerouslySetInnerHTML={{ __html: katex.renderToString(segment.slice(1, -1), { throwOnError: false, trust: false }) }} /> : <React.Fragment key={i}>{segment}</React.Fragment>)}</>;
}
function ExamBrand() {
  return <a className="exam-brand" href="/" aria-label="IB Math Center home"><img src="/favicon.svg" alt="" width="38" height="38" /><span><strong>IBMC</strong><small>IB MATH CENTER</small></span></a>;
}
function duration(seconds: number) {
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60].map(n => String(n).padStart(2, "0")).join(":");
}

export default function Exam({ exams, access }: { exams: ExamData[]; access: { key: string; version: number } }) {
  const [examIndex, setExamIndex] = useState(0);
  const exam = exams[examIndex];
  const [ready, setReady] = useState(false);
  const [lease, setLease] = useState<Lease | null>(null);
  const [key, setKey] = useState("");
  const [message, setMessage] = useState("");
  const [answers, setAnswers] = useState<Answers>({});
  const [storageError, setStorageError] = useState("");
  const [selected, setSelected] = useState(0);
  const [activePart, setActivePart] = useState("");
  const [calculator, setCalculator] = useState(false);
  const [mathPart, setMathPart] = useState<string | null>(null);
  const [mathLoading, setMathLoading] = useState(false);
  const [mathError, setMathError] = useState("");
  const mathContainer = useRef<HTMLDivElement>(null);
  const mathField = useRef<import("mathlive").MathfieldElement | null>(null);
  const mathSelection = useRef<{ start: number; end: number } | null>(null);
  const [screenImage, setScreenImage] = useState("");
  const [crop, setCrop] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [captureMessage, setCaptureMessage] = useState("");
  const cropImage = useRef<HTMLImageElement>(null);
  const cropStart = useRef<{ x: number; y: number } | null>(null);
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [examStarted, setExamStarted] = useState(false);
  const captureRef = useRef<HTMLDivElement>(null);
  const uploadRef = useRef<HTMLInputElement>(null);
  const question = exam.questions[selected];

  useEffect(() => {
    setLease(readLease());
    try { setAnswers(JSON.parse(localStorage.getItem(answerKey(exam.id)) || "{}")); }
    catch { setStorageError("Could not read saved answers in this browser."); }
    setReady(true);
  }, [exam.id]);
  useEffect(() => {
    if (!running) return;
    const start = Date.now() - seconds * 1000;
    const timer = window.setInterval(() => setSeconds(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => window.clearInterval(timer);
    // Starting and stopping the clock should be the only time its origin changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);
  useEffect(() => {
    if (!lease) return;
    const check = () => { if (Date.now() >= Date.parse(lease.expires)) setLease(readLease()); };
    const timer = window.setInterval(check, 30000);
    return () => window.clearInterval(timer);
  }, [lease]);
  const valid = !!lease && Date.now() < Date.parse(lease.expires);
  const unlock = (event: React.FormEvent) => {
    event.preventDefault();
    const previous = readLease();
    if (key.trim() !== access.key) { setMessage("That access key is not current. Please check it and try again."); return; }
    if (previous && access.version <= previous.version) { setMessage("Your month has ended. Ask your administrator for a newly rotated key."); return; }
    const next = { version: access.version, expires: nextMonth(new Date()).toISOString() };
    try { localStorage.setItem(leaseKey, JSON.stringify(next)); setLease(next); setKey(""); setMessage(""); }
    catch { setMessage("Browser storage is unavailable. Enable it to use the exam."); }
  };
  useEffect(() => {
    if (mathPart === null) return;
    let cancelled = false;
    setMathLoading(true); setMathError("");
    import("mathlive").then(({ MathfieldElement }) => {
      if (cancelled || !mathContainer.current) return;
      const field = new MathfieldElement();
      field.setAttribute("aria-label", "Mathematical expression");
      field.setAttribute("virtual-keyboard-mode", "manual");
      field.setAttribute("placeholder", "Type a mathematical expression");
      field.mathVirtualKeyboardPolicy = "manual";
      mathContainer.current.replaceChildren(field); mathField.current = field;
      setMathLoading(false); field.focus();
    }).catch(() => { if (!cancelled) { setMathLoading(false); setMathError("Could not load the maths editor. Check your connection and try again."); } });
    return () => { cancelled = true; mathField.current = null; };
  }, [mathPart]);
  const answerId = (partId: string) => `${question.id}:${partId}`;
  const update = (id: string, answer: Answer) => {
    const next = { ...answers, [id]: answer };
    setAnswers(next);
    try { localStorage.setItem(answerKey(exam.id), JSON.stringify(next)); setStorageError(""); }
    catch { setStorageError("Your latest changes could not be saved. Browser storage may be full; download your work before leaving."); }
  };
  const addImage = (file: File | undefined, id: string) => {
    if (!file || !file.type.startsWith("image/")) return;
    if (file.size > 2 * 1024 * 1024) { setStorageError("Please choose an image under 2 MB to conserve browser storage."); return; }
    const reader = new FileReader();
    reader.onload = () => update(id, { ...(answers[id] || empty), images: [...(answers[id]?.images || []), String(reader.result)] });
    reader.readAsDataURL(file);
  };
  const screenCapture = async () => {
    setCaptureMessage("");
    if (!navigator.mediaDevices?.getDisplayMedia) { setCaptureMessage("Screen capture is not available in this browser. Take a screenshot and use Insert image instead."); return; }
    let stream: MediaStream | undefined;
    try {
      stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: false });
      const video = document.createElement("video");
      video.srcObject = stream;
      await video.play();
      if (!video.videoWidth || !video.videoHeight) await new Promise<void>((resolve, reject) => { video.onloadedmetadata = () => resolve(); video.onerror = () => reject(new Error("Unable to read screen")); });
      const canvas = document.createElement("canvas"); canvas.width = video.videoWidth; canvas.height = video.videoHeight;
      const context = canvas.getContext("2d"); if (!context) throw new Error("Canvas unavailable");
      context.drawImage(video, 0, 0); setScreenImage(canvas.toDataURL("image/png")); setCrop(null);
    } catch { setCaptureMessage("Screen capture was cancelled or blocked. Try again, or take a screenshot and use Insert image."); }
    finally { stream?.getTracks().forEach(track => track.stop()); }
  };
  const point = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: Math.max(0, Math.min(rect.width, event.clientX - rect.left)), y: Math.max(0, Math.min(rect.height, event.clientY - rect.top)) };
  };
  const insertCrop = () => {
    const image = cropImage.current;
    if (!image || !crop || crop.w < 3 || crop.h < 3 || !activePart) return;
    const canvas = document.createElement("canvas");
    const scaleX = image.naturalWidth / image.clientWidth, scaleY = image.naturalHeight / image.clientHeight;
    canvas.width = Math.round(crop.w * scaleX); canvas.height = Math.round(crop.h * scaleY);
    const context = canvas.getContext("2d"); if (!context) return;
    context.drawImage(image, crop.x * scaleX, crop.y * scaleY, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height);
    const id = answerId(activePart); const existing = answers[id] || empty;
    update(id, { ...existing, images: [...existing.images, canvas.toDataURL("image/png")] });
    setScreenImage(""); setCrop(null); setCalculator(false);
  };
  const openMathEditor = (partId: string) => {
    const textarea = document.getElementById(`answer-${question.id}-${partId}`) as HTMLTextAreaElement | null;
    const text = answers[answerId(partId)]?.text || "";
    mathSelection.current = { start: textarea?.selectionStart ?? text.length, end: textarea?.selectionEnd ?? text.length };
    setActivePart(partId); setMathPart(partId);
  };
  const insertVisualMath = () => {
    if (!mathPart || !mathField.current) return;
    const latex = mathField.current.getValue("latex").trim();
    if (!latex) { setMathError("Enter an expression first."); return; }
    const id = answerId(mathPart), current = answers[id] || empty;
    const selection = mathSelection.current || { start: current.text.length, end: current.text.length };
    const snippet = `$${latex}$`;
    update(id, { ...current, text: current.text.slice(0, selection.start) + snippet + current.text.slice(selection.end) });
    setMathPart(null);
    requestAnimationFrame(() => { const textarea = document.getElementById(`answer-${question.id}-${mathPart}`) as HTMLTextAreaElement | null; textarea?.focus(); textarea?.setSelectionRange(selection.start + snippet.length, selection.start + snippet.length); });
  };
  const insertMath = (partId: string, snippet: string) => {
    const id = answerId(partId); const current = answers[id] || empty;
    const textarea = document.getElementById(`answer-${question.id}-${partId}`) as HTMLTextAreaElement | null;
    const start = textarea?.selectionStart ?? current.text.length, end = textarea?.selectionEnd ?? current.text.length;
    update(id, { ...current, text: current.text.slice(0, start) + snippet + current.text.slice(end) });
    setActivePart(partId);
    requestAnimationFrame(() => { textarea?.focus(); textarea?.setSelectionRange(start + snippet.length, start + snippet.length); });
  };
  const exportQuestion = async () => {
    setExporting(true);
    try {
      await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      if (!captureRef.current) throw new Error("Missing question");
      const { toPng } = await import("html-to-image");
      const url = await toPng(captureRef.current, { backgroundColor: "#ffffff", pixelRatio: 2, cacheBust: true });
      const link = document.createElement("a"); link.download = `${exam.id}-${question.id}.png`; link.href = url; link.click();
    } catch { setStorageError("Could not create the PNG. Check that all diagram images are available and try again."); }
    finally { setExporting(false); }
  };
  if (!ready) return <main className="exam-loading">Loading practice…</main>;
  if (!valid) return <main className="exam-gate"><div className="gate-card"><ExamBrand /><span className="eyebrow">IBMC · EXAM PRACTICE</span><h1>Make space to practise.</h1><p>Enter your access key to open the mathematics practice room.</p><form onSubmit={unlock}><label htmlFor="exam-key">Access key</label><div className="gate-input"><input id="exam-key" autoComplete="off" value={key} onChange={e => setKey(e.target.value)} placeholder="Enter your key" required /><button type="submit">Continue <span>→</span></button></div>{message && <p className="exam-error" role="alert">{message}</p>}</form><div className="gate-note">◷ &nbsp;Access lasts one calendar month on this browser.<br />Your answers are saved on this device only.</div></div><div className="gate-aside"><span>01 / PRACTICE ROOM</span><strong>Think clearly.<br /><em>Work confidently.</em></strong><p>A familiar space to work through mathematics, one question at a time.</p><div className="gate-symbol">∑<small> x² + y²</small></div></div></main>;
  if (!examStarted) return <main className="exam-welcome"><ExamBrand /><span className="eyebrow">YOUR PRACTICE SPACE</span><h1>Ready when you are.</h1><p>Your access is active until {new Date(lease!.expires).toLocaleDateString()}. Choose a practice paper to begin.</p>{exams.map((paper, index) => <button key={paper.id} className="paper-card" onClick={() => { setExamIndex(index); setSelected(0); setExamStarted(true); setActivePart(paper.questions[0]?.parts[0]?.id || ""); }}><span className="paper-icon">∑</span><span><small>MATHEMATICS · PRACTICE</small><strong>{paper.title}</strong><em>{paper.questions.length} questions · Practice paper</em></span><b>→</b></button>)}<p className="welcome-foot">Your answers are saved automatically in this browser. Clearing browser data removes them.</p></main>;
  if (!question) return <main>No questions have been published yet.</main>;
  const marks = (q: Question) => q.parts.reduce((n, p) => n + Number(p.marks || 0), 0);
  return <main className="exam-app">
    <div className="exam-topbar"><div><ExamBrand /><span className="top-divider" /><button className="back-link" onClick={() => { setExamStarted(false); setRunning(false); }}>← All exams</button><span className="top-divider" /><span className="exam-name">{exam.title}<small>{exam.subtitle}</small></span></div><div className="exam-tools"><div className="clock"><span>◷</span> {duration(seconds)} <button onClick={() => setRunning(!running)} aria-label={running ? "Pause timer" : "Start timer"}>{running ? "Pause" : "Start"}</button><button onClick={() => { setRunning(false); setSeconds(0); }}>Reset</button></div><button className={calculator ? "tool-button selected" : "tool-button"} onClick={() => setCalculator(!calculator)}>▦ <span>Calculator</span></button></div></div>
    <div className="exam-shell"><section className="work-area"><div className="work-heading"><div><span className="eyebrow">MATHEMATICS / PRACTICE</span><h1>{question.title}</h1><p>Take your time and show your working.</p></div><button className="download-button" onClick={exportQuestion} disabled={exporting}>↓ <span>{exporting ? "Preparing…" : "Download question"}</span></button></div>
      {storageError && <div className="storage-warning" role="alert">{storageError}</div>}
      <div className="question-capture" ref={captureRef}><div className="question-banner"><span>{question.title}</span><span>{marks(question)} marks</span></div><div className="question-context"><span className="context-label">QUESTION INFORMATION</span><p><MathText text={question.context || ""} /></p>{question.image && <img className="diagram" src={question.image} alt={question.imageAlt || "Question diagram"} />}</div>
        {question.parts.map(part => { const id = answerId(part.id); const answer = answers[id] || empty; return <div className="part" key={part.id}><div className="part-title"><strong>{question.title}{part.id}</strong><span>{part.marks} {part.marks === 1 ? "mark" : "marks"}</span></div><div className="part-content"><div className="part-prompt"><p><MathText text={part.prompt} /></p>{part.image && <img className="diagram" src={part.image} alt={part.imageAlt || `Diagram for part ${part.id}`} />}</div><div className="answer-wrap"><span className="answer-label">YOUR ANSWER</span>{exporting ? <div className="answer-export"><MathText text={answer.text || " "} /></div> : <><div className="ib-editor-toolbar" style={toolbarStyle} role="toolbar" aria-label="Answer editor tools"><div className="ib-tool-group" style={toolGroupStyle}><button style={toolButtonStyle} type="button" title="Insert superscript" aria-label="Insert superscript" onMouseDown={e => e.preventDefault()} onClick={() => insertMath(part.id, "$x^2$")}>x<sup>2</sup></button><button style={toolButtonStyle} type="button" title="Insert subscript" aria-label="Insert subscript" onMouseDown={e => e.preventDefault()} onClick={() => insertMath(part.id, "$x_1$")}>x<sub>2</sub></button></div><div className="ib-tool-group" style={toolGroupStyle}><button style={toolButtonStyle} type="button" title="Insert fraction" aria-label="Insert fraction" onMouseDown={e => e.preventDefault()} onClick={() => insertMath(part.id, "$\\frac{a}{b}$")}>a⁄b</button><button style={toolButtonStyle} type="button" title="Insert square root" aria-label="Insert square root" onMouseDown={e => e.preventDefault()} onClick={() => insertMath(part.id, "$\\sqrt{x}$")}>√</button></div><div className="ib-tool-group" style={toolGroupStyle}><button style={toolButtonStyle} type="button" title="Insert pi" aria-label="Insert pi" onMouseDown={e => e.preventDefault()} onClick={() => insertMath(part.id, "$\\pi$")}>π</button><button style={toolButtonStyle} type="button" title="Open equation editor" aria-label="Open equation editor" onMouseDown={e => e.preventDefault()} onClick={() => openMathEditor(part.id)}>∑</button></div><div className="ib-tool-group" style={toolGroupStyle}><button style={toolButtonStyle} type="button" title="Insert image" aria-label="Insert image" onClick={() => { setActivePart(part.id); uploadRef.current?.click(); }}>▧</button></div></div><textarea id={`answer-${question.id}-${part.id}`} aria-label={`Answer for ${question.title} part ${part.id}`} value={answer.text} onFocus={() => setActivePart(part.id)} onChange={e => update(id, { ...answer, text: e.target.value })} onPaste={e => { const file = Array.from(e.clipboardData.files).find(f => f.type.startsWith("image/")); if (file) { e.preventDefault(); addImage(file, id); } }} placeholder="Type your working here. Use $...$ for maths." /><div className="math-preview"><span>PREVIEW</span> <MathText text={answer.text || "Your working will appear here."} /></div></>}{answer.images.map((image, i) => <div className="answer-image" key={`${id}-${i}`}><img src={image} alt={`Inserted working ${i + 1}`} />{!exporting && <button onClick={() => update(id, { ...answer, images: answer.images.filter((_, index) => index !== i) })}>Remove image</button>}</div>)}</div></div>{!exporting && <details className="part-markscheme"><summary>Practice marking guidance</summary>{part.markscheme?.length ? <><p>Unofficial practice guidance · {part.marks} {part.marks === 1 ? "mark" : "marks"}</p><ol>{part.markscheme.map((point, index) => <li key={index}><MathText text={point} /></li>)}</ol><small>Accept equivalent correct methods and answers.</small></> : <p>Marking guidance has not been added for this part yet.</p>}</details>}</div>; })}
        {exporting && <div className="export-footer">IBMC · IB Math Center · {exam.title}</div>}
      </div><div className="question-pagination"><button disabled={selected === 0} onClick={() => { setSelected(selected - 1); setActivePart(exam.questions[selected - 1].parts[0]?.id || ""); }}>← Previous question</button><span>QUESTION {selected + 1} OF {exam.questions.length}</span><button disabled={selected === exam.questions.length - 1} onClick={() => { setSelected(selected + 1); setActivePart(exam.questions[selected + 1].parts[0]?.id || ""); }}>Next question →</button></div></section>
      <aside className="question-nav"><div className="nav-heading"><span>YOUR PROGRESS</span><h2>Questions</h2><p>Select a question to navigate.</p></div>{exam.questions.map((q, i) => <div key={q.id}><button className={`nav-question ${i === selected ? "current" : ""}`} onClick={() => { setSelected(i); setActivePart(q.parts[0]?.id || ""); }}><span className="nav-number">{String(i + 1).padStart(2, "0")}</span><span><strong>{q.title}</strong><small>{marks(q)} marks</small></span><b>›</b></button>{i === selected && <div className="nav-parts">{q.parts.map(p => <button key={p.id} onClick={() => { setActivePart(p.id); document.querySelector<HTMLTextAreaElement>(`[aria-label="Answer for ${q.title} part ${p.id}"]`)?.focus(); }}><span className={answers[`${q.id}:${p.id}`]?.text || answers[`${q.id}:${p.id}`]?.images?.length ? "dot filled" : "dot"} />Part {p.id}<small>{p.marks} marks</small></button>)}</div>}</div>)}<div className="nav-help"><strong>Working saved locally</strong><p>Your answers stay in this browser. Download your work before clearing browser data.</p></div></aside>
    </div><input ref={uploadRef} type="file" accept="image/*" hidden onChange={e => { addImage(e.target.files?.[0], answerId(activePart)); e.target.value = ""; }} />
    {calculator && <div className="calculator-panel"><div><strong>Desmos · MYP scientific</strong><button onClick={() => setCalculator(false)} aria-label="Close calculator">✕</button></div><p>Choose an answer box, then capture and select only the calculator working you want to insert.</p><iframe title="Desmos MYP scientific calculator" src="https://www.desmos.com/testing/ibmyp/scientific" /><div className="calculator-actions"><button onClick={screenCapture}>▧ &nbsp; Capture working for part {activePart}</button><a href="https://www.desmos.com/testing/ibmyp/scientific" target="_blank" rel="noreferrer">Open calculator ↗</a></div>{captureMessage && <p role="alert">{captureMessage}</p>}</div>}
    {mathPart !== null && <div className="crop-overlay math-overlay" role="dialog" aria-modal="true" aria-labelledby="math-editor-title"><div className="crop-dialog math-dialog"><div className="equation-heading"><h2 id="math-editor-title">Equation editor</h2><button type="button" aria-label="Close equation editor" onClick={() => { window.mathVirtualKeyboard?.hide(); setMathPart(null); }}>×</button></div><div className="equation-palette" aria-label="Equation templates">{[{label:"a⁄b",latex:"\\frac{#@}{#?}",title:"Fraction"},{label:"x²",latex:"#@^{#?}",title:"Superscript"},{label:"x₂",latex:"#@_{#?}",title:"Subscript"},{label:"√",latex:"\\sqrt{#@}",title:"Square root"},{label:"ⁿ√",latex:"\\sqrt[#?]{#@}",title:"Nth root"},{label:"π",latex:"\\pi",title:"Pi"},{label:"≤",latex:"\\leq",title:"Less than or equal to"},{label:"≥",latex:"\\geq",title:"Greater than or equal to"},{label:"±",latex:"\\pm",title:"Plus or minus"},{label:"∞",latex:"\\infty",title:"Infinity"},{label:"θ",latex:"\\theta",title:"Theta"},{label:"sin",latex:"\\sin",title:"Sine"},{label:"cos",latex:"\\cos",title:"Cosine"},{label:"log",latex:"\\log",title:"Logarithm"}].map(item => <button type="button" key={item.title} title={item.title} aria-label={item.title} onMouseDown={e => e.preventDefault()} onClick={() => { mathField.current?.insert(item.latex); mathField.current?.focus(); }}>{item.label}</button>)}<button type="button" title="More symbols" onClick={() => window.mathVirtualKeyboard?.show()}>⌨</button></div><div ref={mathContainer} className="math-field-container" />{mathLoading && <p>Loading maths editor…</p>}{mathError && <p className="exam-error" role="alert">{mathError}</p>}<p className="equation-hint">Type directly or use the symbols above. The equation will be inserted into part {mathPart}.</p><div className="crop-buttons"><button disabled={mathLoading} onClick={() => { window.mathVirtualKeyboard?.hide(); insertVisualMath(); }}>Confirm - Insert equation</button><button onClick={() => { window.mathVirtualKeyboard?.hide(); setMathPart(null); }}>Cancel</button></div></div></div>}
    {screenImage && <div className="crop-overlay" role="dialog" aria-modal="true" aria-labelledby="crop-title"><div className="crop-dialog"><h2 id="crop-title">Select calculator working</h2><p>Drag a rectangle around the working to insert. Nothing else from your screen will be saved.</p><div className="crop-scroller"><div className="crop-image" onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); const p = point(e); cropStart.current = p; setCrop({ ...p, w: 0, h: 0 }); }} onPointerMove={e => { if (!cropStart.current) return; const p = point(e), start = cropStart.current; setCrop({ x: Math.min(start.x,p.x), y: Math.min(start.y,p.y), w: Math.abs(p.x-start.x), h: Math.abs(p.y-start.y) }); }} onPointerUp={() => { cropStart.current = null; }}><img ref={cropImage} src={screenImage} alt="Captured screen. Drag over the area containing calculator working." draggable={false} />{crop && <span className="crop-selection" style={{ left: crop.x, top: crop.y, width: crop.w, height: crop.h }} />}</div></div><div className="crop-buttons"><button onClick={() => { setScreenImage(""); setCrop(null); }}>Cancel</button><button disabled={!crop || crop.w < 3 || crop.h < 3} onClick={insertCrop}>Insert selection into part {activePart}</button></div></div></div>}
  </main>;
}
