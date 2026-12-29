import test from 'node:test';
import assert from 'node:assert/strict';
import {bmi,totals,sorted,escapeHTML,validateConfig,dateToday} from '../model.js';
test('BMI uses centimetres correctly and handles missing measurements',()=>{assert.equal(bmi(87.16,171).toFixed(1),'29.8');assert.equal(bmi(87,0),null)});
test('food totals ignore missing values and handle numeric strings',()=>{assert.deepEqual(totals([{data:{calories:'200',protein:'10'}},{data:{calories:'300',protein:'20',carbs:'35',fat:'5'}}]),{calories:500,protein:30,carbs:35,fat:5})});
test('chronological sorting does not mutate original',()=>{const a=[{entry_date:'2025-01-01',created_at:'a'},{entry_date:'2025-01-02',created_at:'b'}];assert.equal(sorted(a)[0],a[1]);assert.equal(a[0].entry_date,'2025-01-01')});
test('HTML text is escaped',()=>assert.equal(escapeHTML('<script>"&\''),'&lt;script&gt;&quot;&amp;&#39;'));
test('config accepts public keys and rejects secret keys and non-HTTPS URLs',()=>{assert.equal(validateConfig('https://example.supabase.co','sb_publishable_example'),true);assert.equal(validateConfig('https://example.supabase.co','sb_secret_example'),false);assert.equal(validateConfig('http://example.supabase.co','sb_publishable_example'),false);const jwt='x.'+Buffer.from(JSON.stringify({role:'anon'})).toString('base64url')+'.x';assert.equal(validateConfig('https://example.supabase.co',jwt),true)});
test('local date format',()=>assert.match(dateToday(),/^\d{4}-\d{2}-\d{2}$/));
