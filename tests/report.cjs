// Run node tests/report.cjs from the repository root.
const fs=require('node:fs');
const html=fs.readFileSync('fair/Report.html','utf8');
const csv=fs.readFileSync('fair/trials-6.csv','utf8');
const script=html.split('<script>')[1].split('</script>')[0];
new Function(script);
function run(csv){
 const plan=parse(csv);
 function wave(id,grade,hz){
  return trace(Array.from({length:10*hz},(_,i)=>({trial_id:id,actual_material:grade,trial_seconds:String(i/hz),vibration_amplitude:String(Math.abs(.08*Math.sin(i)))})));
 }
 const first=wave('one','P80',750),second=wave('two','P1500',750);
 drawTraces(first,second);
 check(document.values.includes('Elapsed trial time (s)'));
 let invalid=0;
 for(const other of [first,wave('three','P120',2000)]){try{drawTraces(first,other)}catch{invalid++}}
 check(invalid===2);
 
 function check(ok){if(!ok)throw Error('report or schedule check failed')}
 for(const label of ['P80','P120','P220','P800','P1000','P1500']){
  check(plan.filter(r=>r.phase==='train'&&r.material===label).length===15);
  check(plan.filter(r=>r.phase==='test'&&r.material===label).length===10);
 }
 check(plan.filter(r=>r.export_after==='YES').length===38);
 const tests=plan.filter(p=>p.phase==='test');
 const scores=parse('trial_id,actual,predicted,forest_prediction,model_version,forest_id,knn_filter,forest_filter\n'+tests.map((p,i)=>{
  p.trial_id='trial'+i;p.include='YES';
  return [p.trial_id,p.material,p.material==='P800'?'P1000':p.material,p.material,1,'forest',true,true].join(',');
 }).join(String.fromCharCode(10)));
 const selected=selectTrials(scores,plan);
 check(selected.length===60 && summarize(selected,'forest_prediction').correct===60 && summarize(selected,'predicted').correct===50);
 render(selected);
 check(document.values.includes('10 / 20'));
 check(document.values.includes('0.0% (0/10)') && document.values.includes('100.0% (10/10)'));
 let rejected=0;
 for(const bad of [[...scores,scores[0]],scores.slice(1),[{...scores[0],forest_id:'other'},...scores.slice(1)]]){try{selectTrials(bad,plan)}catch(e){rejected++}}
 check(rejected===3);
}
const values=[];
function element(){return {style:{},setAttribute(){},append(){},set textContent(v){values.push(v)}}}
new Function('document','csv',script+String.fromCharCode(10)+'('+run.toString()+')(csv)')({createElement:element,createElementNS:element,getElementById:element,values},csv);
console.log('Report and schedule checks passed');