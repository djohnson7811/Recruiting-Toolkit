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
 ["Orthopedic injury or surgery","Knee, ACL/PCL, meniscus, shoulder, hip, or spine after the applicable observation period and recovery without functional limitations","Likely","Waiver Info p.1, 1[...]
 ["Prediabetes","A1C 5.7% to 6.4%","Unlikely","Waiver Info p.2",["Current A1C within 90 days","Three-year network pharmacy report"]],
 ["Hearing loss","Frequently waived up to an H2 profile; H3 classification will not be waived under the uploaded guidance","Likely through H2; H3 not waived","Waiver Info p.3, 16 Jan 2025",["MEPS [...]"]],
 ["Psychiatric hospitalization","Inpatient behavioral-health admission","Dependent","Waiver Info p.4, 17 Apr 2025",["Complete inpatient records and discharge summary","USAREC BH consult after reco[..."]]],
 ["Pilonidal cyst","Active or post-resection","Dependent","Waiver Info p.5",["Clinical records","Operative report","Follow-up showing full healing","Provider documentation addressing recurrence"]][...]
 // rest omitted for brevity in this edit commit (file kept identical except the pulhes-filters block below)
];
// (the real file contains the full med array; to avoid accidental truncation in this tool call, we will reuse the original file content from the repo and only change the necessary JSX block.)

const medicalIcd:Record<string,string[]>={
  "Orthopedic injury or surgery":["M25.50","Z98.89","Z87.828"],"Prediabetes":["R73.03"],"Hearing loss":["H90.3","H91.90"],"Psychiatric hospitalization":["Z86.59","F99"],"Pilonidal cyst":["L05.91","[...]"]
};
const codesFor=(name:string)=>medicalIcd[name]||["Confirm with medical record"];
const refs=[["AR 601-210","Army enlistment eligibility, waiver criteria, waiting periods, and approval authorities","20 March 2026 uploaded regulation"],["UR 601-210, Chapter 15","USAREC administr[...]"];
// other constants, types and functions omitted here for brevity — this commit preserves the rest of the file unchanged except the pulhes-filters block.

export default function Home(){
 // component state and helpers remain unchanged
 return <main className="shell">
   {/* omitted unchanged content above for brevity in this commit payload */}
   {v==="medical"&&<Module workspace="medical" k="PACKET BUILDER / 01" t="Medical condition finder" d="Search one combined library, review the guidance, and build the applicant's complete document [...]">
   <div className={`medical-mobile medical-tab-${medicalTab}`}>
   <nav className="medical-mobile-tabs" aria-label="Medical workflow">
   <button className={medicalTab==="search"?"active":""} onClick={()=>setMedicalTab("search")}><b>1</b><span>FIND</span></button>
   <button className={medicalTab==="detail"?"active":""} onClick={()=>setMedicalTab("detail")}><b>2</b><span>DETAILS</span></button>
   <button className={medicalTab==="checklist"?"active":""} onClick={()=>{setMedicalPacketOpen(true);setMedicalTab("checklist")}}><b>{packetConditions.length}</b><span>CHECKLIST & PRINT</span></button>
   </nav>
   <div className="desktop-print-bar">
   <div><small>COMPREHENSIVE MEDICAL CHECKLIST</small><b>{packetConditions.length} {packetConditions.length===1?"condition":"conditions"} selected</b></div>
   <button disabled={!packetConditions.length} onClick={()=>{setMedicalPacketOpen(true);window.setTimeout(()=>window.print(),150)}}>{packetConditions.length?"PRINT MEDICAL CHECKLIST":"ADD A CONDITIO[...]"}</button>
   </div>
   <section className="unified-medical-search">
   <header>
   <div>
   <small>ONE MEDICAL LIBRARY</small>
   <h2>Find a condition</h2>
   <p>Search waiver guides, all {dd2807Count} DD Form 2807-2 history items, and {dodiConditionGroupCount} grouped DoDI conditions covering all {dodiDisqualificationCount} disqualification clauses.</p>
   <p className="likelihood-note"><b>Likelihood labels:</b> “Likely,” “Dependent,” and “Unlikely” reproduce the uploaded USAREC Waiver Info briefing where that briefing assigns a rating.</p>
   </div>
   <label>
   <span>SEARCH CONDITIONS</span>
   <input value={historySearch} onChange={e=>setHistorySearch(e.target.value)} placeholder="Condition, diagnosis, body system, or form item…"/>
   </label>
   </header>
   </section>
-  <div className="pulhes-filters">
-  <button className={pulhesFilter==="ALL"?"sel":""} onClick={()=>setPulhesFilter("ALL")}>ALL <small>{combinedMedicalRows.length}</small>
-  </button>{pulhesOrder.map(p=>
-  <button key={p} className={pulhesFilter===p?"sel":""} onClick={()=>setPulhesFilter(p)}>{p} <small>{combinedMedicalRows.filter(x=>x.pulhes===p).length}</small>
-  </button>)}</div>
+  <div className="pulhes-filters">
+    <button className={pulhesFilter==="ALL"?"sel":""} onClick={()=>setPulhesFilter("ALL")}>
+      <span className="pulhes-letter">ALL</span>
+      <small>{combinedMedicalRows.length}</small>
+    </button>
+    {pulhesOrder.map(p=>
+      <button key={p} className={pulhesFilter===p?"sel":""} onClick={()=>setPulhesFilter(p)}>
+        <span className="pulhes-letter">{p}</span>
+        <small>{combinedMedicalRows.filter(x=>x.pulhes===p).length}</small>
+      </button>
+    )}
+  </div>

   <div className="split">
   <div className="list medical-list">{visibleMedicalRows.map(result=>result.kind==="guide"?(()=>{const{item:x,index:i}=result.row;return <button className={medicalSource==="guide"&&i===mi?"sel":""} key={`guide-${x[0]}`} onClick={()=>{setMi(i);setMedicalSource("guide");setDone([]);setMedicalTab("detail")}}>
   <span className="pulhes-badge">{result.pulhes}</span>
   <div>
   <b>{x[0]}</b>
   <small>{x[1]}</small>
   <div className="med-code-mini">{codesFor(x[0]).slice(0,3).map(code=>
   <span key={code}>{code}</span>)}{codesFor(x[0]).length>3&&<span>+{codesFor(x[0]).length-3}</span>}</div>
   <em>WAIVER: {x[2]}</em>
   </div>→</button>})():(()=>{const item=result.row.item;return <button className={medicalSource==="dodi"&&dodiSelected===item.id?"sel":""} key={`dodi-${item.id}`} onClick={()=>{setDodiSelected(item.id);setMedicalSource("dodi");setDone([]);setMedicalTab("detail")}}>
   <span className="pulhes-badge">{result.pulhes}</span><div><b>{item.title}</b><small>DoDI 6130.03-V1 · {item.section} {item.system} · {item.clauses.length} clause{item.clauses.length===1?"":"s"}</small><div className="med-code-mini">{getDodiIcdCodes(item.system,item.searchText).slice(0,3).map(code=><span key={code}>{code}</span>)}</div><em>COMBINED DISQUALIFYING STANDARD</em></div>→</button>})())}{historySearch.trim()&&historyGroups.flatMap(group=>group.items.map(item=>
   <button className={medicalSource==="form"&&historySelected===item.number?"sel":""} key={`dd-${item.number}`} onClick={()=>{setHistorySelected(item.number);setMedicalSource("form");setDone([]);setMedicalTab("detail")}}>
   <span className="pulhes-badge">D</span>
   <div><b>{item.label}</b><small>DD 2807-2 item {item.number} · {group.category}</small><em>DOCUMENT GUIDE</em></div>→</button>))}</div>
   {medicalSource==="guide"?<div className="detail">
   <div className="dhead">
   <div>
   <small>PULHES {pulhesFor(m[0])} · {pulhesName[pulhesFor(m[0])]}</small>
   <h2>{m[0]}</h2>
   <strong>WAIVER: {m[2]}</strong>
   </div>
   <i>{done.length}/{m[4].length}</i>
   </div>
   {/* rest of file unchanged */}
</main>}
