const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
function setup(){
 const data=new Map([['bigdata:claudeKey','old-secret'],['bigdata:notepad','[]'],['wsabc:report:2026-11','report'],['studio-visitor','other-app'],['judging-token','other-token']]);
 const localStorage={get length(){return data.size},key:i=>[...data.keys()][i],getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const events={},window={addEventListener:(k,v)=>events[k]=v};
 vm.runInNewContext(fs.readFileSync(__dirname+'/security.js','utf8'),{window,localStorage});
 return {api:window.WorkSecurity,data,events};
}
test('credentials are purged from disk, remain in memory only and expire on pagehide',()=>{
 const {api,data,events}=setup();
 assert.equal(data.has('bigdata:claudeKey'),false);
 api.write('bigdata:claudeKey','test-secret');
 assert.equal(api.read('bigdata:claudeKey',''),'test-secret');
 assert.equal(data.has('bigdata:claudeKey'),false);
 assert.equal(JSON.stringify(api.snapshot()).includes('secret'),false);
 events.pagehide();assert.equal(api.read('bigdata:claudeKey',''),'');
});
test('backup and restore preserve other apps and ignore credentials and unrelated keys',()=>{
 const {api,data}=setup();
 const backup=api.snapshot();assert.equal(backup['studio-visitor'],undefined);
 assert.equal(backup['wsabc:report:2026-11'],'report');
 api.replace({'bigdata:notepad':'new','bigdata:openaiKey':'secret','studio-visitor':'tampered','judging-token':'tampered'});
 assert.equal(data.get('bigdata:notepad'),'new');
 assert.equal(data.get('studio-visitor'),'other-app');
 assert.equal(data.get('judging-token'),'other-token');
 assert.equal(data.has('bigdata:openaiKey'),false);
});
