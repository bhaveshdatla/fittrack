const {chromium}=require('playwright');
const {spawn}=require('child_process');
const assert=require('node:assert/strict');
(async()=>{
const server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{cwd:require('path').resolve(__dirname,'..'),stdio:'ignore'});
let browser;
try{
 await new Promise(r=>setTimeout(r,400));
 browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:1280,height:900}});
 let errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8765');
 await page.getByRole('button',{name:'+ Food',exact:true}).click();
 await page.locator('#f_name').fill('Dal and rice');
 await page.locator('#f_calories').fill('450');await page.locator('#f_protein').fill('20');
 await page.getByRole('button',{name:'Save entry'}).click();
 await page.getByText('450 kcal',{exact:true}).first().waitFor();
 await page.locator('nav [data-page="settings"]').click();
 await page.getByRole('button',{name:'Edit profile'}).click();await page.locator('#f_name').fill('Test User');await page.locator('#f_height').fill('171');await page.getByRole('button',{name:'Save entry'}).click();
 await page.locator('nav [data-page="progress"]').click();
 await page.getByRole('button',{name:'+ New check-in'}).click();await page.locator('#f_weight').fill('87.16');await page.locator('#f_steps').fill('3200');await page.getByRole('button',{name:'Save entry'}).click();await page.getByText('29.8',{exact:true}).waitFor();
 await page.locator('nav [data-page="exercise"]').click();await page.getByRole('button',{name:'+ Log activity'}).click();await page.locator('#f_activity').fill('Walk');await page.locator('#f_minutes').fill('20');await page.getByRole('button',{name:'Save entry'}).click();await page.getByText('Walk',{exact:true}).waitFor();
 await page.reload();await page.getByText('Walk',{exact:true}).waitFor();
 await page.locator('nav [data-page="food"]').click();await page.getByRole('button',{name:'Edit',exact:true}).click();await page.locator('#f_calories').fill('500');await page.getByRole('button',{name:'Save entry'}).click();await page.getByText('500 kcal',{exact:true}).first().waitFor();
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Delete',exact:true}).click();await page.getByText('No food logged for this day.').waitFor();
 await page.locator('nav [data-page="dashboard"]').click();
 await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(errors,[]); console.log('Local browser smoke test passed: food, edit/delete, profile BMI, check-in, exercise, reload persistence, mobile width.');
}finally{await browser?.close();server.kill()}
})().catch(e=>{console.error(e);process.exitCode=1});
