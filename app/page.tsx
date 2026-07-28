"use client";
/* eslint-disable react/no-unescaped-entities */
import Image from "next/image";
import {useEffect,useMemo,useState,type ReactNode} from "react";
import armyStar from "../public/us-army-star.png";
import {offenses,type OffenseCategory} from "./offenses";
import {icdCodes} from "./icd-codes";
import {getIcdGuidance} from "./icd-guidance";
import {dd2807Count,dd2807History,getDd2807Guidance} from "./dd2807-history";
import {dodiDisqualificationCount} from "./dodi-disqualifications";
import {dodiConditionGroupCount,dodiConditionGroups} from "./dodi-condition-groups";
import {getDodiIcdCodes} from "./dodi-icd";
import {lawEnforcementAgencies} from "./law-enforcement-agencies";
import {dbmProfiles,dbmQuestions,type DbmKey} from "./dbm-questionnaire";
import AppleMdt from "./applemdt";
import {exportSheetAsPicture} from "./export-image";
type View="home"|"medical"|"moral"|"memo"|"tattoo"|"dbm"|"applemdt"|"codes"|"references";
const med=[
 ["Orthopedic injury or surgery","Knee, ACL/PCL, meniscus, shoulder, hip, or spine after the applicable observation period and recovery without functional limitations","Likely","Waiver Info p.1, 1[...]",
 ["Prediabetes","A1C 5.7% to 6.4%","Unlikely","Waiver Info p.2",["Current A1C within 90 days","Three-year network pharmacy report"]],
 ["Hearing loss","Frequently waived up to an H2 profile; H3 classification will not be waived under the uploaded guidance","Likely through H2; H3 not waived","Waiver Info p.3, 16 Jan 2025",["MEPS [...]"]],
 ["Psychiatric hospitalization","Inpatient behavioral-health admission","Dependent","Waiver Info p.4, 17 Apr 2025",["Complete inpatient records and discharge summary","USAREC BH consult after reco[...]"]],
 ["Pilonidal cyst","Active or post-resection","Dependent","Waiver Info p.5",["Clinical records","Operative report","Follow-up showing full healing","Provider documentation addressing recurrence"]][...],
 ["Atopic dermatitis or eczema","Flares, medication, PPE impact","Likely when controlled","Waiver Info p.6",["Past clinic encounters","Three-year prescription records","Provider exam within one ye[...]"]],
 ["Depressive disorder, single episode","Counseling or medication","Likely when stable","Waiver Info p.7",["All clinical encounters","Five-year pharmacy report","Release from psychologist or psych[...]"]],
 ["Keratoconus","Corneal stability or cross-linking","Unlikely","Waiver Info p.8",["Required period of visual stability","All surgical and clinical notes","Completed accession eye worksheet"]],
 ["Hypertension","High blood pressure or medication; the guidance states a waiver can be granted even when an applicant takes blood-pressure medication","Likely","Waiver Info p.9, 13 Feb 2025",["A[..."]],
 ["Eating disorder","Anorexia, bulimia, binge-eating","Unlikely","Waiver Info p.11",["Applicant symptom and treatment timeline","Current height and weight","Treatment records","Evidence of remissi[...]"]],
 ["Polycystic ovary syndrome","PCOS; metabolic complications such as diabetes, obesity, hypertension, or high cholesterol are important to the review","Unlikely","Waiver Info p.12, 27 Feb 2025",["[...]"]],
 ["Astigmatism or refractive error","Regular, irregular, unilateral, or bilateral astigmatism","Dependent on degree and corrected vision","DoDI 6130.03-V1 paras 6.2-6.3",["Current manifest and cyc[...]"]],
 ["PRK or LASIK","Laser vision correction","Likely when stable","Waiver Info p.13",["Pre-op refraction","Two post-op refractions one month apart","Treating clinician stability letter"]],
 ["Peanut allergy","Anaphylaxis, EpiPen, oral challenge","Dependent","Waiver Info p.14",["Five-year pharmacy records","Clinical encounters and ER notes","Allergist evaluation","Medically performed[...]"]],
 ["Insomnia","Sleep medication or treatment","Likely","Waiver Info p.15, 23 Apr 2025",["Three-year sleep-medication history","Treating-provider notes","Applicant statement on medication frequency,[...]"]],
 ["Crohn's disease or ulcerative colitis","Inflammatory bowel disease","Unlikely","Waiver Info p.16; DoDI 6130.03-V1 para 6.12.c",["Gastroenterology records","Medication history","Imaging, endosco[...]"]],
 ["Asthma or airway hyper-responsiveness","Asthma, reactive airway disease, exercise-induced bronchospasm after age 13","Review required","DoDI 6130.03-V1 para 6.10.e",["All primary-care, urgent-c[...]"]],
 ["Spontaneous pneumothorax","Collapsed lung not caused by trauma or surgery","Review required","DoDI 6130.03-V1 para 6.10.o",["Emergency and hospitalization records","Chest imaging reports","Thor[...]"]],
 ["Gastroesophageal reflux disease","GERD with complications or persistent symptoms","Review required","DoDI 6130.03-V1 para 6.12.a",["Gastroenterology and primary-care records","Medication histor[...]"]],
 ["Irritable bowel syndrome","IBS symptomatic or medically managed within 24 months","Review required","DoDI 6130.03-V1 para 6.12.c.(9)",["Gastroenterology records","Medication history","Diagnosti[...]"]],
 ["Celiac disease or malabsorption","Celiac sprue and intestinal malabsorption syndromes","Review required","DoDI 6130.03-V1 para 6.12.c.(3)",["Gastroenterology records","Endoscopy and biopsy resu[...]"]],
 ["Hepatitis or chronic liver disease","Hepatitis B/C, fatty liver with impairment, cirrhosis","Review required","DoDI 6130.03-V1 para 6.12.d",["Hepatology or gastroenterology records","Complete l[...]"]],
 ["Kidney stones","Recurrent or unresolved urinary calculi","Review required","DoDI 6130.03-V1 para 6.15",["Emergency, urology, and primary-care records","Imaging reports identifying stone burden"...]]
] as const;
const medicalIcd:Record<string,string[]>={
  "Orthopedic injury or surgery":["M25.50","Z98.89","Z87.828"],"Prediabetes":["R73.03"],"Hearing loss":["H90.3","H91.90"],"Psychiatric hospitalization":["Z86.59","F99"],"Pilonidal cyst":["L05.91","[...]"]
};
const codesFor=(name:string)=>medicalIcd[name]||["Confirm with medical record"];
const refs=[["AR 601-210","Army enlistment eligibility, waiver criteria, waiting periods, and approval authorities","20 March 2026 uploaded regulation"],["UR 601-210, Chapter 15","USAREC administr[..."]];
const tattooGuidance=[
 {name:"Behind the ear",items:["Full-page direct side-view photo taken at a 90-degree angle","Plain, clear background with full head and neck visible","Close photo from 1-2 feet and distant photo [...]"]},
 {name:"Hand",items:["One full-page unobstructed photo of the tattoo","One measurement photo showing length","One measurement photo showing width","For right-hand tattoos: front photo of applicant[..."]},
 {name:"Back of neck",items:["Full-page unobstructed photo showing tattoo exposed beyond the T-shirt line","Plain background with full head and neck visible","Close photo from 1-2 feet","Measureme[..."]},
 {name:"Universal packet items",items:["OCP top must fit the applicant in accordance with AR 670-1; cuffs and collar must rest naturally","Applicant statement explaining tattoo meaning","Applicant[..."]}
];
type Charge={id:number;category:OffenseCategory|"None";code:string;offenseDate:string;disposition:string;dispositionDate:string;agencyId:string};
type TattooRow={id:number;location:string;description:string;meaning:string};
type Pulhes="P"|"U"|"L"|"H"|"E"|"S";
const pulhesOrder:Pulhes[]=["P","U","L","H","E","S"];
const pulhesName:Record<Pulhes,string>={P:"Physical",U:"Upper",L:"Lower",H:"Hearing",E:"Eyes",S:"Psychiatric"};
const courtDispositions=["Dismissed","Guilty / Convicted","Not Guilty / Acquitted","Deferred Adjudication","Pretrial Diversion","Nolle Prosequi","No-Billed by Grand Jury","Probation Completed","Pe[..."];
function pulhesFor(name:string):Pulhes{const n=name.toLowerCase();if(/hearing/.test(n))return"H";if(/keratoconus|prk|lasik|vision|eye|astigmatism|refractive/.test(n))return"E";if(/upper-extremity|[...]
function pulhesForDodi(system:string):Pulhes{if(/UPPER EXTREMITY/.test(system))return"U";if(/LOWER EXTREMITY/.test(system))return"L";if(/EARS|HEARING/.test(system))return"H";if(/EYES|VISION/.test([...]
const displayDate=(value:string)=>value?new Date(`${value}T00:00:00`).toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"}):"[date not entered]";
const dodiDocuments=(system:string)=>["Complete medical records for the diagnosis, treatment, and follow-up","Current treating-provider evaluation describing present status, symptoms, limitations,[...]
export default function Home(){
 const[v,setV]=useState<View>("home"),[mi,setMi]=useState(0),[done,setDone]=useState<number[]>([]),[medicalPacket,setMedicalPacket]=useState<number[]>([]),[medicalSource,setMedicalSource]=useState[...] 
 const[tattooStatement,setTattooStatement]=useState({service:"",merit:""});
 const[tattooPolished,setTattooPolished]=useState("");
 const[tattoos,setTattoos]=useState<TattooRow[]>([{id:1,location:"",description:"",meaning:""}]);
 const[moralStatement,setMoralStatement]=useState({circumstances:"",learned:"",prevention:""});
 const[moralPolished,setMoralPolished]=useState("");
 const[memoImproved,setMemoImproved]=useState(false);
 const[dbmAnswers,setDbmAnswers]=useState<Partial<Record<number,DbmKey>>>({});
 const[dbmSubmitted,setDbmSubmitted]=useState(false);
 const[medicalPacketOpen,setMedicalPacketOpen]=useState(false);
 const[medicalTab,setMedicalTab]=useState<"search"|"detail"|"checklist">("search");
 // added: detect layout breakpoint for toggling mobile vs desktop classes
 const [isMobileLayout, setIsMobileLayout] = useState(false);
 useEffect(() => {
   if (typeof window === "undefined") return;
   const mq = window.matchMedia("(max-width: 1099px)");
   const apply = () => setIsMobileLayout(mq.matches);
   apply();
   mq.addEventListener?.("change", apply);
   return () => mq.removeEventListener?.("change", apply);
 }, []);

 const[moralStatementOpen,setMoralStatementOpen]=useState(false);
 const[moralTab,setMoralTab]=useState<"charges"|"result"|"statement">("charges");
 const[moralStatementView,setMoralStatementView]=useState<"write"|"preview">("write");
 const[applicantName,setApplicantName]=useState("");
 const[memo,setMemo]=useState({subject:"Request for Conduct Waiver",circumstances:"",rehabilitation:"",recommendation:"I recommend approval based on demonstrated rehabilitation, current qualificat[...]"});
 const completedCharges=charges.filter(charge=>charge.category!=="None"&&charge.code);
 const selected=useMemo(()=>charges.filter(charge=>charge.category!=="None"&&charge.code).map(c=>offenses.find(o=>o.code===c.code)).filter(Boolean),[charges]);
 const trafficOnly=selected.length>0&&selected.every(o=>o?.category==="Traffic");
 const route=useMemo(()=>{const nt=selected.filter(o=>o?.category==="Nontraffic").length,mc=selected.filter(o=>o?.category==="Misconduct").length,mj=selected.filter(o=>o?.category==="Major miscon[...]
 // ... rest of component unchanged
 const commanderMemoNeeded=selected.length>0&&!trafficOnly&&(route[0]==="BATTALION WAIVER"||route[0]==="CG, USARD REVIEW"||route[1].includes("conduct waiver indicated"));
 // many other constants and logic remain the same
 return <main className="shell">
 <aside>
 <div className="mark">★<i/>
 </div>
 <nav>{nav("Home","home","⌂")}{nav("APPLEMDT","applemdt","A")}{nav("Medical","medical","+")}{nav("Moral","moral","⚖")}{nav("Memo","memo","▤")}{nav("Tattoo","tattoo","◇")}{nav("DBM","dbm","[...")}
 <small>DECISION SUPPORT<br/>
 <strong>v1.1</strong>
 </small>
 </aside>
 <section className="work">
 <header className="top">
 <button onClick={()=>setV("home")}>WAIVER TOOLKIT</button>
 <div>◆ POLICY STATUS: <b>VERIFY CURRENT</b>
 </div>
 </header>
 {v==="home"&&<>
 <!-- home content omitted for brevity -->
 </>}
 {v==="applemdt"&&<Module workspace="applemdt" k="APPLICANT PREQUALIFICATION / 00" t="APPLEMDT applicant screening" d="Work through the Army interview qualification areas, identify items requiring recruiter review, and print a completed prequalification summary."><AppleMdt applicantName={applicantName}/></Module>}
 {v==="medical"&&<Module workspace="medical" k="PACKET BUILDER / 01" t="Medical condition finder" d="Search one combined library, review the guidance, and build the applicant's complete document checklist.">
-<div className={`medical-mobile medical-tab-${medicalTab}`}>
+<div className={`${isMobileLayout ? "medical-mobile" : "medical-workspace"} medical-tab-${medicalTab}`}>
 <nav className="medical-mobile-tabs" aria-label="Medical workflow">
 <button className={medicalTab==="search"?"active":""} onClick={()=>setMedicalTab("search")}><b>1</b><span>FIND</span></button>
 <button className={medicalTab==="detail"?"active":""} onClick={()=>setMedicalTab("detail")}><b>2</b><span>DETAILS</span></button>
 <button className={medicalTab==="checklist"?"active":""} onClick={()=>{setMedicalPacketOpen(true);setMedicalTab("checklist")}}><b>{packetConditions.length}</b><span>CHECKLIST & PRINT</span></button>
 </nav>
 <div className="desktop-print-bar">
 <div><small>COMPREHENSIVE MEDICAL CHECKLIST</small><b>{packetConditions.length} {packetConditions.length===1?"condition":"conditions"} selected</b></div>
 <button disabled={!packetConditions.length} onClick={()=>{setMedicalPacketOpen(true);window.setTimeout(()=>window.print(),150)}}>{packetConditions.length?"PRINT MEDICAL CHECKLIST":"ADD A CONDITION TO PRINT"}</button>
 </div>
 <!-- rest omitted for brevity -->
 </div>
 </Module>}
 <!-- moral section -->
 {v==="moral"&&<Module workspace="moral" k="ROUTING TOOL / 02" t="Moral waiver finder" d="List every charge, estimate the pathway, and build a paragraph-format applicant statement.">
-<div className={`moral-mobile moral-tab-${moralTab}`}>
+<div className={`${isMobileLayout ? "moral-mobile" : "moral-workspace"} moral-tab-${moralTab}`}>
 <nav className="moral-mobile-tabs" aria-label="Moral workflow">
 <button className={moralTab==="charges"?"active":""} onClick={()=>setMoralTab("charges")}><b>{completedCharges.length}</b><span>CHARGES</span></button>
 <button className={moralTab==="result"?"active":""} onClick={()=>setMoralTab("result")}><b>2</b><span>WAIVER RESULT</span></button>
 <button className={moralTab==="statement"?"active":""} onClick={()=>{setMoralStatementOpen(true);setMoralTab("statement")}}><b>3</b><span>STATEMENT & PRINT</span></button>
 </nav>
 <!-- rest omitted for brevity -->
 </div>
 </Module>}
 <!-- rest of file unchanged -->
 </section>
 </main>}
 function Card({t,d,i,go}:{t:string,d:string,i:string,go:()=>void}){return <button className="card" onClick={go}>
 <span>{i}</span>
 <div>
 <h2>{t}</h2>
 <p>{d}</p>
 <small>● GUIDED TOOL</small>
 </div>
 <b>→</b>
 </button>}
 function Module({k,t,d,children,workspace}:{k:string,t:string,d:string,children:ReactNode,workspace?:string}){return <section className={`module${workspace?` ${workspace}-workspace`:""}`}>
 <header>
 <span>{k}</span>
 <h1>{t}</h1>
 <p>{d}</p>
 </header>{children}</section>}
 function Field({l,children}:{l:string,children:ReactNode}){return <label className="field">
 <span>{l}</span>{children}</label>}
 function Source({children}:{children:ReactNode}){return <div className="source">SOURCE: {children}</div>}
 function Notice(){return <div className="notice">
 <b>UR 601-210 universal medical-waiver items</b>
 <ul>
 <li>CMO-completed DD Form 2807-2</li>
 <li>Current DD Form 2808 and 680-ADP / USMEPCOM 680-3A</li>
 <li>All condition-related records reviewed, stamped, and initialed by the CMO</li>
 <li>Records arranged chronologically in the correct ERM medical folders</li>
 <li>Consults and supplemental evidence routed through the CMO before waiver submission</li>
 </ul>
 <strong>Do not upload records into this site.</strong> This checklist remains in the current browser session.</div>}
