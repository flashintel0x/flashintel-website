import assert from 'node:assert/strict';
import worker from '../demo-worker.mjs';
const host='https://flashintel.net', mails=[];
const allowed={limit:async()=>({success:true})};
const config={DEMO_EMAIL:{send:async m=>mails.push(m)},DEMO_IP_LIMIT:allowed,DEMO_TOTAL_LIMIT:allowed};
const payload={firstname:'Demo',lastname:'Tester',company:'Example',message:'No real mail.',website:''};
async function post(email,preview=false){
 const req=new Request(host+'/api/demo-request',{method:'POST',headers:{Origin:host,'Sec-Fetch-Site':'same-origin','Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1'},body:JSON.stringify({...payload,email})});
 const response=await worker.fetch(req,preview?{DEMO_PREVIEW_ONLY:'1'}:config);
 return [response.status,(await response.json()).code];
}
for(const email of ['abc@gmail.com','abc@sub.GMAIL.COM','abc@outlook.com','abc@yahoo.co.uk','abc@proton.me','abc@mailinator.com','abc@sub.yopmail.com','abc@guerrillamail.com']){
 assert.deepEqual(await post(email),[400,'business_email_required']);assert.deepEqual(await post(email,true),[400,'business_email_required']);
}
assert.equal(mails.length,0);
for(const email of ['staff@company.example','staff@dept.company.example','staff@mailinator.example']){
 assert.deepEqual(await post(email),[200,'accepted']);assert.deepEqual(await post(email,true),[200,'preview_only']);
}
assert.equal(mails.length,3);
assert.ok(mails.every(m=>m.to==='sales@flashintel.net'));
assert.deepEqual(await post('staff@org..example'),[400,'invalid_fields']);
console.log('23 request outcomes verified; no real email sent.');
