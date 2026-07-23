import {toBlob} from "html-to-image";

const safeName=(value:string)=>value.trim().replace(/[^a-z0-9]+/gi,"-").replace(/^-|-$/g,"").toLowerCase()||"applicant";

export async function exportSheetAsPicture(elementId:string,label:string,applicantName:string){
 const element=document.getElementById(elementId);
 if(!element)throw new Error("The export sheet is not currently visible.");
 const blob=await toBlob(element,{
  backgroundColor:"#ffffff",
  cacheBust:true,
  pixelRatio:2,
  filter:node=>!(node instanceof HTMLElement&&node.classList.contains("export-exclude"))
 });
 if(!blob)throw new Error("The picture could not be created.");
 const fileName=`${safeName(applicantName)}-${label}.png`;
 const file=new File([blob],fileName,{type:"image/png"});
 if(typeof navigator.share==="function"&&typeof navigator.canShare==="function"&&navigator.canShare({files:[file]})){
  await navigator.share({files:[file],title:label});
  return;
 }
 const url=URL.createObjectURL(blob),link=document.createElement("a");
 link.href=url;
 link.download=fileName;
 document.body.appendChild(link);
 link.click();
 link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
