import {dodiDisqualifications} from "./dodi-disqualifications";

export type DodiConditionGroup={id:number;section:string;system:string;title:string;clauses:string[];searchText:string};

const stripMarker=(value:string)=>value.replace(/^[a-z]\.\s+/i,"").trim().replace(/\.$/,"");

export const dodiConditionGroups:DodiConditionGroup[]=(()=>{
 const groups:DodiConditionGroup[]=[];
 let current:DodiConditionGroup|undefined;
 for(const item of dodiDisqualifications){
  const isTopLevel=/^[a-z]\.\s+/i.test(item.condition);
  if(isTopLevel||!current||current.section!==item.section){
   current={id:item.id,section:item.section,system:item.system,title:stripMarker(item.condition),clauses:[item.condition],searchText:""};
   groups.push(current);
  }else current.clauses.push(item.condition);
 }
 for(const group of groups)group.searchText=`${group.section} ${group.system} ${group.title} ${group.clauses.join(" ")}`;
 return groups;
})();

export const dodiConditionGroupCount=dodiConditionGroups.length;
