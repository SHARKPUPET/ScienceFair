// Run node tests/dashboard.cjs from the repository root.
const html = require('node:fs').readFileSync('AccelerometerDashboard.html','utf8');
const script=html.split('<script>')[1].split('</script>')[0];
new Function(script);
function part(a,b){
 const begin=script.indexOf(a),end=script.indexOf(b,begin);
 if(begin<0 || end<0) throw Error(a);
 return script.slice(begin,end);
}
const source=[
 part('function removeSpikes','function predict('),
 part('function signalQuality','function finishTrial'),
 part('function matrixLabels','function renderMatrix('),
 part('function scoreRows', "$('scoreView').onchange"),
 part('const LIVE_WINDOW =','const forestSignals ='),
 part('function validModel(', 'function modelInfo(')
].join('\n');
function run(){
 function check(ok,name){if(!ok)throw Error(name)}
 const quiet=()=>{};
 function fixture(id,label,k,phase){
  const sensorData=Array.from({length:1000},(_,i)=>({bump:1+0.5*Math.sin(i*2*Math.PI*k/500+phase),t:i/100}));
  return {id,label,sensorData,sampleRate:100,features:features(sensorData,quiet),cleanFeatures:features(sensorData,quiet,true)};
 }
 const library=[fixture('1','A',8,0),fixture('2','B',80,0)];
 const old={...library[0]};delete old.cleanFeatures;
 check(validModel({version:3,signalMode:'z-highspeed-8bit',examples:[old]}),'legacy training');
 const model=fitBrowserForest(library.map(r=>({label:r.label,signal:Float64Array.from(r.sensorData,x=>x.bump)})),100,true);
 check(validLiveModel(model),'valid forest');
 const record=fixture('3','B',80,0.3);
 const history=[];
 combineVotes(history,[['A',1]],3);
 combineVotes(history,[['A',1]],3);
 check(combineVotes(history,[['B',1]],3)[0][0]==='A','single transient');
 check(combineVotes(history,[['B',1]],3)[0][0]==='B','new majority');
 check(closeMatch(voteShares([['A',51],['B',49]])),'close match');
 for(const [name,k] of [['A',8],['B',80]]) for(let i=0;i<100;i++){
  const f=fixture('fresh',name,k,i*.06);
  check(classify(f.features,library,quiet,null)===name,'phase shift '+i);
 }
 const before=JSON.stringify(record);
 const result=pairedPredictions(record,library,model);
 check(result.forest==='B' && result.windows===2 && result.rawGuess==='B' && result.cleanGuess==='B','fresh predictions');
 check(!pairedPredictions(record,library,{...model,sample_rate:200}).forest,'wrong rate');
 check(!pairedPredictions(record,library,{...model,classes:['A','C']}).forest,'wrong labels');
 check(!pairedPredictions(record,[old,library[1]],null).cleanGuess,'legacy features');
 check(JSON.stringify(record)===before,'preserve readings');
 const trials=[{actual:'B',predicted:'A',comparison:result},{actual:'A',predicted:'A'}];
 check(matrixData(scoreRows(trials,'predicted')).total===2,'legacy result');
 check(matrixData(scoreRows(trials,'paired')).correct===0,'k-NN pair');
 const forest=matrixData(scoreRows(trials,'forest'));
 check(forest.correct===1 && forest.total===1 && trials[0].predicted==='A','forest matrix');
 const signal=record.sensorData;
 signal[30].bump=100;
 signal.splice(50,1);
 const q=signalQuality(signal,100);
 check(q.spikes===1 && q.gaps===1 && q.measuredHz<100 && signal[30].bump===100,'quality');
}
new Function('postMessage',source+'\n('+run.toString()+')()')(()=>{});
console.log('Dashboard synthetic checks passed');
