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
 ["Orthopedic injury or surgery","Knee, ACL/PCL, meniscus, shoulder, hip, or spine after the applicable observation period and recovery without functional limitations","Likely","Waiver Info p.1, 16 Jan 2025",["Surgeon's release showing no functional limitations","Operative report and surgeon follow-ups","Physical therapy evaluation and discharge","Return-to-play or functional testing when directed"]],
 ["Prediabetes","A1C 5.7% to 6.4%","Unlikely","Waiver Info p.2",["Current A1C within 90 days","Three-year network pharmacy report"]],
 ["Hearing loss","Frequently waived up to an H2 profile; H3 classification will not be waived under the uploaded guidance","Likely through H2; H3 not waived","Waiver Info p.3, 16 Jan 2025",["MEPS audiogram","Required consult for unilateral or asymmetric loss and parameters 10 dB or more above standard","ENT physician or board-certified audiologist evaluation"]],
 ["Psychiatric hospitalization","Inpatient behavioral-health admission","Dependent","Waiver Info p.4, 17 Apr 2025",["Complete inpatient records and discharge summary","USAREC BH consult after records are complete","Police report when law enforcement was involved","Official facility letter if records were destroyed"]],
 ["Pilonidal cyst","Active or post-resection","Dependent","Waiver Info p.5",["Clinical records","Operative report","Follow-up showing full healing","Provider documentation addressing recurrence"]],
 ["Atopic dermatitis or eczema","Flares, medication, PPE impact","Likely when controlled","Waiver Info p.6",["Past clinic encounters","Three-year prescription records","Provider exam within one year","Flare frequency, body regions, and PPE impact"]],
 ["Depressive disorder, single episode","Counseling or medication","Likely when stable","Waiver Info p.7",["All clinical encounters","Five-year pharmacy report","Release from psychologist or psychiatrist care","Detailed applicant statement"]],
 ["Keratoconus","Corneal stability or cross-linking","Unlikely","Waiver Info p.8",["Required period of visual stability","All surgical and clinical notes","Completed accession eye worksheet"]],
 ["Hypertension","High blood pressure or medication; the guidance states a waiver can be granted even when an applicant takes blood-pressure medication","Likely","Waiver Info p.9, 13 Feb 2025",["Associated clinical encounters","One-year pharmacy records","Serial readings on separate days within a five-day period when requested","Current control information"]],
 ["Eating disorder","Anorexia, bulimia, binge-eating","Unlikely","Waiver Info p.11",["Applicant symptom and treatment timeline","Current height and weight","Treatment records","Evidence of remission and stability"]],
 ["Polycystic ovary syndrome","PCOS; metabolic complications such as diabetes, obesity, hypertension, or high cholesterol are important to the review","Unlikely","Waiver Info p.12, 27 Feb 2025",["PCP or OB/GYN encounters","Three-year prescription records","Provider exam within one year with prognosis and treatment plan","Applicant limitations statement","PCP letter confirming absence of metabolic complications, when accurate"]],
 ["Astigmatism or refractive error","Regular, irregular, unilateral, or bilateral astigmatism","Dependent on degree and corrected vision","DoDI 6130.03-V1 paras 6.2-6.3",["Current manifest and cycloplegic refraction","Best-corrected visual acuity for each eye","Optometry or ophthalmology examination","Corneal topography when irregular astigmatism or keratoconus is suspected","Complete accession eye worksheet when directed"]],
 ["PRK or LASIK","Laser vision correction","Likely when stable","Waiver Info p.13",["Pre-op refraction","Two post-op refractions one month apart","Treating clinician stability letter"]],
 ["Peanut allergy","Anaphylaxis, EpiPen, oral challenge","Dependent","Waiver Info p.14",["Five-year pharmacy records","Clinical encounters and ER notes","Allergist evaluation","Medically performed oral-challenge results, if available"]],
 ["Insomnia","Sleep medication or treatment","Likely","Waiver Info p.15, 23 Apr 2025",["Three-year sleep-medication history","Treating-provider notes","Applicant statement on medication frequency, duration, current status, and management"]],
 ["Crohn's disease or ulcerative colitis","Inflammatory bowel disease","Unlikely","Waiver Info p.16; DoDI 6130.03-V1 para 6.12.c",["Gastroenterology records","Medication history","Imaging, endoscopy, and pathology","Current prognosis"]],
 ["Asthma or airway hyper-responsiveness","Asthma, reactive airway disease, exercise-induced bronchospasm after age 13","Review required","DoDI 6130.03-V1 para 6.10.e",["All primary-care, urgent-care, and pulmonary records","Five-year pharmacy history for inhalers and respiratory medication","Pulmonary function testing when requested","Applicant statement describing symptoms, activity limits, and last medication use","Current pulmonology evaluation when directed"]],
 ["Spontaneous pneumothorax","Collapsed lung not caused by trauma or surgery","Review required","DoDI 6130.03-V1 para 6.10.o",["Emergency and hospitalization records","Chest imaging reports","Thoracic surgery or pulmonology evaluation","Documentation of resolution and recurrence history","Current activity and respiratory status"]],
 ["Gastroesophageal reflux disease","GERD with complications or persistent symptoms","Review required","DoDI 6130.03-V1 para 6.12.a",["Gastroenterology and primary-care records","Medication history","Endoscopy and pathology reports, if performed","Surgical records, if applicable","Current symptom and treatment status"]],
 ["Irritable bowel syndrome","IBS symptomatic or medically managed within 24 months","Review required","DoDI 6130.03-V1 para 6.12.c.(9)",["Gastroenterology records","Medication history","Diagnostic testing excluding other causes","Applicant statement describing symptoms and missed work or school","Current provider assessment"]],
 ["Celiac disease or malabsorption","Celiac sprue and intestinal malabsorption syndromes","Review required","DoDI 6130.03-V1 para 6.12.c.(3)",["Gastroenterology records","Endoscopy and biopsy results","Laboratory and antibody testing","Dietary treatment history","Current provider prognosis and dietary requirements"]],
 ["Hepatitis or chronic liver disease","Hepatitis B/C, fatty liver with impairment, cirrhosis","Review required","DoDI 6130.03-V1 para 6.12.d",["Hepatology or gastroenterology records","Complete laboratory trend and liver-function testing","Viral serology and viral-load results when applicable","Imaging, fibrosis assessment, or biopsy results","Treatment completion and current prognosis"]],
 ["Kidney stones","Recurrent or unresolved urinary calculi","Review required","DoDI 6130.03-V1 para 6.15",["Emergency, urology, and primary-care records","Imaging reports identifying stone burden","Stone analysis and metabolic workup, if performed","Procedure or operative reports","Current urology clearance and recurrence-prevention plan"]],
 ["Scoliosis or spine condition","DoDI degree threshold: lumbar or thoracic scoliosis of 30° or less, and thoracic kyphosis of 50° or less, are not disqualifying by degree alone. Symptoms, functional limits, equipment interference, and other paragraph 6.16 criteria still apply.","Within degree standard at ≤30° scoliosis / ≤50° kyphosis when no other disqualifying criteria apply","DoDI 6130.03-V1 para 6.16.c",["Standing full-spine AP and lateral X-rays with Cobb Method measurements","Radiology report identifying curve location and measured degree","All orthopedic, neurosurgery, and primary-care records","Current orthopedic evaluation addressing symptoms, progression, treatment, activity limits, and ability to wear military equipment","Physical therapy evaluation and discharge, if applicable","Operative reports, if applicable","Current exam documenting range of motion, neurologic status, posture, and functional limitations"]],
 ["Upper-extremity condition","Shoulder, elbow, wrist, hand, instability, limited motion","Review required","DoDI 6130.03-V1 para 6.17",["Orthopedic records","Imaging reports","Operative report, if applicable","Physical or occupational therapy discharge","Current functional exam and release without limitations"]],
 ["Lower-extremity condition","Hip, knee, ankle, foot, instability, limited motion","Review required","DoDI 6130.03-V1 para 6.18",["Orthopedic and podiatry records","Imaging reports","Operative report, if applicable","Physical therapy discharge","Current functional exam, gait assessment, and release"]],
 ["Retained orthopedic hardware","Plates, screws, rods, pins, or implanted devices","Review required","DoDI 6130.03-V1 para 6.19",["Original injury records","Operative report identifying hardware","Current imaging report","Orthopedic statement confirming healed fracture and no pain or functional limitation","Current functional testing when directed"]],
 ["Migraine or recurrent headache","Headaches affecting activities or requiring prescription treatment","Review required","DoDI 6130.03-V1 para 6.26.e-g",["Neurology and primary-care records","Headache treatment and medication history","Imaging and diagnostic testing, if performed","Applicant headache log or statement describing frequency and functional impact","Current neurology assessment when directed"]],
 ["Concussion or traumatic brain injury","Mild, moderate, or severe brain injury and persistent symptoms","Review required","DoDI 6130.03-V1 para 6.26.h-k",["Emergency, hospital, and neurology records","Imaging reports","Neuropsychological testing, if performed","School, work, or sports return-to-activity documentation","Current neurologic evaluation documenting residual symptoms and restrictions"]],
 ["Seizure history","Atraumatic seizure after age 6 or seizure medication","Review required","DoDI 6130.03-V1 para 6.26.p",["Neurology records","Complete seizure and medication timeline","Sleep-deprived EEG report when required","Brain imaging reports","Neurology evaluation after medication discontinuation"]],
 ["Sleep apnea","Sleep-related breathing disorder","Review required","DoDI 6130.03-V1 para 6.27.b",["Sleep-medicine records","Diagnostic sleep study","CPAP or other treatment compliance records","Surgical report if definitively treated","Post-treatment sleep study and symptom-resolution statement"]],
 ["ADHD","Medication, IEP/504, accommodations, or adverse performance","Review required","DoDI 6130.03-V1 para 6.28.a",["Five-year pharmacy history","Complete treatment records","IEP, 504 Plan, or work-accommodation records after age 14","High-school and college transcripts","Employer statement or performance records when requested","Applicant statement describing current functioning"]],
 ["Learning disorder or dyslexia","IEP/504, accommodations, or adverse performance after age 14","Review required","DoDI 6130.03-V1 para 6.28.b",["Diagnostic testing and treatment records","IEP or 504 Plan records","Academic transcripts","Standardized testing and accommodation history","Current school or work performance evidence"]],
 ["Anxiety disorder","Counseling, medication, recurrence, hospitalization, or suicidality","Review required","DoDI 6130.03-V1 para 6.28.q",["Complete counseling and behavioral-health records","Five-year pharmacy history","Hospitalization records, if applicable","Provider discharge or current-status statement","Applicant statement describing symptoms, treatment, and stability"]],
 ["Self-harm or suicidality","Suicide attempt, gesture, ideation with plan, recent ideation, or self-harm","Review required","DoDI 6130.03-V1 para 6.28.m-n",["All behavioral-health and counseling records","Emergency and hospitalization records","Police incident report when applicable","Five-year pharmacy history","Detailed applicant statement","Current behavioral-health evaluation when directed"]],
 ["Food allergy or anaphylaxis","Fish, shellfish, peanuts, tree nuts, systemic allergy","Review required","DoDI 6130.03-V1 para 6.23.e-g",["Allergy and immunology records","Five-year pharmacy history","Emergency treatment records","Testing results and oral-challenge results, if medically performed","Current allergist assessment of reaction history and risk"]],
 ["Diabetes or unresolved prediabetes","Diabetes mellitus, unresolved prediabetes within 24 months, gestational diabetes","Review required","DoDI 6130.03-V1 para 6.24.b",["Primary-care and endocrinology records","Current and historical A1C and fasting-glucose results","Pharmacy history","Complication screening and current treatment plan","Current endocrinology prognosis"]],
 ["Thyroid condition","Hypothyroidism, hyperthyroidism, thyroid nodule or cyst","Review required","DoDI 6130.03-V1 para 6.24.h-l",["Endocrinology and primary-care records","Thyroid laboratory trend","Ultrasound and biopsy results, if applicable","Medication history","Current provider assessment and surveillance plan"]],
 ["Rheumatologic or autoimmune condition","Lupus, rheumatoid arthritis, scleroderma, Sjögren's syndrome","Review required","DoDI 6130.03-V1 para 6.25",["Rheumatology records","Diagnostic laboratory results","Imaging and organ-involvement evaluations","Medication history","Current disease activity, prognosis, and functional assessment"]],
 ["Tumor or malignancy","Current interfering benign tumor or history of malignancy","Review required","DoDI 6130.03-V1 para 6.29",["Oncology and surgical records","Pathology report","Imaging and surveillance results","Treatment summary and completion date","Current oncology prognosis and recurrence assessment"]]
] as const;
const medicalIcd:Record<string,string[]>={
 "Orthopedic injury or surgery":["M25.50","Z98.89","Z87.828"],"Prediabetes":["R73.03"],"Hearing loss":["H90.3","H91.90"],"Psychiatric hospitalization":["Z86.59","F99"],"Pilonidal cyst":["L05.91","L05.01"],"Atopic dermatitis or eczema":["L20.9","L20.84"],"Depressive disorder, single episode":["F32.A","F32.9"],"Keratoconus":["H18.60","H18.601","H18.602","H18.603"],"Hypertension":["I10"],"Eating disorder":["F50.9","F50.00","F50.2","F50.81"],"Polycystic ovary syndrome":["E28.2"],
 "Astigmatism or refractive error":["H52.20","H52.201","H52.202","H52.203","H52.211","H52.212","H52.213","H52.221","H52.222","H52.223"],"PRK or LASIK":["Z98.89","H52.10"],"Peanut allergy":["Z91.010","Z87.892"],"Insomnia":["G47.00"],"Crohn's disease or ulcerative colitis":["K50.90","K51.90"],"Asthma or airway hyper-responsiveness":["J45.909","J45.990"],"Spontaneous pneumothorax":["J93.83"],"Gastroesophageal reflux disease":["K21.9"],"Irritable bowel syndrome":["K58.9"],"Celiac disease or malabsorption":["K90.0","K90.9"],"Hepatitis or chronic liver disease":["B18.1","B18.2","K76.0","K74.60"],"Kidney stones":["N20.0"],"Scoliosis or spine condition":["M41.9","M40.204","M54.50","M43.00","M51.9"],"Upper-extremity condition":["M25.519","M25.529","M25.539","M25.349"],"Lower-extremity condition":["M25.559","M25.569","M25.579","M21.40"],"Retained orthopedic hardware":["T84.89XS","Z96.9"],"Migraine or recurrent headache":["G43.909","R51.9"],"Concussion or traumatic brain injury":["Z87.820","F07.81","S06.9XAS"],"Seizure history":["R56.9","G40.909"],"Sleep apnea":["G47.33"],"ADHD":["F90.9"],"Learning disorder or dyslexia":["F81.9","F81.0"],"Anxiety disorder":["F41.9"],"Self-harm or suicidality":["Z91.52","R45.851","T14.91XA"],"Food allergy or anaphylaxis":["Z91.018","Z91.013","Z91.010","T78.2XXA"],"Diabetes or unresolved prediabetes":["E11.9","R73.03","O24.419"],"Thyroid condition":["E03.9","E05.90","E04.1"],"Rheumatologic or autoimmune condition":["M32.9","M06.9","M34.9","M35.0"],"Tumor or malignancy":["D49.9","Z85.9","C80.1"]
};
const codesFor=(name:string)=>medicalIcd[name]||["Confirm with medical record"];
const refs=[["AR 601-210","Army enlistment eligibility, waiver criteria, waiting periods, and approval authorities","20 March 2026 uploaded regulation"],["UR 601-210, Chapter 15","USAREC administrative, conduct, medical-waiver, supporting-document, and suitability procedures","3 January 2023 uploaded regulation"],["Moral Offenses Quick Reference","170 traffic, nontraffic, misconduct, and major misconduct codes","Uploaded classification table"],["USAREC Waiver Info","Condition-specific medical document guidance","16-page uploaded briefing"],["DoDI 6130.03, Volume 1","Medical standards and disqualifying conditions","Change 5 effective 28 May 2024"],["Tattoo TTP Do's","Photo composition and applicant-statement requirements for tattoo ETP packets","Uploaded two-page guide"],["CONDEP ICD Codes","Condition-dependent ICD-10 diagnosis reference","Uploaded two-page code list"]];
const tattooGuidance=[
 {name:"Behind the ear",items:["Full-page direct side-view photo taken at a 90-degree angle","Plain, clear background with full head and neck visible","Close photo from 1-2 feet and distant photo from 4-5 feet","Hair secured in a ponytail or bun; do not fold the ear in profile photos","One measurement photo showing length","One measurement photo showing width","One unobstructed close photo of the tattoo; ear may be folded for this photo"]},
 {name:"Hand",items:["One full-page unobstructed photo of the tattoo","One measurement photo showing length","One measurement photo showing width","For right-hand tattoos: front photo of applicant saluting","For thumb tattoos: applicant in properly fitted OCP top standing at attention","For top-of-hand tattoos: 90-degree side photo in OCP top at attention","Use plain background; close view 1-2 feet and distant view 4-5 feet when directed"]},
 {name:"Back of neck",items:["Full-page unobstructed photo showing tattoo exposed beyond the T-shirt line","Plain background with full head and neck visible","Close photo from 1-2 feet","Measurement photos showing length and width exposed beyond T-shirt line","Full-page photo while wearing properly fitted OCP top","Long hair secured to show the full neck from T-shirt line to hairline","Clear distant profile photo from 4-5 feet focused on the disqualifying tattoo"]},
 {name:"Universal packet items",items:["OCP top must fit the applicant in accordance with AR 670-1; cuffs and collar must rest naturally","Applicant statement explaining tattoo meaning","Applicant statement explaining why the applicant wants to enlist","Applicant statement describing merit supporting the request","Ensure photos are clear, correctly oriented, and unobstructed"]}
];
type Charge={id:number;category:OffenseCategory|"None";code:string;offenseDate:string;disposition:string;dispositionDate:string;agencyId:string};
type TattooRow={id:number;location:string;description:string;meaning:string};
type Pulhes="P"|"U"|"L"|"H"|"E"|"S";
const pulhesOrder:Pulhes[]=["P","U","L","H","E","S"];
const pulhesName:Record<Pulhes,string>={P:"Physical",U:"Upper",L:"Lower",H:"Hearing",E:"Eyes",S:"Psychiatric"};
const courtDispositions=["Dismissed","Guilty / Convicted","Not Guilty / Acquitted","Deferred Adjudication","Pretrial Diversion","Nolle Prosequi","No-Billed by Grand Jury","Probation Completed","Pending","Other"];
function pulhesFor(name:string):Pulhes{const n=name.toLowerCase();if(/hearing/.test(n))return"H";if(/keratoconus|prk|lasik|vision|eye|astigmatism|refractive/.test(n))return"E";if(/upper-extremity|shoulder|elbow|wrist|hand/.test(n))return"U";if(/lower-extremity|knee|ankle|foot|hip|flat foot/.test(n))return"L";if(/psychiatric|depressive|eating disorder|insomnia|adhd|learning disorder|anxiety|self-harm|suicidality|sleep apnea|migraine|concussion|brain injury|seizure/.test(n))return"S";return"P"}
function pulhesForDodi(system:string):Pulhes{if(/UPPER EXTREMITY/.test(system))return"U";if(/LOWER EXTREMITY/.test(system))return"L";if(/EARS|HEARING/.test(system))return"H";if(/EYES|VISION/.test(system))return"E";if(/LEARNING, PSYCHIATRIC, AND BEHAVIORAL/.test(system))return"S";return"P"}
const displayDate=(value:string)=>value?new Date(`${value}T00:00:00`).toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"}):"[date not entered]";
const dodiDocuments=(system:string)=>["Complete medical records for the diagnosis, treatment, and follow-up","Current treating-provider evaluation describing present status, symptoms, limitations, and prognosis","All relevant diagnostic testing, laboratory results, imaging, or specialist reports","Medication and pharmacy history, including last use and response","Operative, therapy, hospitalization, or emergency records when applicable",`Current ${system.toLowerCase()} specialist evaluation when directed by MEPS`];
export default function Home(){
 const[v,setV]=useState<View>("home"),[mi,setMi]=useState(0),[done,setDone]=useState<number[]>([]),[medicalPacket,setMedicalPacket]=useState<number[]>([]),[medicalSource,setMedicalSource]=useState<"guide"|"form"|"dodi">("guide"),[charges,setCharges]=useState<Charge[]>([{id:1,category:"None",code:"",offenseDate:"",disposition:"",dispositionDate:"",agencyId:"none"}]),[pending,setPending]=useState("no"),[tattooIndex,setTattooIndex]=useState(0),[tattooReview,setTattooReview]=useState(false),[icdSearch,setIcdSearch]=useState(""),[icdSelected,setIcdSelected]=useState("A09"),[pulhesFilter,setPulhesFilter]=useState<"ALL"|Pulhes>("ALL"),[historySearch,setHistorySearch]=useState(""),[historySelected,setHistorySelected]=useState(20),[dodiSelected,setDodiSelected]=useState(1);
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
 const[moralStatementOpen,setMoralStatementOpen]=useState(false);
 const[moralTab,setMoralTab]=useState<"charges"|"result"|"statement">("charges");
 const[moralStatementView,setMoralStatementView]=useState<"write"|"preview">("write");
 const[applicantName,setApplicantName]=useState("");
 const[memo,setMemo]=useState({subject:"Request for Conduct Waiver",circumstances:"",rehabilitation:"",recommendation:"I recommend approval based on demonstrated rehabilitation, current qualifications, and potential for honorable service."});const m=med[mi];
 const completedCharges=charges.filter(charge=>charge.category!=="None"&&charge.code);
 const selected=useMemo(()=>charges.filter(charge=>charge.category!=="None"&&charge.code).map(c=>offenses.find(o=>o.code===c.code)).filter(Boolean),[charges]);
 const trafficOnly=selected.length>0&&selected.every(o=>o?.category==="Traffic");
 const route=useMemo(()=>{const nt=selected.filter(o=>o?.category==="Nontraffic").length,mc=selected.filter(o=>o?.category==="Misconduct").length,mj=selected.filter(o=>o?.category==="Major misconduct").length,codes=new Set(selected.map(o=>o?.code));if(pending==="yes")return["PROCESSING HOLD","Obtain final disposition and complete court requirements before routing."];if(trafficOnly)return["TRAFFIC ONLY — NO WAIVER","Traffic offenses alone do not require a conduct waiver, commander memo, or police record checks. Verify final disposition and civil-restraint status."];if(codes.has("414"))return["WAIVER NOT AUTHORIZED","Offense 414 is identified as a qualifying Lautenberg conviction in the source table. Obtain the required legal determination."];if(mj||codes.has("308")||codes.has("301")||codes.has("408")||codes.has("433"))return["CG, USARD REVIEW","Higher-headquarters suitability review indicated. Major misconduct convictions or adverse dispositions also require a waiver."];if(mc>=2||nt+mc>=4)return["BATTALION REVIEW",mc>=2||nt>=5||mc===1&&nt>=4?"Suitability review and conduct waiver indicated.":"Suitability review indicated; selected charges do not independently meet the paragraph 4-6 waiver threshold."];if(codes.has("309")||codes.has("317")||nt>=5)return["BATTALION WAIVER","Conduct waiver indicated under AR 601-210, paragraph 4-6."];if(selected.length)return["SUITABILITY REVIEW","Any nontraffic criminal history, regardless of disposition, requires suitability review before testing or MEPS projection."];return["NO WAIVER INDICATED","No completed charge entered. Continue normal screening."]},[selected,pending,trafficOnly]);
 const commanderMemoNeeded=selected.length>0&&!trafficOnly&&(route[0]==="BATTALION WAIVER"||route[0]==="CG, USARD REVIEW"||route[1].includes("conduct waiver indicated"));
 const selectedAgencies=Array.from(new Set(completedCharges.map(charge=>charge.agencyId).filter(id=>id!=="none"))).map(id=>lawEnforcementAgencies.find(item=>item.id===id)).filter((agency):agency is NonNullable<typeof agency>=>Boolean(agency));
 const moralPrintReady=completedCharges.length>0||selectedAgencies.length>0||Boolean(moralStatement.circumstances||moralStatement.learned||moralStatement.prevention);
 const sortedMed=useMemo(()=>med.map((item,index)=>({item,index,pulhes:pulhesFor(item[0])})).sort((a,b)=>pulhesOrder.indexOf(a.pulhes)-pulhesOrder.indexOf(b.pulhes)||a.item[0].localeCompare(b.item[0])),[]);
 const sortedDodi=useMemo(()=>dodiConditionGroups.map(item=>({item,pulhes:pulhesForDodi(item.system)})).sort((a,b)=>pulhesOrder.indexOf(a.pulhes)-pulhesOrder.indexOf(b.pulhes)||a.item.system.localeCompare(b.item.system)||a.item.title.localeCompare(b.item.title)),[]);
 const combinedMedicalRows=useMemo(()=>[...sortedMed.map(row=>({kind:"guide" as const,pulhes:row.pulhes,name:row.item[0],search:`${row.item[0]} ${row.item[1]} ${codesFor(row.item[0]).join(" ")}`,row})),...sortedDodi.map(row=>({kind:"dodi" as const,pulhes:row.pulhes,name:row.item.title,search:`${row.item.searchText} ${getDodiIcdCodes(row.item.system,row.item.searchText).join(" ")}`,row}))].sort((a,b)=>pulhesOrder.indexOf(a.pulhes)-pulhesOrder.indexOf(b.pulhes)||a.name.localeCompare(b.name)),[sortedMed,sortedDodi]);
 const visibleMedicalRows=combinedMedicalRows.filter(row=>(pulhesFilter==="ALL"||row.pulhes===pulhesFilter)&&row.search.toLowerCase().includes(historySearch.toLowerCase()));
 const historyGroups=dd2807History.map(group=>({...group,items:group.items.filter(item=>(`${item.number} ${item.label} ${group.category}`).toLowerCase().includes(historySearch.toLowerCase()))})).filter(group=>group.items.length);
 const historyMatch=dd2807History.flatMap(group=>group.items.map(item=>({group:group.category,item}))).find(x=>x.item.number===historySelected)||{group:dd2807History[0].category,item:dd2807History[0].items[0]};
 const historyGuidance=getDd2807Guidance(historyMatch.group,historyMatch.item);
 const dodiMatch=dodiConditionGroups.find(item=>item.id===dodiSelected)||dodiConditionGroups[0];
 const packetConditions=medicalPacket.map(key=>{if(key>=0){const item=med[key];return{key,title:item[0],subtitle:`PULHES ${pulhesFor(item[0])} · WAIVER LIKELIHOOD: ${item[2]}`,codes:codesFor(item[0]),documents:item[4],source:item[3]}}if(key<=-1000){const item=dodiConditionGroups.find(group=>group.id===-key-1000)!;return{key,title:item.title,subtitle:`DODI 6130.03-V1 · ${item.section} ${item.system} · ${item.clauses.length} COMBINED CLAUSE${item.clauses.length===1?"":"S"}`,codes:getDodiIcdCodes(item.system,item.searchText),documents:dodiDocuments(item.system),source:`DoDI 6130.03-V1, paragraph ${item.section} (Change 5, 28 May 2024)`}}const match=dd2807History.flatMap(group=>group.items.map(item=>({group:group.category,item}))).find(x=>x.item.number===-key)!;const guidance=getDd2807Guidance(match.group,match.item);return{key,title:`${match.item.number}. ${match.item.label}`,subtitle:`DD FORM 2807-2 · ${match.group} · WAIVER LIKELIHOOD: REQUIRES MEDICAL REVIEW`,codes:["Use treating provider diagnosis"],documents:guidance.documents,source:"DD Form 2807-2, Section III; compare with DoDI 6130.03"}});
 const medicalPacketText=`APPLICANT MEDICAL DOCUMENT CHECKLIST\nAPPLICANT: ${applicantName||"[applicant name]"}\n\n${packetConditions.map((condition,conditionIndex)=>`${conditionIndex+1}. ${condition.title}\n${condition.subtitle}\nCOMMON ICD-10-CM: ${condition.codes.join(", ")}\nDOCUMENTS:\n${condition.documents.map(document=>`- ${document}`).join("\n")}\nSOURCE: ${condition.source}`).join("\n\n")}`;
 const filteredIcd=icdCodes.filter(x=>(x.code+" "+x.diagnosis).toLowerCase().includes(icdSearch.toLowerCase()));
 const icdCurrent=icdCodes.find(x=>x.code===icdSelected)||{code:icdSelected,diagnosis:"Confirm the exact diagnosis and code in the treating provider's record"};
 const icdGuide=getIcdGuidance(icdCurrent.code,icdCurrent.diagnosis);
 const dbmScores=useMemo(()=>{const scores:Record<DbmKey,number>={professional:0,financial:0,travel:0,education:0};Object.values(dbmAnswers).forEach(answer=>{if(answer)scores[answer]+=1});return scores},[dbmAnswers]);
 const dbmRanking=(Object.keys(dbmProfiles) as DbmKey[]).sort((a,b)=>dbmScores[b]-dbmScores[a]);
 const dbmTop=dbmRanking[0],dbmAnswered=Object.keys(dbmAnswers).length,dbmMargin=dbmScores[dbmTop]-dbmScores[dbmRanking[1]],dbmLeaders=dbmRanking.filter(key=>dbmScores[key]===dbmScores[dbmTop]);
 const dbmConfidence=dbmAnswered<4?"MORE RESPONSES NEEDED":dbmMargin>=3?"STRONG":dbmMargin>=1?"MODERATE":"BLENDED";
 const dbmSummaryText=`DOMINANT BUYING MOTIVE ANALYSIS\nAPPLICANT: ${applicantName||"[applicant name]"}\nQUESTIONS ANSWERED: ${dbmAnswered}/${dbmQuestions.length}\nRESULT: ${dbmLeaders.map(key=>dbmProfiles[key].name).join(" + ")}\nCONFIDENCE: ${dbmConfidence}\n\nSCORES\n${dbmRanking.map(key=>`${dbmProfiles[key].name}: ${dbmScores[key]}`).join("\n")}\n\nINTERPRETATION\n${dbmProfiles[dbmTop].description}\n\nFOLLOW-UP QUESTIONS\n${dbmProfiles[dbmTop].conversation.map(item=>`- ${item}`).join("\n")}\n\nRecruiter note: Confirm the motive through conversation. Do not promise benefits, assignments, incentives, or outcomes.`;
 const memoText=`MEMORANDUM FOR Commander, [UNIT]\n\nSUBJECT: ${memo.subject}${applicantName?` — ${applicantName}`:""}\n\n1. PURPOSE. Request consideration of a waiver for ${applicantName||"an otherwise qualified applicant"}.\n\n2. CIRCUMSTANCES. ${memo.circumstances||"[Summarize the incident, disposition, and accountability.]"}\n\n3. REHABILITATION. ${memo.rehabilitation||"[Describe time elapsed, employment, education, references, and absence of further misconduct.]"}\n\n4. COMMAND ASSESSMENT. ${memo.recommendation}\n\n5. POINT OF CONTACT. [Rank, name, phone, email.]\n\n[COMMANDER NAME]\n[Rank], [Branch]\nCommanding`;
 const tattooTableText=tattoos.map((tattoo,i)=>`${i+1}. LOCATION: ${tattoo.location||"[location]"}\n   TATTOO: ${tattoo.description||"[describe image, words, symbols, and colors]"}\n   MEANING: ${tattoo.meaning||"[explain personal meaning and symbolism]"}`).join("\n\n");
 const tattooNarrative=tattooPolished||`I want to enlist in the Army because ${tattooStatement.service||"[explain your motivation to serve]"}. I believe my request merits consideration because ${tattooStatement.merit||"[describe your character, achievements, rehabilitation, or other merit]"}.`;
 const tattooStatementText=`APPLICANT STATEMENT — TATTOO EXCEPTION TO POLICY\nAPPLICANT: ${applicantName||"[applicant name]"}\n\nTATTOO TABLE\n${tattooTableText}\n\n${tattooNarrative}\n\nI understand Army standards and accept responsibility for complying with all future tattoo policies.\n\n[${applicantName||"Applicant"} signature and date — complete in an approved system]`;
 const moralChargeSummary=completedCharges.map(charge=>{const offense=offenses.find(item=>item.code===charge.code),agency=lawEnforcementAgencies.find(item=>item.id===charge.agencyId);return`${offense?.title||"the disclosed offense"}, committed on ${displayDate(charge.offenseDate)}, with a final court disposition of ${charge.disposition||"[disposition not entered]"} on ${displayDate(charge.dispositionDate)}${agency&&agency.id!=="none"?`, involving ${agency.name}`:""}`}).join("; ");
 const originalMoralNarrative=`I am providing this statement regarding ${moralChargeSummary||"[the listed charge or charges, offense dates, and court dispositions]"}. ${moralStatement.circumstances||"[Explain what happened, your actions, your role, and accept responsibility without minimizing the conduct.]"} Through this experience, ${moralStatement.learned||"[explain what you learned about judgment, accountability, and the effect of your actions on others]"}. I understand the seriousness of my conduct, and it will not happen again because ${moralStatement.prevention||"[describe the specific choices, habits, support, goals, or changes that will prevent the conduct from happening again]"}. I certify that this statement is complete and accurate to the best of my knowledge.`;
 const moralStatementText=`APPLICANT STATEMENT — CONDUCT REVIEW\nAPPLICANT: ${applicantName||"[applicant name]"}\n\n${moralPolished||originalMoralNarrative}\n\n[${applicantName||"Applicant"} signature and date — complete in an approved system]`;
 const formatMoralStatement=()=>{const clean=(value:string)=>value.trim().replace(/\s+/g," ");setMoralPolished(`I am providing this statement regarding ${moralChargeSummary||"the disclosed charge or charges"}. I take full responsibility for my actions and sincerely regret the judgment that led to this situation. ${clean(moralStatement.circumstances)||"[The applicant must describe the circumstances and accept responsibility.]"} I understand that my conduct did not reflect the standards I expect of myself or the standards required for Army service. Through this experience, I learned the importance of accountability, sound judgment, and considering how my decisions affect others. ${clean(moralStatement.learned)||"[The applicant must explain what was learned.]"} I have worked to grow from this experience and make better decisions. ${clean(moralStatement.prevention)||"[The applicant must describe the specific changes that will prevent this from happening again.]"} I am committed to maintaining these changes, earning trust through my actions, and ensuring this conduct is never repeated. I certify that this statement is complete and accurate to the best of my knowledge.`)};
 const formatTattooStatement=()=>{const clean=(value:string)=>value.trim().replace(/\s+/g," ");setTattooPolished(`I want to enlist in the United States Army because ${clean(tattooStatement.service)||"[the applicant must explain their motivation to serve]"}. This opportunity would allow me to serve my country, develop as a Soldier, and contribute to a team built on discipline, integrity, and commitment. I respectfully request consideration of my tattoo exception because ${clean(tattooStatement.merit)||"[the applicant must describe the merit supporting this request]"}. I understand that an exception is not guaranteed, and I am prepared to uphold Army standards and demonstrate through my conduct that I am ready for the responsibilities of military service.`)};
 const improveMemoWording=()=>{const clean=(value:string)=>value.trim().replace(/\s+/g," "),applicant=applicantName||"The applicant";setMemo(current=>({...current,circumstances:`${applicant} fully disclosed the circumstances surrounding the conduct and accepted responsibility for the decisions involved. ${clean(current.circumstances)||"[The commander must summarize the incident, disposition, and accountability.]"}`,rehabilitation:`Since the incident, ${applicantName||"the applicant"} has demonstrated growth and taken steps to prevent similar conduct in the future. ${clean(current.rehabilitation)||"[The commander must describe rehabilitation, time elapsed, education, employment, references, and the prevention plan.]"}`,recommendation:`After reviewing the available information, the applicant's accountability, and the evidence of rehabilitation, ${clean(current.recommendation)||"[The commander must provide an independent recommendation.]"}`}));setMemoImproved(true)};
 const buildMemoFromApplicant=()=>{const applicant=applicantName||"The applicant";setMemo(current=>({...current,circumstances:`${applicant} disclosed the following circumstances and accepted responsibility: ${moralStatement.circumstances||"[Complete the applicant statement before building this section.]"}`,rehabilitation:`${applicant} stated the following lesson learned: ${moralStatement.learned||"[Not yet provided.]"} ${applicantName||"The applicant"}'s prevention plan is: ${moralStatement.prevention||"[Not yet provided.]"}`}));setMemoImproved(false);setV("memo")};
 const nav=(label:string,to:View,icon:string)=>
<button className={v===to?"nav active":"nav"} onClick={()=>setV(to)}>
<b>{icon}</b>{label}</button>;
 return <main className="shell">
<aside>
<div className="mark">★<i/>
</div>
<nav>{nav("Home","home","⌂")}{nav("APPLEMDT","applemdt","A")}{nav("Medical","medical","+")}{nav("Moral","moral","⚖")}{nav("Memo","memo","▤")}{nav("Tattoo","tattoo","◇")}{nav("DBM","dbm","◎")}{nav("ICD Codes","codes","#")}{nav("References","references","▣")}</nav>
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
<div className="hero">
<span>ARMY RECRUITING DECISION SUPPORT</span>
<h1>Find the right waiver path. <em>Fast.</em>
</h1>
<p>Identify likely records, routing, and memo requirements before processing begins.</p>
</div>
<aside className="mobile-app-banner"><b>DESKTOP RECRUITER WORKSPACE</b><span>Use the wider workspace to review applicant sections, compare guidance, and prepare printable packets with less scrolling.</span></aside>
<section className="applicant-bar">
<div>
<small>CURRENT APPLICANT</small>
<b>{applicantName||"No name entered"}</b>
</div>
<label>
<span>Applicant name</span>
<input value={applicantName} onChange={e=>setApplicantName(e.target.value)} placeholder="Enter name for drafts" autoComplete="off"/>
</label>{applicantName&&<button onClick={()=>setApplicantName("")}>CLEAR APPLICANT</button>}<p>Used only in this browser session. Not saved or uploaded.</p>
</section>
{applicantName.trim()&&<section className="applicant-workflow">
<header><div><small>APPLICANT WORKFLOW</small><h2>Sections needed for {applicantName.trim()}</h2><p>Screen each area, add applicable information, and return here to track progress.</p></div><b>3 SECTIONS</b></header>
<div>
<button onClick={()=>setV("medical")}><span>M</span><div><h3>Medical</h3><p>Conditions, DoDI standards, ICD codes, and document checklist</p><small>{medicalPacket.length?`${medicalPacket.length} condition${medicalPacket.length===1?"":"s"} added to checklist`:"Screening needed"}</small></div><strong>{medicalPacket.length?"CONTINUE":"START"} →</strong></button>
<button onClick={()=>setV("moral")}><span>J</span><div><h3>Moral</h3><p>Charges, dispositions, police records, applicant statement, and waiver path</p><small>{completedCharges.length?`${completedCharges.length} charge${completedCharges.length===1?"":"s"} entered`:"Screening needed"}</small></div><strong>{completedCharges.length?"CONTINUE":"START"} →</strong></button>
<button onClick={()=>setV("tattoo")}><span>T</span><div><h3>Tattoo</h3><p>Locations, descriptions, meanings, photos, and applicant statement</p><small>{tattoos.some(tattoo=>tattoo.location||tattoo.description||tattoo.meaning)?`${tattoos.filter(tattoo=>tattoo.location||tattoo.description||tattoo.meaning).length} tattoo${tattoos.filter(tattoo=>tattoo.location||tattoo.description||tattoo.meaning).length===1?"":"s"} entered`:"Screening needed"}</small></div><strong>{tattoos.some(tattoo=>tattoo.location||tattoo.description||tattoo.meaning)?"CONTINUE":"START"} →</strong></button>
</div>
</section>}
<div className="cards">
<Card t="APPLEMDT Prequalification" d="Screen applicant eligibility and print the completed review" i="A" go={()=>setV("applemdt")}/>
<Card t="Medical Documents" d="PULHES-sorted records and waiver likelihood" i="+" go={()=>setV("medical")}/>
<Card t="Moral Waiver Finder" d="List charges and estimate the review pathway" i="⚖" go={()=>setV("moral")}/>
<Card t="Commander Memo Builder" d="Draft a structured waiver memorandum" i="▤" go={()=>setV("memo")}/>
<Card t="Tattoo ETP Guide" d="Build photos and an applicant statement" i="◇" go={()=>setV("tattoo")}/>
<Card t="Dominant Buying Motive" d="Questionnaire and applicant motivation analysis" i="◎" go={()=>setV("dbm")}/>
<Card t="CONDEP ICD Codes" d="Search condition-dependent ICD-10 codes" i="#" go={()=>setV("codes")}/>
<Card t="Reference Library" d="Review AR, UR, DoDI, and supporting sources" i="▣" go={()=>setV("references")}/>
</div>
</>}
 {v==="applemdt"&&<Module workspace="applemdt" k="APPLICANT PREQUALIFICATION / 00" t="APPLEMDT applicant screening" d="Work through the Army interview qualification areas, identify items requiring recruiter review, and print a completed prequalification summary."><AppleMdt applicantName={applicantName}/></Module>}
 {v==="medical"&&<Module workspace="medical" k="PACKET BUILDER / 01" t="Medical condition finder" d="Search one combined library, review the guidance, and build the applicant's complete document checklist.">
<div className={`medical-mobile medical-tab-${medicalTab}`}>
<nav className="medical-mobile-tabs" aria-label="Medical workflow">
<button className={medicalTab==="search"?"active":""} onClick={()=>setMedicalTab("search")}><b>1</b><span>FIND</span></button>
<button className={medicalTab==="detail"?"active":""} onClick={()=>setMedicalTab("detail")}><b>2</b><span>DETAILS</span></button>
<button className={medicalTab==="checklist"?"active":""} onClick={()=>{setMedicalPacketOpen(true);setMedicalTab("checklist")}}><b>{packetConditions.length}</b><span>CHECKLIST & PRINT</span></button>
</nav>
<div className="desktop-print-bar">
<div><small>COMPREHENSIVE MEDICAL CHECKLIST</small><b>{packetConditions.length} {packetConditions.length===1?"condition":"conditions"} selected</b></div>
<button disabled={!packetConditions.length} onClick={()=>{setMedicalPacketOpen(true);window.setTimeout(()=>window.print(),150)}}>{packetConditions.length?"PRINT MEDICAL CHECKLIST":"ADD A CONDITION TO PRINT"}</button>
</div>
<section className="unified-medical-search">
<header>
<div>
<small>ONE MEDICAL LIBRARY</small>
<h2>Find a condition</h2>
<p>Search waiver guides, all {dd2807Count} DD Form 2807-2 history items, and {dodiConditionGroupCount} grouped DoDI conditions covering all {dodiDisqualificationCount} disqualification clauses.</p>
<p className="likelihood-note"><b>Likelihood labels:</b> “Likely,” “Dependent,” and “Unlikely” reproduce the uploaded USAREC Waiver Info briefing where that briefing assigns a rating. They are screening guidance—not a promise of approval. DoDI-only conditions remain marked for medical review.</p>
</div>
<label>
<span>SEARCH CONDITIONS</span>
<input value={historySearch} onChange={e=>setHistorySearch(e.target.value)} placeholder="Condition, diagnosis, body system, or form item…"/>
</label>
</header>
</section>
<div className="pulhes-filters">
<button className={pulhesFilter==="ALL"?"sel":""} onClick={()=>setPulhesFilter("ALL")}>ALL <small>{combinedMedicalRows.length}</small>
</button>{pulhesOrder.map(p=>
<button key={p} className={pulhesFilter===p?"sel":""} onClick={()=>setPulhesFilter(p)}>{p} <small>{combinedMedicalRows.filter(x=>x.pulhes===p).length}</small>
</button>)}</div>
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
<button className={medicalPacket.includes(mi)?"packet-add added":"packet-add"} onClick={()=>setMedicalPacket(current=>current.includes(mi)?current.filter(index=>index!==mi):[...current,mi])}>{medicalPacket.includes(mi)?"✓ ADDED TO APPLICANT CHECKLIST":"+ ADD CONDITION TO APPLICANT CHECKLIST"}</button>
<section className="medical-codes">
<small>COMMON ICD-10-CM CODES</small>
<div>{codesFor(m[0]).map(code=>
<button key={code} onClick={()=>{setIcdSelected(code);setV("codes")}}>{code}</button>)}</div>
<p>Use the diagnosis documented by the treating provider. Codes are examples for record matching, not recruiter coding or diagnosis.</p>
</section>
<p>Recommended starting records</p>{m[4].map((x,i)=>
<label className={done.includes(i)?"checked":""} key={x}>
<input type="checkbox" checked={done.includes(i)} onChange={()=>setDone(d=>d.includes(i)?d.filter(a=>a!==i):[...d,i])}/>
<span>{done.includes(i)?"✓":""}</span>{x}</label>)}<Source>{m[3]}; AR 601-210 para 4-5</Source>
<Notice/>
</div>:medicalSource==="form"?<div className="detail dd-detail-unified">
<div className="dhead"><div><small>DD FORM 2807-2 · ITEM {historyMatch.item.number}</small><h2>{historyMatch.item.label}</h2><strong>MEDICAL REVIEW REQUIRED</strong></div><i>D</i></div>
<button className={medicalPacket.includes(-historySelected)?"packet-add added":"packet-add"} onClick={()=>setMedicalPacket(current=>current.includes(-historySelected)?current.filter(key=>key!==-historySelected):[...current,-historySelected])}>{medicalPacket.includes(-historySelected)?"✓ ADDED TO APPLICANT CHECKLIST":"+ ADD CONDITION TO APPLICANT CHECKLIST"}</button>
<section className="condition-description"><small>WHAT THIS QUESTION COVERS</small><p>{historyGuidance.description}</p></section>
<p>Recommended starting records</p>{historyGuidance.documents.map((document,i)=><label key={document}><input type="checkbox"/><span>{String(i+1).padStart(2,"0")}</span>{document}</label>)}
<Source>DD Form 2807-2, Section III; compare with DoDI 6130.03 and current MEPS guidance</Source><Notice/>
</div>:<div className="detail dd-detail-unified dodi-detail">
<div className="dhead"><div><small>DODI 6130.03-V1 · {dodiMatch.section} {dodiMatch.system}</small><h2>{dodiMatch.title}</h2><strong>{dodiMatch.clauses.length} COMBINED CLAUSE{dodiMatch.clauses.length===1?"":"S"} · MEDICAL REVIEW REQUIRED</strong></div><i>§</i></div>
<button className={medicalPacket.includes(-1000-dodiMatch.id)?"packet-add added":"packet-add"} onClick={()=>{const key=-1000-dodiMatch.id;setMedicalPacket(current=>current.includes(key)?current.filter(item=>item!==key):[...current,key])}}>{medicalPacket.includes(-1000-dodiMatch.id)?"✓ ADDED TO APPLICANT CHECKLIST":"+ ADD CONDITION TO APPLICANT CHECKLIST"}</button>
<section className="condition-description grouped-standards"><small>ALL DISQUALIFYING SUBPARAGRAPHS</small><ol>{dodiMatch.clauses.map((clause,index)=><li key={`${dodiMatch.id}-${index}`}>{clause}</li>)}</ol></section>
<section className="medical-codes"><small>ICD-10-CM CODE OR CODE FAMILY</small><div>{getDodiIcdCodes(dodiMatch.system,dodiMatch.searchText).map(code=><button key={code} onClick={()=>{if(!code.includes("–")){setIcdSelected(code);setV("codes")}}}>{code}</button>)}</div><p>Use the exact diagnosis and code documented by the treating provider. A range identifies the relevant ICD-10-CM family when the DoDI condition covers multiple diagnoses.</p></section>
<p>Recommended starting records</p>{dodiDocuments(dodiMatch.system).map((document,i)=><label key={document}><input type="checkbox"/><span>{String(i+1).padStart(2,"0")}</span>{document}</label>)}
<Source>DoDI 6130.03-V1, paragraph {dodiMatch.section}, Change 5 effective 28 May 2024</Source><Notice/>
</div>}
</div>
<section className="medical-packet-builder">
<button type="button" className="section-toggle" onClick={()=>setMedicalPacketOpen(open=>!open)}><span><small>APPLICANT MEDICAL WORKSHEET</small><b>Comprehensive document checklist</b></span><strong>{packetConditions.length} {packetConditions.length===1?"CONDITION":"CONDITIONS"} · {medicalPacketOpen?"COLLAPSE":"EXPAND"} {medicalPacketOpen?"↑":"↓"}</strong></button>
{medicalPacketOpen&&<>
<header>
<div>
<small>APPLICANT MEDICAL WORKSHEET</small>
<h2>Comprehensive document checklist</h2>
<p>Add every applicant condition from the single finder above, then copy or print the combined packet.</p>
</div>
<div>
<b>{packetConditions.length} {packetConditions.length===1?"CONDITION":"CONDITIONS"}</b>
<button disabled={!packetConditions.length} onClick={()=>navigator.clipboard.writeText(medicalPacketText)}>COPY LIST</button>
<button disabled={!packetConditions.length} onClick={()=>exportSheetAsPicture("medical-export-sheet","medical-checklist",applicantName).catch(error=>window.alert(error instanceof Error?error.message:"Unable to create picture."))}>SAVE PICTURE</button>
<button disabled={!packetConditions.length} onClick={()=>window.print()}>PRINT LIST</button>{packetConditions.length>0&&<button onClick={()=>setMedicalPacket([])}>CLEAR</button>}</div>
</header>
<article className="medical-packet" id="medical-export-sheet">
<h2>APPLICANT MEDICAL DOCUMENT CHECKLIST</h2>
<p>
<b>APPLICANT:</b> {applicantName||"[applicant name]"}</p>{packetConditions.length?packetConditions.map((condition,conditionIndex)=>
<section key={condition.key}>
<header>
<span>{conditionIndex+1}</span>
<div>
<h3>{condition.title}</h3>
<p>{condition.subtitle}</p>
</div>
<button className="packet-remove" onClick={()=>setMedicalPacket(current=>current.filter(key=>key!==condition.key))}>REMOVE</button>
</header>
<div className="packet-codes">
<b>COMMON ICD-10-CM</b>
<p>{condition.codes.join(", ")}</p>
</div>
<h4>Documents needed</h4>
<ul>{condition.documents.map(document=>
<li key={document}>{document}</li>)}</ul>
<small>SOURCE: {condition.source}; verify current policy and waiver-authority guidance.</small>
</section>):<div className="packet-empty">
<b>No medical conditions added</b>
<p>Select a condition above, review it, and choose “Add condition to applicant checklist.”</p>
</div>}<footer>
<b>!</b>
<p>This is a recruiter starting checklist, not a qualification or waiver decision. MEPS or the waiver authority may request additional records, testing, or consultations.</p>
</footer>
</article>
</>}
</section>
</div>
</Module>}
 {v==="moral"&&<Module workspace="moral" k="ROUTING TOOL / 02" t="Moral waiver finder" d="List every charge, estimate the pathway, and build a paragraph-format applicant statement.">
<div className={`moral-mobile moral-tab-${moralTab}`}>
<nav className="moral-mobile-tabs" aria-label="Moral workflow">
<button className={moralTab==="charges"?"active":""} onClick={()=>setMoralTab("charges")}><b>{completedCharges.length}</b><span>CHARGES</span></button>
<button className={moralTab==="result"?"active":""} onClick={()=>setMoralTab("result")}><b>2</b><span>WAIVER RESULT</span></button>
<button className={moralTab==="statement"?"active":""} onClick={()=>{setMoralStatementOpen(true);setMoralTab("statement")}}><b>3</b><span>STATEMENT & PRINT</span></button>
</nav>
<div className="desktop-print-bar">
<div><small>MORAL APPLICANT PACKET</small><b>Statement and selected agency contact information</b></div>
<button disabled={!moralPrintReady} onClick={()=>{setMoralStatementOpen(true);setMoralStatementView("preview");window.setTimeout(()=>window.print(),150)}}>{moralPrintReady?"PRINT MORAL STATEMENT":"ADD A CHARGE OR STATEMENT TO PRINT"}</button>
</div>
<div className="twocol">
<div className="form charge-builder">
<div className="charge-header">
<div>
<small>CHARGE WORKSHEET</small>
<h2>{completedCharges.length} {completedCharges.length===1?"charge":"charges"} listed</h2>
</div>
<button onClick={()=>setCharges(c=>[...c,{id:Math.max(...c.map(x=>x.id))+1,category:"None",code:"",offenseDate:"",disposition:"",dispositionDate:"",agencyId:"none"}])}>+ ADD CHARGE</button>
</div>{charges.map((charge,index)=>
<div className="charge-row" key={charge.id}>
<div className="charge-title">
<b>CHARGE {index+1}</b>{charges.length>1&&<button aria-label={`Remove charge ${index+1}`} onClick={()=>setCharges(c=>c.filter(x=>x.id!==charge.id))}>REMOVE</button>}</div>
<div className="charge-fields">
<Field l="Offense category">
<select value={charge.category} onChange={e=>setCharges(c=>c.map(x=>x.id===charge.id?{...x,category:e.target.value as OffenseCategory|"None",code:""}:x))}>
<option>None</option>
<option>Traffic</option>
<option>Nontraffic</option>
<option>Misconduct</option>
<option>Major misconduct</option>
</select>
</Field>
<Field l="Actual charge">
<select value={charge.code} onChange={e=>setCharges(c=>c.map(x=>x.id===charge.id?{...x,code:e.target.value}:x))}>
<option value="">Select an offense…</option>{offenses.filter(o=>o.category===charge.category&&!o.title.startsWith("Reserved")).map(o=>
<option key={o.code} value={o.code}>{o.code} - {o.title}</option>)}</select>
</Field>
</div>
<div className="charge-court-fields">
<Field l="Date crime committed"><input type="date" value={charge.offenseDate} onChange={e=>setCharges(c=>c.map(x=>x.id===charge.id?{...x,offenseDate:e.target.value}:x))}/></Field>
<Field l="Court disposition"><select value={charge.disposition} onChange={e=>setCharges(c=>c.map(x=>x.id===charge.id?{...x,disposition:e.target.value}:x))}><option value="">Select disposition…</option>{courtDispositions.map(disposition=><option key={disposition}>{disposition}</option>)}</select></Field>
<Field l="Date of court disposition"><input type="date" value={charge.dispositionDate} onChange={e=>setCharges(c=>c.map(x=>x.id===charge.id?{...x,dispositionDate:e.target.value}:x))}/></Field>
</div>
<Field l="Arresting agency"><select value={charge.agencyId} onChange={e=>setCharges(c=>c.map(x=>x.id===charge.id?{...x,agencyId:e.target.value}:x))}>{lawEnforcementAgencies.map(agency=><option key={agency.id} value={agency.id}>{agency.name}</option>)}</select></Field>
{charge.code&&<div className="charge-confirm">CODE {charge.code} · {offenses.find(o=>o.code===charge.code)?.category}</div>}</div>)}<Field l="Any open charge or incomplete court requirement?">
<select value={pending} onChange={e=>setPending(e.target.value)}>
<option value="no">No</option>
<option value="yes">Yes or unsure</option>
</select>
</Field>
<Source>Moral Offenses document; AR 601-210 tables 4-1 through 4-4</Source>
<button type="button" className="mobile-next" onClick={()=>setMoralTab("result")}>VIEW WAIVER RESULT →</button>
</div>
<div className="route">
<small>PRELIMINARY RESULT</small>
<h2>{route[0]}</h2>
<p>{route[1]}</p>
<div className="charge-summary">
<b>SELECTED CHARGES</b>{selected.length?selected.map((o,i)=>
<div key={`${o?.code}-${i}`}>
<span>{o?.code}</span>
<p>{o?.title}</p>
<small>{o?.category} · OFFENSE: {displayDate(charges.filter(charge=>charge.code)[i]?.offenseDate||"")} · DISPOSITION: {charges.filter(charge=>charge.code)[i]?.disposition||"Not entered"} · {displayDate(charges.filter(charge=>charge.code)[i]?.dispositionDate||"")}</small>
</div>):<p>No completed charges.</p>}</div>
<Source>AR 601-210, 20 Mar 2026, table 4-1 and para 4-28e(1)</Source>
{selectedAgencies.length>0&&<section className="agency-screen"><small>ARRESTING-AGENCY RECORDS CONTACT</small>{selectedAgencies.map(agency=><article key={agency.id}><h3>{agency.name}</h3><p><b>Phone:</b> {agency.phone}</p><p><b>Records POC:</b> {agency.poc}</p><p><b>Address:</b> {agency.address}</p><p><b>Email:</b> {agency.email}</p><p><b>Fax:</b> {agency.fax}</p></article>)}</section>}
<hr/>{trafficOnly?<div className="traffic-guidance">
<h3>Traffic-offense handling</h3>
<ul>
<li>List the offense on required processing forms.</li>
<li>Verify final disposition and that no civil restraint remains.</li>
<li>
<b>No police record check is required for traffic offenses.</b>
</li>
<li>
<b>No commander memo is required for traffic offenses alone.</b>
</li>
</ul>
</div>:<>
<h3>Start collecting</h3>
<ul>
<li>Certified charging document</li>
<li>Certified final disposition for every charge</li>
<li>Police report when required for nontraffic offenses</li>
<li>Applicant statement and rehabilitation evidence</li>{commanderMemoNeeded&&<li>
<b>Commander recommendation memorandum</b>
</li>}</ul>{selected.length>0&&!commanderMemoNeeded&&<p className="memo-not-needed">Commander memo is not displayed because the selected history does not currently route to a commander-memo waiver packet.</p>}</>}</div>
<button type="button" className="mobile-next" onClick={()=>{setMoralStatementOpen(true);setMoralTab("statement")}}>BUILD APPLICANT STATEMENT →</button>
</div>
<section className="statement-builder moral-statement">
<button type="button" className="section-toggle" onClick={()=>setMoralStatementOpen(open=>!open)}><span><small>APPLICANT STATEMENT</small><b>Natural paragraph statement builder</b></span><strong>{moralStatementOpen?"COLLAPSE ↑":"EXPAND ↓"}</strong></button>
{moralStatementOpen&&<>
<header>
<small>APPLICANT STATEMENT</small>
<h2>Build a natural paragraph statement</h2>
<p>Enter the facts in the applicant's own words. The live draft joins the circumstances, lesson learned, and prevention plan into one continuous paragraph.</p>
</header>
<nav className="statement-view-tabs" aria-label="Applicant statement view">
<button className={moralStatementView==="write"?"active":""} onClick={()=>setMoralStatementView("write")}><b>1</b><span>WRITE STATEMENT</span></button>
<button className={moralStatementView==="preview"?"active":""} onClick={()=>setMoralStatementView("preview")}><b>2</b><span>PREVIEW, PRINT & SAVE</span></button>
</nav>
<div className={`statement-grid statement-view-${moralStatementView}`}>
<div className="form">
<Field l="Circumstances surrounding the charge">
<textarea rows={6} value={moralStatement.circumstances} onChange={e=>{setMoralStatement({...moralStatement,circumstances:e.target.value});setMoralPolished("")}} placeholder="What happened? Describe your actions, role, disposition, and acceptance of responsibility."/>
</Field>
<Field l="What the applicant learned">
<textarea rows={5} value={moralStatement.learned} onChange={e=>{setMoralStatement({...moralStatement,learned:e.target.value});setMoralPolished("")}} placeholder="Explain lessons about judgment, accountability, and impact on others."/>
</Field>
<Field l="Why it will never happen again">
<textarea rows={5} value={moralStatement.prevention} onChange={e=>{setMoralStatement({...moralStatement,prevention:e.target.value});setMoralPolished("")}} placeholder="Describe specific changes, decisions, habits, support, and goals."/>
</Field>
<button type="button" className="statement-formatter" onClick={formatMoralStatement} disabled={!moralStatement.circumstances&&!moralStatement.learned&&!moralStatement.prevention}>IMPROVE WORDING</button>
<p className="formatter-note">Uses a built-in formatter. No applicant information is uploaded. Review the result and confirm it accurately reflects the applicant's own words.</p>
<button type="button" className="mobile-next" onClick={()=>setMoralStatementView("preview")}>VIEW STATEMENT TO PRINT OR SAVE →</button>
</div>
<div className="paper statement-paper">
<div>
<b>PARAGRAPH PREVIEW</b>
<button onClick={()=>navigator.clipboard.writeText(moralStatementText)}>COPY</button>
<button className="export-exclude" onClick={()=>exportSheetAsPicture("moral-export-sheet","moral-statement",applicantName).catch(error=>window.alert(error instanceof Error?error.message:"Unable to create picture."))}>SAVE PICTURE</button>
<button onClick={()=>window.print()}>PRINT</button>
</div>
<div id="moral-export-sheet" className="moral-export-content">
<pre>{moralStatementText}</pre>
<section className="agency-printout"><h3>ARRESTING-AGENCY RECORDS CONTACTS</h3>{selectedAgencies.map(agency=><article key={agency.id}><h4>{agency.name}</h4><dl><div><dt>Records POC</dt><dd>{agency.poc}</dd></div><div><dt>Address</dt><dd>{agency.address}</dd></div><div><dt>Email</dt><dd>{agency.email}</dd></div><div><dt>Fax</dt><dd>{agency.fax}</dd></div><div><dt>Phone</dt><dd>{agency.phone}</dd></div><div><dt>Source / verification</dt><dd>{agency.source}</dd></div></dl></article>)}{selectedAgencies.length===0&&<p>No arresting agency selected.</p>}<small>Records contacts can change. Verify details on the agency's official website before transmitting personal information or records requests.</small></section>
</div>
{commanderMemoNeeded&&<button className="primary memo-transfer" onClick={buildMemoFromApplicant}>USE STATEMENT TO BUILD COMMANDER MEMO →</button>}</div>
</div>
</>}
</section>
</div>
</Module>}
 {v==="memo"&&<Module k="DOCUMENT BUILDER / 03" t="Commander memo builder" d="Applicant-statement details can prefill the narrative. The commander must independently review, edit, and make the recommendation.">
<div className="memo-source">
<b>APPLICANT STATEMENT LINK</b>
<span>{moralStatement.circumstances||moralStatement.learned||moralStatement.prevention?"Applicant details are available to support this draft.":"Complete the Moral applicant statement to prefill circumstances and rehabilitation."}</span>
<button onClick={buildMemoFromApplicant}>REFRESH FROM APPLICANT STATEMENT</button>
</div>
<div className="memo">
<div className="form">
<Field l="Subject">
<input value={memo.subject} onChange={e=>{setMemo({...memo,subject:e.target.value});setMemoImproved(false)}}/>
</Field>
<Field l="Circumstances and accountability">
<textarea rows={5} value={memo.circumstances} onChange={e=>{setMemo({...memo,circumstances:e.target.value});setMemoImproved(false)}}/>
</Field>
<Field l="Rehabilitation and prevention plan">
<textarea rows={5} value={memo.rehabilitation} onChange={e=>{setMemo({...memo,rehabilitation:e.target.value});setMemoImproved(false)}}/>
</Field>
<Field l="Commander's independent recommendation">
<textarea rows={4} value={memo.recommendation} onChange={e=>{setMemo({...memo,recommendation:e.target.value});setMemoImproved(false)}}/>
</Field>
<button type="button" className="statement-formatter" onClick={improveMemoWording} disabled={memoImproved||(!memo.circumstances&&!memo.rehabilitation&&!memo.recommendation)}>{memoImproved?"✓ WORDING IMPROVED":"IMPROVE WORDING"}</button>
<p className="formatter-note">Uses the same built-in formatter as the applicant statements. No applicant information is uploaded. The commander must review the result, verify every fact, and make the recommendation independently.</p>
</div>
<div className="paper">
<div>
<b>LIVE DRAFT</b>
<button onClick={()=>navigator.clipboard.writeText(memoText)}>COPY</button>
<button onClick={()=>window.print()}>PRINT</button>
</div>
<pre>{memoText}</pre>
</div>
</div>
</Module>}
 {v==="references"&&<Module k="SOURCE DESK / 04" t="Reference library" d="Confirm current publications, changes, command messages, and local guidance.">
<div className="refs">{refs.map((x,i)=>
<article key={x[0]}>
<span>{String(i+1).padStart(2,"0")}</span>
<div>
<h2>{x[0]}</h2>
<p>{x[1]}</p>
<small>{x[2]}</small>
</div>
<b>VERIFY</b>
</article>)}</div>
<div className="notice">
<b>CONTENT GOVERNANCE</b>
<br/>Designate a policy owner to validate every path and review the toolkit whenever accession policy changes.</div>
</Module>}
 {v==="tattoo"&&<Module k="ETP PACKET / 05" t="Tattoo ETP guide" d="Choose the tattoo location, build the photo packet, and draft the applicant statement.">
<div className="tattoo-layout">
<div className="tattoo-tabs">{tattooGuidance.map((x,i)=>
<button key={x.name} className={tattooIndex===i?"sel":""} onClick={()=>setTattooIndex(i)}>
<span>{String(i+1).padStart(2,"0")}</span>
<b>{x.name}</b>→</button>)}</div>
<div className="tattoo-detail">
<small>SELECTED PACKET</small>
<h2>{tattooGuidance[tattooIndex].name}</h2>
<div className="tattoo-checks">{tattooGuidance[tattooIndex].items.map((item,i)=>
<label key={item}>
<input type="checkbox"/>
<span>{String(i+1).padStart(2,"0")}</span>{item}</label>)}</div>
<Source>Tattoo TTP Do's; verify current AR 670-1 and command ETP guidance</Source>
<div className="notice">
<b>Photo-quality check</b>
<br/>Use plain backgrounds, full-page images, correct distance and angle, visible measurements, and a properly fitted OCP top when required.</div>
</div>
</div>
<section className="statement-builder">
<header>
<small>APPLICANT STATEMENT</small>
<h2>List every tattoo in table format</h2>
<p>Add one row per tattoo. Describe the location, what the tattoo depicts or says, and its meaning. Do not enter dates of birth, contact details, or other PII.</p>
</header>
<div className="tattoo-row-builder">
<div className="tattoo-row-head">
<b>TATTOO WORKSHEET</b>
<button onClick={()=>setTattoos(rows=>[...rows,{id:Math.max(...rows.map(x=>x.id))+1,location:"",description:"",meaning:""}])}>+ ADD TATTOO</button>
</div>{tattoos.map((tattoo,index)=>
<section className="tattoo-row-card" key={tattoo.id}>
<header>
<b>TATTOO {index+1}</b>{tattoos.length>1&&<button onClick={()=>setTattoos(rows=>rows.filter(x=>x.id!==tattoo.id))}>REMOVE</button>}</header>
<div>
<Field l="Location">
<input value={tattoo.location} onChange={e=>setTattoos(rows=>rows.map(x=>x.id===tattoo.id?{...x,location:e.target.value}:x))} placeholder="Example: behind right ear"/>
</Field>
<Field l="What the tattoo is">
<textarea rows={3} value={tattoo.description} onChange={e=>setTattoos(rows=>rows.map(x=>x.id===tattoo.id?{...x,description:e.target.value}:x))} placeholder="Describe the image, wording, symbols, and colors"/>
</Field>
<Field l="Meaning behind it">
<textarea rows={3} value={tattoo.meaning} onChange={e=>setTattoos(rows=>rows.map(x=>x.id===tattoo.id?{...x,meaning:e.target.value}:x))} placeholder="Explain its personal meaning and symbolism"/>
</Field>
</div>
</section>)}</div>
<div className="statement-grid tattoo-narrative">
<div className="form">
<Field l="Why the applicant wants to enlist">
<textarea rows={4} value={tattooStatement.service} onChange={e=>{setTattooStatement({...tattooStatement,service:e.target.value});setTattooPolished("")}}/>
</Field>
<Field l="Merit supporting the request">
<textarea rows={4} value={tattooStatement.merit} onChange={e=>{setTattooStatement({...tattooStatement,merit:e.target.value});setTattooPolished("")}} placeholder="Character, achievements, rehabilitation, or service potential"/>
</Field>
<button type="button" className="statement-formatter" onClick={formatTattooStatement} disabled={!tattooStatement.service&&!tattooStatement.merit}>IMPROVE WORDING</button>
<p className="formatter-note">Uses the same built-in formatter as the Moral statement. No applicant information is uploaded. Review the result and confirm it accurately reflects the applicant's own words.</p>
</div>
<div className="paper statement-paper tattoo-paper">
<div>
<b>LIVE TABLE DRAFT</b>
<button onClick={()=>navigator.clipboard.writeText(tattooStatementText)}>COPY</button>
<button onClick={()=>window.print()}>PRINT</button>
</div>
<div className="statement-doc">
<h3>APPLICANT STATEMENT — TATTOO EXCEPTION TO POLICY</h3>
<p>
<b>APPLICANT:</b> {applicantName||"[applicant name]"}</p>
<table>
<thead>
<tr>
<th>#</th>
<th>Location</th>
<th>What the tattoo is</th>
<th>Meaning behind it</th>
</tr>
</thead>
<tbody>{tattoos.map((tattoo,index)=>
<tr key={tattoo.id}>
<td>{index+1}</td>
<td>{tattoo.location||"[location]"}</td>
<td>{tattoo.description||"[description]"}</td>
<td>{tattoo.meaning||"[meaning]"}</td>
</tr>)}</tbody>
</table>
<p>{tattooNarrative}</p>
<p>I understand Army standards and accept responsibility for complying with all future tattoo policies.</p>
<p>[{applicantName||"Applicant"} signature and date — complete in an approved system]</p>
</div>
</div>
</div>
</section>
</Module>}
 {v==="dbm"&&<Module k="APPLICANT DISCOVERY / 06" t="Dominant buying motive questionnaire" d="Ask the questions naturally, record the applicant's best answer, and use the analysis to guide—not replace—the recruiting conversation.">
<section className={`dbm-layout ${!dbmSubmitted?"questions-only":""}`}>
<div className="dbm-questions">
<header><div><small>GUIDED QUESTIONNAIRE</small><h2>{applicantName?`Interviewing ${applicantName}`:"Applicant interview"}</h2></div><b>{dbmAnswered}/{dbmQuestions.length} ANSWERED</b></header>
{dbmQuestions.map((question,index)=><fieldset key={question.question}><legend><span>{String(index+1).padStart(2,"0")}</span>{question.question}</legend><div>{question.options.map(option=><label className={dbmAnswers[index]===option.key?"selected":""} key={option.text}><input type="radio" name={`dbm-${index}`} checked={dbmAnswers[index]===option.key} onChange={()=>{setDbmSubmitted(false);setDbmAnswers(current=>({...current,[index]:option.key}))}}/><i/>{option.text}</label>)}</div></fieldset>)}
<p className="dbm-applicant-note">Your results will remain hidden until the questionnaire is complete and submitted.</p>
<div className="dbm-question-actions"><button className="dbm-submit" disabled={dbmAnswered!==dbmQuestions.length} onClick={()=>setDbmSubmitted(true)}>SUBMIT QUESTIONNAIRE</button><button className="dbm-clear" disabled={!dbmAnswered} onClick={()=>{setDbmAnswers({});setDbmSubmitted(false)}}>CLEAR QUESTIONNAIRE</button></div>
</div>
{dbmSubmitted&&<aside className="dbm-result">
<header><small>LOCAL MOTIVE ANALYSIS</small><h2>{dbmAnswered>=4?dbmLeaders.map(key=>dbmProfiles[key].name).join(" + "):"Complete at least four answers"}</h2><b>{dbmConfidence}</b></header>
<p className="dbm-privacy">Response scoring runs in this browser. Answers are not uploaded or saved.</p>
<div className="dbm-bars">{dbmRanking.map(key=><section key={key}><header><b>{dbmProfiles[key].name}</b><span>{dbmScores[key]} / {dbmQuestions.length}</span></header><div><i style={{width:`${dbmScores[key]/dbmQuestions.length*100}%`}}/></div></section>)}</div>
{dbmAnswered>=4?<><article><small>WHY THIS MAY MATTER</small><p>{dbmProfiles[dbmTop].description}</p></article><article><small>RECRUITER FOLLOW-UP</small><ul>{dbmProfiles[dbmTop].conversation.map(item=><li key={item}>{item}</li>)}</ul></article><div className="dbm-actions"><button onClick={()=>navigator.clipboard.writeText(dbmSummaryText)}>COPY ANALYSIS</button><button onClick={()=>window.print()}>PRINT</button></div></>:<article><small>HOW IT WORKS</small><p>The analysis compares response patterns across Professional Development, Financial Security, Travel and Adventure, and Education Benefits. A tie is reported as a blended motive.</p></article>}
<footer><b>!</b><p>Confirm the result through conversation. Never promise a benefit, incentive, assignment, school, duty location, or outcome.</p></footer>
</aside>}
</section>
</Module>}
 {v==="codes"&&<Module k="CONDEP REFERENCE / 07" t="ICD-to-DoDI document guide" d="Search a code, select the diagnosis, and explain the likely starting records and examination to the applicant.">
<div className="icd-workspace">
<div className="code-tool">
<div className="code-search">
<input value={icdSearch} onChange={e=>setIcdSearch(e.target.value)} placeholder="Search code or diagnosis…"/>
<span>{filteredIcd.length} results</span>
</div>
<div className="code-table interactive">
<div className="code-head">
<b>ICD-10</b>
<b>DIAGNOSIS</b>
</div>{filteredIcd.map(x=>
<button className={x.code===icdCurrent.code?"code-row selected":"code-row"} key={x.code} onClick={()=>setIcdSelected(x.code)}>
<strong>{x.code}</strong>
<span>{x.diagnosis}</span>
</button>)}</div>
<Source>CONDEP ICD Codes uploaded reference</Source>
</div>
<article className="icd-guide">
<header>
<small>{icdGuide.system.toUpperCase()}</small>
<h2>{icdCurrent.code}</h2>
<h3>{icdCurrent.diagnosis}</h3>
<p>{icdGuide.summary}</p>
</header>
<section>
<small>WHAT TO EXPLAIN TO THE APPLICANT</small>
<p>Bring complete records that show what happened, treatment received, current status, and whether any symptoms or restrictions remain. Start with the items below; MEPS may request more.</p>
</section>
<div className="guide-columns">
<section>
<small>STARTING DOCUMENTS</small>
<ul>{icdGuide.documents.map(item=>
<li key={item}>{item}</li>)}</ul>
</section>
<section>
<small>LIKELY EXAM / EVALUATION</small>
<h4>{icdGuide.exam}</h4>
<ul>{icdGuide.examNotes.map(item=>
<li key={item}>{item}</li>)}</ul>
</section>
</div>
<Source>{icdGuide.dodi}; compared with CONDEP ICD reference</Source>
<div className="notice">
<b>Recruiter guidance only</b>
<br/>An ICD code does not determine qualification, disqualification, waiver eligibility, or the exact consult. Do not diagnose, order testing, or tell an applicant to stop treatment. MEPS and the waiver authority make those determinations.</div>
</article>
</div>
</Module>}
 {v==="tattoo"&&<button className="review-launch" onClick={()=>setTattooReview(true)}>EXPAND AND REVIEW FULL APPLICANT STATEMENT</button>}
 {tattooReview&&<div className="statement-review-backdrop" role="dialog" aria-modal="true" aria-label="Full tattoo applicant statement review">
<article className="statement-review">
<header>
<div>
<small>FULL STATEMENT REVIEW</small>
<h2>Read the complete statement before copying or printing</h2>
</div>
<div>
<button onClick={()=>navigator.clipboard.writeText(tattooStatementText)}>COPY</button>
<button onClick={()=>window.print()}>PRINT</button>
<button onClick={()=>setTattooReview(false)}>CLOSE</button>
</div>
</header>
<div className="statement-doc expanded">
<h3>APPLICANT STATEMENT — TATTOO EXCEPTION TO POLICY</h3>
<p>
<b>APPLICANT:</b> {applicantName||"[applicant name]"}</p>
<table>
<thead>
<tr>
<th>#</th>
<th>Location</th>
<th>What the tattoo is</th>
<th>Meaning behind it</th>
</tr>
</thead>
<tbody>{tattoos.map((tattoo,index)=>
<tr key={tattoo.id}>
<td>{index+1}</td>
<td>{tattoo.location||"[location]"}</td>
<td>{tattoo.description||"[description]"}</td>
<td>{tattoo.meaning||"[meaning]"}</td>
</tr>)}</tbody>
</table>
<p>{tattooNarrative}</p>
<p>I understand Army standards and accept responsibility for complying with all future tattoo policies.</p>
<p>[{applicantName||"Applicant"} signature and date — complete in an approved system]</p>
</div>
</article>
</div>}
 <footer>
<b>!</b>
<div>
<strong>VERIFY ALL RESULTS AGAINST CURRENT POLICY.</strong>
<small>Decision-support only. Applicant name stays in this browser session; do not enter other PII, medical details, or controlled information.</small>
</div>
</footer>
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
