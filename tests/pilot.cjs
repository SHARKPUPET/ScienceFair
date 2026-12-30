// Run node tests/pilot.cjs in the repository root. Synthetic data only.
// Stub the DOM, file downloads and browser storage. No physical rate claims.
const fs=require('node:fs');
const script=path=>fs.readFileSync(path,'utf8').split('<script>')[1].split('</script>')[0];
const dashboard=script('AccelerometerDashboard.html');
const report=new Function(script('fair/Report.html').split('const byId')[0]+';return {parse,selectTrials}')();
const plan=report.parse(fs.readFileSync('fair/trials-6.csv','utf8'));
const stubs=`const noop=()=>{}, elements={};let now=0;
function element(){return {click:noop,value:'',textContent:'',checked:false,hidden:true,style:{},classList:{toggle:noop},addEventListener:noop,append:noop,appendChild:noop,createTHead:element,createTBody:element,insertRow:element,insertCell:element,setAttribute:noop,replaceChildren:noop,querySelectorAll:()=>[]}}
let download='';
const URL={createObjectURL(blob){download=blob.value;return 'local'},revokeObjectURL:noop},Blob=class{constructor(parts){this.value=parts[0]}},setTimeout=noop,confirm=()=>true;
const document={...element(),hidden:false,getElementById:id=>elements[id]??=element(),createElement:element};
const localStorage={getItem:()=>null,setItem:noop},window=element(),performance={now:()=>now},setInterval=noop,navigator={},indexedDB={open:element},postMessage=noop;
document.getElementById('scoreView').value='predicted';
document.getElementById('denoise').checked=true;
`;
function simulate(){
port={};resultsLoading=false;sensorRate=750;
const assert=(ok,what)=>{if(!ok)throw Error(what)};
const pending=new Map();
let bytes=0,batches=0,resultsSize=0,modelBytes=0;
for(const p of plan){
 const train=p.phase==='train', k=10+20*(p.slot.charCodeAt(0)-65);
 if(!train&&!liveModel){
  $('backup').onclick();const backup=JSON.parse(download);modelBytes=download.length;
  assert(validModel(backup)&&backup.examples.length===90,'backup');
  learned=backup.examples;forestSignals.clear();
  for(const [id,samples] of pending)forestSignals.set(id,samples);
  assert(forestRecords().records.length===90,'restore');
  const forest=fitBrowserForest(forestRecords().records,750,true);
  assert(validLiveModel(forest),'forest');
  liveModel=JSON.parse(JSON.stringify(forest));
 }
 lastData=Date.now();$('mode').value=train?'train':'guess';$('label').value=p.material;
 $('record').onclick();assert(recording,'record '+p.order);
 trial=p.trial_id='synthetic-'+p.order;
 trialRows=Array.from({length:7500},(_,i)=>({t:i*.001333,device:i*1333,bump:Math.abs(.2*Math.sin(2*Math.PI*k*i/500+p.order*.1)),z:1,x:0,y:0,trial,label,mode:trialMode}));
 rows.push(...trialRows);lastData=Date.now();finishTrial();assert(completed,'trial');
 if(train)$('teach').onclick();
 else{
  $('actual').value=p.material;
  $('score').onclick();p.include='YES';
  const test=testResults.at(-1);
  assert(test.comparison.windows===15 && test.sensorData.length===7500 && learned.length===90,'score');
  const serialized=JSON.stringify(test);
  resultsSize+=serialized.length;
  assert(JSON.parse(serialized).sensorData.length===7500,'raw JSON');
  // Bound memory after checking each raw payload. No IndexedDB writes here.
  test.sensorData=null;
 }
 if(p.export_after==='YES'){
  $('export').onclick();bytes+=download.length;batches++;
  if(train)recoverBatch(download,new Map(learned.map(e=>[e.id,e])),pending);
  $('clear').onclick();assert(!rows.length,'clear');
 }
}
$('exportTests').onclick();
return {bytes,batches,resultsSize,modelBytes,trialcount:testResults.length,csv:download}
}
const {csv,...summary}=new Function('plan',stubs+dashboard+';return ('+simulate.toString()+')()')(plan);
const paired=report.selectTrials(report.parse(csv),plan);
if(summary.batches!==38 || paired.length!==60 || summary.trialcount!==60)throw Error('Wrong counts');
console.log('Synthetic pilot passed', summary);
