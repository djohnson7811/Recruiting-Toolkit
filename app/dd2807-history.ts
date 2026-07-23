export type Dd2807Item={number:number;label:string};
export type Dd2807Group={category:string;items:Dd2807Item[]};

const numbered=(start:number,labels:string[]):Dd2807Item[]=>labels.map((label,index)=>({number:start+index,label}));

export const dd2807History:Dd2807Group[]=[
 {category:"General",items:[{number:1,label:"Medications taken regularly or as needed"},{number:2,label:"Allergies or reactions to foods, insects, medications, or other substances"}]},
 {category:"Eyes / Vision",items:numbered(3,["Double vision","Detached retina or retinal repair surgery","Keratoconus, glaucoma, cataracts, or cataract surgery","Vision correction procedure such as LASIK, PRK, or lens implant","Night blindness","Other eye condition, injury, surgery, or procedure"])},
 {category:"Ears / Hearing",items:numbered(9,["Cholesteatoma","Ear drum perforation or tubes in the past 12 months","Other ear surgery or procedure, including mastoidectomy","Loss of balance or vertigo","Hearing loss or hearing-aid use"])},
 {category:"Nose, Sinuses, Mouth, and Larynx",items:numbered(14,["Ear, nose, or throat condition such as vocal cord dysfunction","Recurrent nosebleeds, chronic sinus infections, or sinus surgery","Absent or disturbed sense of smell","Surgery of the face, throat, or jaw"])},
 {category:"Dental",items:numbered(18,["Braces or aligners","Tooth or gum problems"])},
 {category:"Lungs, Chest Wall, Pleura, and Mediastinum",items:numbered(20,["Asthma, wheezing, shortness of breath, or exercise/weather/allergy-related breathing problems","Prescription inhaler, steroids, or other breathing medication","Pneumonia","Chronic cough or frequent nighttime coughing","Collapsed lung or other lung condition","Chest, chest-wall, or breast surgery"])},
 {category:"Heart",items:numbered(26,["Heart murmur or valve problem","Palpitations, abnormal heartbeat, or pounding heart","Chest pain or pressure, or abnormal EKG","Heart surgery","Other heart condition"])},
 {category:"Abdomen and Gastrointestinal",items:numbered(31,["Stomach, esophagus, or intestinal problem such as ulcers","Frequent indigestion or heartburn, difficulty swallowing, or eosinophilic esophagitis","Gallbladder disease or gallstones","Hepatitis or jaundice other than neonatal jaundice","Hernia","Abdominal surgery or endoscopy","Weight-loss surgery","Chronic or recurrent intestinal disease such as IBS, IBD, or celiac disease","Anorectal disease, rectal bleeding, or hemorrhoids"])},
 {category:"Females Only",items:numbered(40,["First day of last menstrual period","Change in menstrual pattern other than pregnancy","Pregnancy","Abnormal PAP test","Endometriosis, uterine fibroid, or ovarian cyst","Other gynecological disorder requiring evaluation, treatment, or surgery"])},
 {category:"Males Only",items:numbered(46,["Undescended or absent testicle, or testicular implant","Scrotal mass, swelling, or pain","Prostate problems"])},
 {category:"Urinary System",items:numbered(49,["Absent or congenitally abnormal kidney, such as horseshoe kidney","Blood or protein in urine","Painful or difficult urination","Kidney stone","Kidney or urinary-tract disease, surgery, or infection","Bedwetting or treatment in the past 12 months"])},
 {category:"Spine and Sacroiliac Joints",items:numbered(55,["Back or neck pain, or herniated disc","Abnormal spinal curvature","Vertebral fracture or spinal stress injury such as spondylolysis","Back or neck surgery"])},
 {category:"Upper Extremities",items:numbered(59,["Pain, swelling, weakness, numbness, or stiffness of shoulder, elbow, wrist, hand, or fingers","Dislocated shoulder, elbow, or wrist"])},
 {category:"Lower Extremities",items:numbered(61,["Foot condition such as plantar fasciitis, heel spur, or painful bunion","Knee injury with ligament or cartilage tear, instability, or locking","Pain, swelling, weakness, numbness, or stiffness of hip, knee, ankle, foot, or toes","Dislocated hip, knee, ankle, or foot"])},
 {category:"Miscellaneous Extremity Conditions",items:numbered(65,["Bone, muscle, or joint deformity, injury, or persistent pain or swelling","Impaired use of arms, hands, fingers, legs, feet, or toes","Joint swelling or inflammation such as arthritis, gout, or bursitis","Compartment syndrome, shin splints, or stress reaction or fracture","Bone or joint surgery, implanted hardware, prosthetic, graft, or arthroscopy","Prescribed corrective or prosthetic device such as brace, back support, heel lift, or orthotic inserts"])},
 {category:"Vascular",items:numbered(71,["Abnormal high or low blood pressure","Pale, blue, or numb fingers or toes with cold exposure, such as Raynaud phenomenon","Kawasaki disease"])},
 {category:"Skin",items:numbered(74,["Acne requiring prescription medication","Skin rash such as atopic dermatitis, eczema, or psoriasis","Other skin condition such as recurrent hives, hidradenitis, pilonidal cyst, or melanoma"])},
 {category:"Blood and Blood-Forming System",items:numbered(77,["Anemia such as iron deficiency, sickle cell, or thalassemia","Blood clot, clotting disorder, or blood-thinner history","Absent or removed spleen","Prolonged bleeding after injury or dental procedure","Other blood or circulation condition"])},
 {category:"Systemic",items:numbered(82,["Severe allergic reaction requiring emergency care","Positive tuberculosis test or household exposure","Immune-system condition such as rheumatoid arthritis, lupus, multiple sclerosis, or AIDS","Sexually transmitted disease such as herpes, syphilis, gonorrhea, chlamydia, or HIV","Rhabdomyolysis"])},
 {category:"Endocrine and Metabolic",items:numbered(87,["Thyroid condition such as goiter or hypo/hyperthyroidism","Diabetes or hypoglycemia","Other endocrine condition such as growth-hormone deficiency, adrenal insufficiency, or parathyroid disorder"])},
 {category:"Neurologic",items:numbered(90,["Stroke, aneurysm, or bleeding in or around the brain","Frequent or severe headaches such as migraines, cluster, or tension headaches","Head injury, concussion, or skull fracture","Brain or spinal-cord infection such as abscess, meningitis, or encephalitis","Seizures, epilepsy, or convulsions","Syncope or fainting spells","Other neurologic condition such as paralysis, myasthenia gravis, Tourette syndrome, or memory loss"])},
 {category:"Sleep",items:numbered(97,["Sleep apnea","Sleepwalking, narcolepsy, or difficulty falling or staying asleep"])},
 {category:"Learning, Psychiatric, and Behavioral",items:numbered(99,["ADD/ADHD, dyslexia, autism spectrum, or other learning disorder","Behavioral or mental-health condition, addiction, or substance abuse including alcohol","Evaluation or treatment with medication or counseling for behavioral or mental health","Eating disorder such as anorexia or bulimia","Self-inflicted injury such as cutting or burning","Suicidal thoughts, gesture, or attempt","Behavioral or mental-health hospital admission"])},
 {category:"Tumors and Malignancies",items:[{number:106,label:"Cancer, malignancy, tumor, or cyst"}]},
 {category:"Miscellaneous",items:[{number:107,label:"Cold or heat intolerance or injury such as frostbite or heatstroke"}]},
 {category:"Supplemental Questions",items:numbered(108,["Prosthetic body part or joint","Treatment or surgery at a hospital, emergency room, surgical center, or urgent care","Previous medical disqualification for Military Service","Discharge from Military Service for any reason","Disability award or compensation for an injury or medical condition"])},
];

export const dd2807Count=dd2807History.reduce((total,group)=>total+group.items.length,0);

const categoryDocuments:Record<string,string[]>={
 "Eyes / Vision":["Complete optometry or ophthalmology records","Current eye examination with visual acuity and refraction","Operative report and follow-up records for any eye procedure","Specialty testing such as topography, visual fields, or retinal imaging when performed"],
 "Ears / Hearing":["ENT and audiology records","Current audiogram","Operative report for ear procedures","Current specialist assessment of hearing, balance, and restrictions"],
 "Lungs, Chest Wall, Pleura, and Mediastinum":["Primary-care, urgent-care, and pulmonary records","Five-year pharmacy history for inhalers or respiratory medication","Pulmonary-function testing when performed or requested","Hospital, imaging, and operative records for lung or chest conditions"],
 Heart:["Cardiology and primary-care records","EKG, echocardiogram, monitor, stress-test, and imaging reports when performed","Medication history","Current cardiology assessment of symptoms, activity limits, and prognosis"],
 "Abdomen and Gastrointestinal":["Primary-care and gastroenterology records","Medication history","Endoscopy, imaging, laboratory, and pathology reports when performed","Operative report and current specialist assessment when applicable"],
 "Urinary System":["Primary-care, emergency, nephrology, or urology records","Urinalysis, kidney-function laboratory results, and imaging reports","Operative or procedure reports","Current specialist assessment and recurrence history"],
 "Spine and Sacroiliac Joints":["Orthopedic, neurosurgery, chiropractic, and primary-care records","X-ray, CT, or MRI reports","Physical-therapy evaluation and discharge summary","Operative report and current functional examination when applicable"],
 "Upper Extremities":["Orthopedic and primary-care records","Imaging reports","Physical or occupational therapy records","Operative report and current functional release when applicable"],
 "Lower Extremities":["Orthopedic, podiatry, and primary-care records","Imaging reports","Physical-therapy records and current gait or functional assessment","Operative report and release when applicable"],
 "Miscellaneous Extremity Conditions":["Orthopedic, rheumatology, or primary-care records","Imaging and diagnostic testing","Physical-therapy or occupational-therapy records","Operative report, hardware details, and current functional assessment when applicable"],
 Vascular:["Primary-care, cardiology, or vascular records","Serial blood-pressure readings when applicable","Vascular testing or imaging reports","Medication history and current specialist assessment"],
 Skin:["Primary-care and dermatology records","Three-year prescription history","Biopsy, pathology, procedure, or operative reports when applicable","Current dermatology assessment including affected areas, flares, treatment, and equipment impact"],
 "Blood and Blood-Forming System":["Hematology and primary-care records","Complete blood-count and relevant laboratory trends","Hospitalization, transfusion, clotting-study, and imaging records when applicable","Medication history and current hematology assessment"],
 Systemic:["Primary-care, emergency, infectious-disease, allergy, or rheumatology records","Diagnostic laboratory and allergy-testing results","Emergency or hospitalization records","Medication history and current specialist assessment"],
 "Endocrine and Metabolic":["Primary-care and endocrinology records","Relevant laboratory trends, including glucose, A1C, or hormone testing","Medication history","Imaging, biopsy, and current endocrinology assessment when applicable"],
 Neurologic:["Emergency, neurology, and primary-care records","CT, MRI, EEG, or other diagnostic reports when performed","Medication and symptom history","Current neurology assessment of recurrence, residual symptoms, and restrictions"],
 Sleep:["Primary-care and sleep-medicine records","Diagnostic and follow-up sleep studies","Treatment or device-compliance records","Current sleep-specialist assessment and symptom status"],
 "Learning, Psychiatric, and Behavioral":["Complete counseling, behavioral-health, and treatment records","Five-year pharmacy history","School IEP, 504, accommodation, transcript, or employment records when relevant","Hospital records and current provider discharge or status statement when applicable","Applicant statement describing history, treatment, stability, and current functioning"],
 "Tumors and Malignancies":["Oncology, surgical, and primary-care records","Pathology report","Treatment summary and completion date","Surveillance imaging and current oncology prognosis"],
 "Females Only":["Primary-care and OB/GYN records","Ultrasound, imaging, laboratory, and pathology results when performed","Medication history","Operative report and current OB/GYN assessment when applicable"],
 "Males Only":["Primary-care and urology records","Ultrasound, laboratory, and imaging reports","Operative or procedure reports","Current urology assessment when applicable"],
 Dental:["Dental or orthodontic records","Current dental examination","Treatment plan and completion date","For braces or aligners, orthodontist letter confirming active treatment will be completed before active duty"],
 "Nose, Sinuses, Mouth, and Larynx":["Primary-care and ENT records","Imaging, scope, allergy, or voice-testing reports when performed","Medication history","Operative report and current ENT assessment when applicable"],
 General:["Complete prescribing-provider and treatment records","Current medication list with dose, reason, and last use","Three- to five-year pharmacy history when requested","Allergy or emergency-treatment records and current specialist assessment when applicable"],
 Supplemental:["Complete records from the hospital, emergency room, urgent care, or surgical center","Prior MEPS, DoDMERB, or Service medical-disqualification documents","Military separation or discharge medical records when applicable","Disability decision, rating, examination, and supporting treatment records when applicable"],
};

export function getDd2807Guidance(category:string,item:Dd2807Item){
 const key=category==="Supplemental Questions"?"Supplemental":category;
 const documents=categoryDocuments[key]||["Complete records from every treating provider and facility","Relevant laboratory, imaging, procedure, and operative reports","Medication history","Current provider assessment of diagnosis, treatment, symptoms, limitations, and prognosis"];
 return {
  description:`Item ${item.number} screens for a history of ${item.label.toLowerCase()}. A YES response should identify what happened, when it began, treatment dates, treating facilities, and the applicant's current status. This wording is a screening category and is not itself a diagnosis or waiver decision.`,
  documents,
 };
}
