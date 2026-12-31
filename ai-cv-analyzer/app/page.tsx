"use client";
import {useRef,useState} from "react";
import {ArrowDownToLine,ArrowRight,BookOpen,Check,CheckCircle2,ChevronRight,ClipboardList,FileText,FileUp,Info,LoaderCircle,LockKeyhole,ScanText,Sparkles,Target,X} from "lucide-react";
import {analyzeResume,MAX_TEXT,SAMPLE_JOB,SAMPLE_RESUME,type Analysis} from "@/lib/analyze";
export default function Home(){
 const [resume,setResume]=useState(""),[job,setJob]=useState(""),[fileName,setFileName]=useState(""),[result,setResult]=useState<Analysis|null>(null),[advice,setAdvice]=useState(""),[ai,setAi]=useState(false),[busy,setBusy]=useState(false),[reading,setReading]=useState(false),[error,setError]=useState(""),[aiError,setAiError]=useState(""),[drag,setDrag]=useState(false);
 const input=useRef<HTMLInputElement>(null),resultsRef=useRef<HTMLElement>(null);
 function clearResult(){setResult(null);setAdvice("");setError("");setAiError("");}
 async function readFile(file:File){
  if(file.size>10*1024*1024){setError("Choose a PDF or TXT file smaller than 10 MB.");return;}
  if(!/\.(pdf|txt)$/i.test(file.name)){setError("Only PDF and TXT files are supported.");return;}
  clearResult();setReading(true);
  try{
   let text="";
   if(file.name.toLowerCase().endsWith(".txt"))text=await file.text();
   else{
    const pdfjs=await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc="/pdf.worker.min.mjs";
    const pdf=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;
    try{if(pdf.numPages>30)throw new Error("Please upload a PDF with no more than 30 pages.");
    for(let i=1;i<=pdf.numPages;i++){const page=await pdf.getPage(i);const content=await page.getTextContent();text+=content.items.map(item=>"str" in item?item.str+(item.hasEOL?"\n":" "):"").join("")+"\n";}}
    finally{await pdf.destroy();}
   }
   if(text.trim().length<40)throw new Error("No readable text found. Scanned PDFs need OCR; paste your resume text instead.");
   if(text.length>MAX_TEXT)throw new Error("The extracted text is too long. Use a shorter resume.");
   setResume(text.trim());setFileName(file.name);
  }catch(e){setError(e instanceof Error?e.message:"Unable to read this file.");}finally{setReading(false);if(input.current)input.current.value="";}
 }
 function loadSample(){setResume(SAMPLE_RESUME);setJob(SAMPLE_JOB);setFileName("");clearResult();}
 function reset(){setResume("");setJob("");setFileName("");clearResult();setAi(false);}
 async function run(){
  clearResult();
  if(resume.trim().length<40||job.trim().length<30){setError("Add at least 40 characters of resume text and 30 characters of job description.");return;}
  const local=analyzeResume(resume,job);setResult(local);
  if(window.matchMedia("(max-width: 900px)").matches)setTimeout(()=>resultsRef.current?.scrollIntoView({behavior:"smooth"}),50);
  if(!ai)return;
  setBusy(true);
  try{const response=await fetch("/api/analyze",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({resume,job,consent:true})});const data=await response.json();if(!response.ok)throw new Error(data.error||"AI request failed.");setAdvice(data.advice||"");}
  catch(e){setAiError(e instanceof Error?e.message:"AI feedback is unavailable.");}
  finally{setBusy(false);}
 }
 function download(){
  if(!result)return;
  const report=`ResumeLens report\nEstimated match: ${result.score}/100\nKeyword coverage: ${result.coverage}%\nStructure: ${result.structure}%\n\nMatched: ${result.matched.join(", ")||"None"}\nMissing: ${result.missing.join(", ")||"None"}\n\nSuggestions:\n${result.suggestions.map(s=>"- "+s).join("\n")}\n${advice?"\nGemini coaching:\n"+advice:""}\n\nThis is a heuristic review, not an employer ATS score or hiring prediction.`;
  const url=URL.createObjectURL(new Blob([report],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="resume-review.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 return <div className="app">
  <header><div className="brand"><div className="brand-icon"><ScanText size={24}/></div><div>Resume<span>Lens</span><small>RESUME INTELLIGENCE</small></div></div><span className="privacy"><LockKeyhole size={15}/> Local-first analysis</span></header>
  <main>
   <section className="hero"><div className="hero-copy"><div className="hero-kicker"><Sparkles size={15}/> SMARTER JOB APPLICATIONS</div><h1>Make your resume<br className="desktop"/> <span>work for you.</span></h1><p>Compare your CV with a job description, uncover missing keywords and get actionable recommendations before applying.</p><div className="hero-actions"><button className="outline" disabled={busy||reading} onClick={loadSample}><BookOpen size={17}/> Try sample resume <ChevronRight size={16}/></button><span className="hero-note">No account required</span></div></div><div className="hero-design" aria-hidden="true"><div className="hero-card"><div className="hero-card-top"><div className="hero-doc"><FileText size={24}/></div><div><b>Resume review</b><small>Example report</small></div><span className="hero-check"><Check size={17}/></span></div><div className="hero-progress"><span>Keyword alignment</span><strong>78%</strong></div><div className="hero-bar"><i/></div><div className="hero-tags"><span><Check size={12}/> React</span><span><Check size={12}/> TypeScript</span><span><Check size={12}/> Git</span></div><div className="hero-card-bottom"><Sparkles size={16}/> Ready for improvement</div></div></div></section>
   <div className="workspace-head"><div><h2>Analyze your CV</h2><p>Provide your resume and the role you want to apply for.</p></div><button className="text-button" disabled={busy||reading} onClick={reset}><X size={15}/> Clear all</button></div>
   <div className="workspace">
    <section className="inputs">
     <article className="panel"><div className="panel-title"><div className="step-icon"><FileText size={20}/></div><div><h3>Your resume</h3><p>Upload a file or paste your resume text.</p></div></div>
     <input type="file" ref={input} accept=".pdf,.txt,application/pdf,text/plain" hidden onChange={e=>{const f=e.target.files?.[0];if(f)void readFile(f);}} disabled={busy||reading}/>
     <button className={"drop "+(drag?"drag":"")} disabled={busy||reading} onClick={()=>input.current?.click()} onDragOver={e=>{e.preventDefault();if(!busy&&!reading)setDrag(true);}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);if(!busy&&!reading&&e.dataTransfer.files[0])void readFile(e.dataTransfer.files[0]);}}>{reading?<LoaderCircle className="spin" size={27}/>:<FileUp size={27}/>}<strong>{reading?"Extracting text…":fileName||"Click to upload or drop a file"}</strong><small>PDF or TXT · up to 10 MB</small></button>
     <div className="divider"><span/>or paste text<span/></div><textarea aria-label="Resume text" placeholder="Paste your resume here..." value={resume} maxLength={MAX_TEXT} disabled={busy||reading} onChange={e=>{setResume(e.target.value);setFileName("");clearResult();}}/><div className="count">{resume.length.toLocaleString()} / {MAX_TEXT.toLocaleString()}</div></article>
     <article className="panel"><div className="panel-title"><div className="step-icon teal"><ClipboardList size={20}/></div><div><h3>Job description</h3><p>Paste the requirements from a job posting.</p></div></div><textarea aria-label="Job description" className="job-text" placeholder="Paste the job description here..." maxLength={MAX_TEXT} value={job} disabled={busy||reading} onChange={e=>{setJob(e.target.value);clearResult();}}/><div className="count">{job.length.toLocaleString()} / {MAX_TEXT.toLocaleString()}</div></article>
     <article className="ai-options"><label><input type="checkbox" checked={ai} disabled={busy||reading} onChange={e=>setAi(e.target.checked)}/><span><b>Include Gemini AI coaching</b><small>Optional. Sends resume and job text to Gemini; remove sensitive personal information first. Requires a server API key.</small></span><Sparkles size={19}/></label></article>
     {error&&<div className="error" role="alert"><Info size={17}/>{error}</div>}
     <button className="primary analyze" onClick={run} disabled={busy||reading}>{busy?<LoaderCircle className="spin" size={19}/>:<Sparkles size={19}/>} {busy?"Generating AI feedback…":"Analyze resume"}<ArrowRight size={18}/></button>
     <p className="fine-print"><LockKeyhole size={13}/> Offline analysis runs locally in your browser. No resume is stored by this app.</p>
    </section>
    <section ref={resultsRef} className="results" aria-live="polite">
     <article className="panel result-panel"><div className="panel-title"><div className="step-icon blue"><Target size={20}/></div><div><h3>Analysis report</h3><p>Estimated alignment with the selected role</p></div>{result&&<button className="icon-button" onClick={download} aria-label="Download report" title="Download report"><ArrowDownToLine size={19}/></button>}</div>
     {!result?<div className="empty"><div className="empty-art"><ScanText size={45}/><span><Sparkles size={21}/></span></div><h3>Your results will appear here</h3><p>Upload your resume and add a job description to see your keyword match, structure and practical next steps.</p><button className="outline" disabled={busy||reading} onClick={loadSample}>Use sample data <ChevronRight size={15}/></button></div>:<><div className="score-box"><div className="ring" style={{background:`conic-gradient(#6963e9 ${result.score}%,#e6e5f4 0)`}}><div><strong>{result.score}<small>/100</small></strong><span>Match estimate</span></div></div><div className="score-copy"><span className="tag">{result.score>=75?"Strong alignment":result.score>=50?"Room to improve":"Early alignment"}</span><h3>Resume match</h3><p>A transparent estimate using 70% recognized keyword coverage and 30% structural checks.</p></div></div><div className="subscores"><div><span>Keyword coverage <b>{result.coverage}%</b></span><div className="bar"><i style={{width:result.coverage+"%"}}/></div></div><div><span>Resume structure <b>{result.structure}%</b></span><div className="bar"><i style={{width:result.structure+"%",background:"#20a58a"}}/></div></div></div><p className="disclaimer"><Info size={15}/> Not an actual employer ATS score or hiring prediction. Only recognized keywords are measured.</p></>}
     </article>
     {result&&<><article className="panel"><div className="panel-title"><div className="step-icon teal"><CheckCircle2 size={20}/></div><div><h3>Keyword comparison</h3><p>{result.matched.length} matched · {result.missing.length} missing recognized skills</p></div></div><h4 className="good">Matched keywords</h4><div className="pills">{result.matched.length?result.matched.map(k=><span className="match" key={k}><Check size={14}/>{k}</span>):<p>No recognized matching keywords.</p>}</div><h4 className="warn">Missing keywords</h4><div className="pills">{result.missing.length?result.missing.map(k=><span className="missing" key={k}>{k}</span>):<p>No missing recognized keywords.</p>}</div></article>
     <article className="panel"><div className="panel-title"><div className="step-icon"><ClipboardList size={20}/></div><div><h3>Structure checklist</h3><p>Basic text-based signals</p></div></div><div className="checks">{result.checks.map(c=><div key={c.name}><span>{c.name}</span>{c.passed?<CheckCircle2 color="#179676" size={19}/>:<Info color="#c18321" size={19}/>}</div>)}</div></article>
     <article className="panel"><div className="panel-title"><div className="step-icon"><Sparkles size={20}/></div><div><h3>Recommended improvements</h3><p>Practical next steps for your application</p></div></div><ol className="suggestions">{result.suggestions.map(s=><li key={s}>{s}</li>)}</ol>{busy&&<div className="ai-message"><LoaderCircle className="spin" size={17}/> Generating Gemini coaching...</div>}{aiError&&<p className="error" role="alert">{aiError}</p>}{advice&&<div className="ai-advice"><h4><Sparkles size={16}/> Gemini coaching</h4><p>{advice}</p></div>}</article></>}
     {!result&&<article className="panel how"><h3>What you’ll get</h3><div><span><Target size={19}/></span><div><b>Role-specific match estimate</b><p>Transparent keyword coverage</p></div></div><div><span><ClipboardList size={19}/></span><div><b>Missing skills &amp; structure</b><p>Find gaps in your resume</p></div></div><div><span><Sparkles size={19}/></span><div><b>Actionable recommendations</b><p>Improve with truthful evidence</p></div></div></article>}
    </section>
   </div>
   <footer>ResumeLens · Portfolio project · Applicant self-review tool</footer>
  </main>
 </div>
}
