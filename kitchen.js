import {ingredients,categories,brandIdeas} from './ingredients.js';
import {starterRecipes} from './starter-recipes.js';
import {breakfastForDay,hasBreakfast,nextThreeWeeks} from './default-breakfast.js';
import {macroKeys,recipeTotals,portionTotals,groceryTotals,positive,validNumber,monthDays,shiftMonth} from './kitchen-model.js';
import {escapeHTML as esc,dateToday,formatDate,weekDays,plusDays,newId,totals} from './model.js';
const f=n=>n==null?'—':Number(n).toLocaleString(undefined,{maximumFractionDigits:1});
const labels={calories:'Calories',protein:'Protein',carbs:'Carbs',fat:'Fat',fibre:'Fibre'};
const mealTypes=['Breakfast','Lunch','Dinner','Snack','Other'];
const summary=t=>'<div class="macro-strip">'+macroKeys.map(k=>'<div><small>'+labels[k]+'</small><strong>'+f(t[k])+(t[k]==null?'':k==='calories'?' kcal':' g')+'</strong></div>').join('')+'</div>';
const empty=t=>'<div class="empty">'+esc(t)+'</div>';
export function createKitchen(c){
 let draft=null, search='',category='',recipeSearch='', ingredientSearch='', monthMode=true,checked=new Set(),checkedWeek='';
 const custom=()=>c.rows().filter(r=>r.kind==='ingredient').map(r=>({...r.data,id:r.id,source:'Your label'}));
 const allIngredients=()=>[...ingredients,...custom()];
 const savedRecipes=()=>c.rows().filter(r=>r.kind==='recipe').map(r=>({...r.data,id:r.id}));
 const allRecipes=()=>[...savedRecipes(),...starterRecipes];
 const findRecipe=id=>allRecipes().find(r=>r.id===id);
 const ingredientOptions=(q='')=>allIngredients().filter(i=>[i.name,i.state,i.category].join(' ').toLowerCase().includes(q.toLowerCase())).map(i=>'<option value="'+esc(i.id)+'">'+esc(i.name+' · '+i.state+' · per 100 '+i.unit)+'</option>').join('');
 const recipeAsCatalog=()=>allRecipes().filter(r=>positive(r.servings)).flatMap(r=>{
  const base={name:r.name,recipeId:r.id,instructions:r.instructions};
  const one={...base,portion:'1 recipe serving',...portionTotals(recipeTotals(r.items),1/Number(r.servings)),items:r.items.map(i=>({...i,qty:Number(i.qty)/Number(r.servings)}))};
  return positive(r.yield_g)?[one,{...base,portion:'100 g cooked recipe',...portionTotals(recipeTotals(r.items),100/Number(r.yield_g)),items:r.items.map(i=>({...i,qty:Number(i.qty)*100/Number(r.yield_g)}))}]:[one];
 });
 const ingredientAsCatalog=()=>allIngredients().map(i=>({name:i.name+' ('+i.state+')',portion:'100 '+i.unit,...Object.fromEntries(macroKeys.map(k=>[k,validNumber(i[k])?Number(i[k]):''])),ingredientId:i.id,items:[{...i,qty:100}]}));
 function libraryResults(){
  const q=search.toLowerCase(), items=allIngredients().filter(i=>(!category||i.category===category)&&[i.name,i.state,i.category].join(' ').toLowerCase().includes(q));
  return '<p class="muted section-title">'+items.length+' ingredients · per 100 g / ml</p><div class="ingredient-list">'+items.map(i=>'<div class="ingredient-row"><div><strong>'+esc(i.name)+'</strong><div class="muted">'+esc(i.state+' · '+i.category+' · '+i.source)+'</div></div><div class="ingredient-nutri"><strong>'+f(i.calories)+' kcal</strong><small>'+f(i.protein)+' P · '+f(i.carbs)+' C · '+f(i.fat)+' F</small></div><div class="actions"><button class="mini secondary" data-k="log-ingredient" data-id="'+esc(i.id)+'">Log</button>'+(i.source==='Your label'?'<button class="mini secondary" data-edit="'+esc(i.id)+'">Edit</button><button class="mini danger" data-del="'+esc(i.id)+'">Delete</button>':'')+'</div></div>').join('')+'</div>'+(items.length?'':empty('No matching ingredients. Add a custom food using the label.'));
 }
 function library(){return '<div class="card section"><div class="section-head"><div><h2>Ingredient library</h2><p class="muted">'+ingredients.length+' generic ingredients, plus your custom labels</p></div><button data-add="ingredient">+ Custom ingredient</button></div><div class="filter-row"><input id="ingredientLibrarySearch" type="search" value="'+esc(search)+'" placeholder="Search paneer, quinoa, chana…"><select id="ingredientCategory"><option value="">All categories</option>'+[...categories,'Branded / custom'].map(x=>'<option '+(category===x?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></div><p class="form-note">Generic estimates, not laboratory or packaged-product values. Dry and cooked entries differ. Enter package values per 100 g or ml for exact branded products.</p></div><div class="card section"><h2>Popular brand labels</h2><p class="muted">Select a product and enter the nutrition printed on your own package.</p><div class="chips">'+brandIdeas.map(n=>'<button class="secondary mini" data-k="brand" data-name="'+esc(n)+'">'+esc(n)+'</button>').join('')+'</div></div><div class="card" id="ingredientResults">'+libraryResults()+'</div>'}
 function blank(){return {name:'',meal:'Dinner',servings:2,minutes:'',yield_g:'',instructions:'',items:[],favorite:false}}
 function updateRecipeSummary(){if(!draft)return;const total=recipeTotals(draft.items);const result=document.getElementById('recipeSummary');if(result)result.innerHTML='<h3>Entire recipe</h3>'+summary(total)+'<h3>Per serving</h3>'+summary(portionTotals(total,1/Number(draft.servings)))+(positive(draft.yield_g)?'<h3>Per 100 g of finished recipe</h3>'+summary(portionTotals(total,100/Number(draft.yield_g))):'<p class="muted">Enter measured final cooked weight for per-100 g results.</p>')}
 function recipeList(){
  const list=allRecipes().filter(r=>[r.name,r.meal].join(' ').toLowerCase().includes(recipeSearch.toLowerCase()));
  return '<div class="recipe-list">'+list.map(r=>'<article class="card recipe-tile"><div class="section-head"><span class="chip">'+esc(r.meal||'Other')+'</span>'+(r.favorite?'<span aria-label="Favourite">★</span>':'')+'</div><h2>'+esc(r.name)+'</h2><p class="muted">'+esc(String(r.servings))+' servings'+(r.minutes?' · '+esc(r.minutes)+' min':'')+' · '+(r.id.startsWith('starter-')?'Starter recipe':'Saved recipe')+'</p>'+summary(portionTotals(recipeTotals(r.items),1/Number(r.servings)))+'<div class="actions"><button class="secondary mini" data-k="recipe-edit" data-id="'+esc(r.id)+'">'+(r.id.startsWith('starter-')?'Customize':'Edit')+'</button><button class="mini" data-k="recipe-plan" data-id="'+esc(r.id)+'">Plan meal</button><button class="secondary mini" data-k="recipe-log" data-id="'+esc(r.id)+'">Log</button>'+(r.id.startsWith('starter-')?'':'<button class="secondary mini" data-k="recipe-copy" data-id="'+esc(r.id)+'">Duplicate</button><button class="danger mini" data-del="'+esc(r.id)+'">Delete</button>')+'</div></article>').join('')+'</div>'+(list.length?'':empty('No matching recipes.'));
 }
 function recipeEditor(){
  const d=draft; const t=recipeTotals(d.items);
  return '<div class="card section"><div class="section-head"><h2>'+ (d.id?'Edit recipe':'Create recipe')+'</h2><button class="secondary mini" data-k="recipe-cancel">Back to recipes</button></div><div class="fields"><div class="field full"><label for="recipeName">Recipe name</label><input id="recipeName" data-rfield="name" maxlength="120" value="'+esc(d.name)+'"></div><div class="field"><label for="recipeMeal">Meal type</label><select id="recipeMeal" data-rfield="meal">'+mealTypes.map(m=>'<option '+(m===d.meal?'selected':'')+'>'+m+'</option>').join('')+'</select></div><div class="field"><label>Servings</label><input type="number" min="1" step="1" data-rfield="servings" value="'+esc(d.servings)+'"></div><div class="field"><label>Preparation time (min)</label><input type="number" min="0" data-rfield="minutes" value="'+esc(d.minutes)+'"></div><div class="field"><label>Final cooked weight (g)</label><input type="number" min="1" data-rfield="yield_g" value="'+esc(d.yield_g)+'" placeholder="Weigh after cooking"></div><label><input class="check" type="checkbox" data-rfield="favorite" '+(d.favorite?'checked':'')+'> Favourite</label><div class="field full"><label>Cooking instructions</label><textarea data-rfield="instructions" maxlength="4000">'+esc(d.instructions)+'</textarea></div></div></div><div class="grid two"><div class="card"><h2>Ingredients</h2><div class="stack section"><input type="search" id="recipeIngredientSearch" placeholder="Search ingredient" value="'+esc(ingredientSearch)+'"><select id="recipeIngredientChoice"><option value="">Select ingredient</option>'+ingredientOptions(ingredientSearch)+'</select><div class="filter-row"><input type="number" id="recipeIngredientQty" min="0.01" step="any" value="100" aria-label="Quantity in grams or ml"><button data-k="recipe-add-item">+ Add ingredient</button></div><p class="muted">Quantity uses the listed ingredient g or ml unit. Include cooking oil separately.</p></div>'+d.items.map((i,index)=>'<div class="recipe-item"><div><strong>'+esc(i.name)+'</strong><div class="muted">'+esc(i.state+' · '+i.unit)+'</div></div><input type="number" min="0.01" step="any" data-rqty="'+index+'" aria-label="Quantity '+esc(i.name)+'" value="'+esc(i.qty)+'"><button class="mini danger" data-k="recipe-remove-item" data-index="'+index+'">×</button></div>').join('')+(d.items.length?'':empty('Add your first ingredient.'))+'</div><div class="stack"><div class="card" id="recipeSummary"><h3>Entire recipe</h3>'+summary(t)+'<h3>Per serving</h3>'+summary(portionTotals(t,1/Number(d.servings)))+(positive(d.yield_g)?'<h3>Per 100 g cooked</h3>'+summary(portionTotals(t,100/Number(d.yield_g))):'')+'</div><button data-k="recipe-save">Save recipe</button><p class="form-note">Nutrition is estimated from ingredient quantities and labels. Water changes the cooked weight, not the total recipe calories. Unknown nutrition remains unknown.</p></div></div>';
 }
 function recipes(){return draft?recipeEditor():'<div class="card section"><div class="section-head"><div><h2>Your recipe collection</h2><p class="muted">'+savedRecipes().length+' saved · '+starterRecipes.length+' editable starter recipes</p></div><button data-k="recipe-new">+ New recipe</button></div><input id="recipeSearch" type="search" placeholder="Search recipes" value="'+esc(recipeSearch)+'"></div><div id="recipeResults">'+recipeList()+'</div>'}
 function breakfastBanner(){
  const dates=nextThreeWeeks(dateToday());const week=weekDays(c.day());
  return '<div class="card section"><div class="section-head"><div><h2>Default vegetarian breakfast plan</h2><p class="muted">7-day rotation · available to every user</p></div></div><p class="form-note">Suggestions appear on empty breakfast days. Save them to your plan when you want; saved or eaten breakfasts are never replaced.</p><div class="actions"><button data-k="breakfast-three">Add next 3 weeks</button><button class="secondary" data-k="breakfast-week">Add selected week</button></div><p class="muted">'+esc(formatDate(dates[0])+' – '+formatDate(dates[20]))+' · selected week '+esc(formatDate(week[0])+' – '+formatDate(week[6]))+'</p><details class="cook"><summary>View weekly breakfast chart</summary>'+dates.slice(0,7).map((d,i)=>{let r=breakfastForDay(d);return '<div class="ingredient-row"><div><strong>'+['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i]+' · '+esc(r.name)+'</strong><small class="muted">'+esc(r.portion)+'</small></div><div class="ingredient-nutri"><strong>'+f(r.calories)+' kcal</strong><small>'+f(r.protein)+' g protein</small></div></div>'}).join('')+'</details></div>';
 }
 function breakfastSuggestion(date){
  if(hasBreakfast(c.rows(),date))return empty('Breakfast already recorded or planned.');
  const d=breakfastForDay(date);
  return '<div class="plan-item"><div class="log-main"><strong>'+esc(d.name)+'</strong><div class="muted">'+esc(d.portion)+' · '+f(d.protein)+' g protein</div></div><div class="plan-item-end"><strong>'+f(d.calories)+' kcal</strong><span class="status">Default suggestion</span></div><div class="actions"><button class="mini" data-k="breakfast-day" data-date="'+esc(date)+'">Add breakfast</button></div></div><p class="form-note">Estimated nutrition. Not counted until saved.</p>';
 }
 function calendar(){
  const day=c.day(), dates=monthMode?monthDays(day):weekDays(day), m=new Date(day+'T12:00:00').toLocaleDateString(undefined,{month:'long',year:'numeric'});
  const today=dateToday(), plan=c.plans('food',day), t=totals(plan);
  return breakfastBanner()+'<div class="card section calendar-card"><div class="section-head"><div><h2>'+esc(monthMode?m:formatDate(dates[0])+' – '+formatDate(dates[6]))+'</h2><p class="muted">Choose a day to see what to cook.</p></div><div class="actions"><button class="secondary mini" data-k="calendar-prev">‹</button><button class="secondary mini" data-k="calendar-today">Today</button><button class="secondary mini" data-k="calendar-next">›</button></div></div><div class="tabs"><button class="'+(monthMode?'selected':'')+'" data-k="calendar-month">Month</button><button class="'+(!monthMode?'selected':'')+'" data-k="calendar-week">Week</button></div><div class="month-grid">'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(x=>'<span class="weekday">'+x+'</span>').join('')+dates.map(d=>{if(!d)return '<div></div>';let count=c.plans('food',d).length;return '<button class="calendar-day '+(day===d?'selected':'')+'" data-k="calendar-date" data-date="'+d+'" aria-pressed="'+(day===d)+'"><strong>'+Number(d.slice(-2))+'</strong><small>'+(count?count+' meal'+(count===1?'':'s'):d===today?'Today':'—')+'</small></button>'}).join('')+'</div></div><div class="section-head"><h2>'+esc(formatDate(day))+'</h2><div class="actions"><button class="secondary mini" data-page="grocery">Shopping list</button><button class="secondary mini" data-k="copy-week">Copy previous week</button></div></div><div class="card section">'+summary({...t,fibre:plan.length&&plan.every(r=>validNumber(r.data.fibre))?plan.reduce((s,r)=>s+Number(r.data.fibre),0):null})+'<p class="muted">Planned and eaten items, not a recommended intake.</p></div><div class="meal-grid">'+mealTypes.map(m=>'<div class="card meal-card"><div class="section-head"><h2>'+m+'</h2><button class="mini" data-plan-add="food" data-meal="'+m+'">+ Add meal</button></div>'+(plan.filter(r=>r.data.meal===m).map(r=>c.planLine(r)+(r.data.recipe_instructions?'<details class="cook"><summary>Cooking instructions</summary><p>'+esc(r.data.recipe_instructions)+'</p></details>':'')).join('')||(m==='Breakfast'?breakfastSuggestion(day):empty('Nothing planned')))+'</div>').join('')+'</div>'
 }
 function grocery(){
  const dates=weekDays(c.day()),key=dates[0];if(checkedWeek!==key){checkedWeek=key;checked=new Set()}
  const result=groceryTotals(dates.flatMap(d=>c.plans('food',d)));
  return '<div class="card section"><div class="section-head"><div><h2>Weekly grocery list</h2><p class="muted">'+esc(formatDate(dates[0])+' – '+formatDate(dates[6]))+'</p></div><div class="actions"><button class="secondary mini" data-k="grocery-prev">‹ Prev</button><button class="secondary mini" data-k="grocery-next">Next ›</button></div></div><p class="form-note">Aggregated from ingredient quantities in planned recipes. Cooked and dry amounts are kept separate. Plans without ingredient details are not included ('+result.missing+' meals). Checkmarks are temporary.</p>'+ (result.items.length?result.items.map((r,i)=>'<label class="grocery-row"><input class="check" type="checkbox" data-grocery="'+i+'" '+(checked.has(i)?'checked':'')+'><span><strong>'+esc(r.name)+'</strong><small class="muted">'+esc(r.state)+'</small></span><strong>'+f(r.qty)+' '+esc(r.unit)+'</strong></label>').join(''):empty('Plan a saved recipe or ingredient in your meal calendar first.'))+'</div>'
 }
 async function click(b){
  const action=b.dataset.k;if(!action)return false;const id=b.dataset.id;
  switch(action){
  case 'breakfast-three':case 'breakfast-week':case 'breakfast-day':{
   const dates=action==='breakfast-three'?nextThreeWeeks(dateToday()):action==='breakfast-week'?weekDays(c.day()):[b.dataset.date||c.day()];
   if(action!=='breakfast-day'&&!confirm('Add the default breakfast to '+dates.length+' dates? Existing breakfasts will be skipped.'))break;
   const count=await c.saveBreakfasts(dates);
   c.setDay(dates[0]);c.render();c.message(count+' breakfasts added. Existing breakfasts were kept.');break}
  case 'brand':c.open('ingredient',null,{brand:b.dataset.name});break;
  case 'log-ingredient':c.open('food',null,{ingredientId:id});break;
  case 'recipe-new':draft=blank();ingredientSearch='';c.render();break;
  case 'recipe-edit':case 'recipe-copy':{const r=findRecipe(id);if(!r)break;draft=structuredClone(r);if(r.id.startsWith('starter-')||action==='recipe-copy'){delete draft.id;if(action==='recipe-copy')draft.name+=' copy'}ingredientSearch='';c.render();break}
  case 'recipe-cancel':if(confirm('Discard unsaved recipe changes?')){draft=null;c.render()}break;
  case 'recipe-add-item':{const select=document.getElementById('recipeIngredientChoice'),qty=document.getElementById('recipeIngredientQty').value,i=allIngredients().find(x=>x.id===select.value);if(!i||!positive(qty))throw Error('Select an ingredient and enter a positive quantity.');draft.items.push({...i,qty:Number(qty)});c.render();break}
  case 'recipe-remove-item':draft.items.splice(Number(b.dataset.index),1);c.render();break;
  case 'recipe-save':{
   if(!draft.name.trim()||!positive(draft.servings)||!Number.isInteger(Number(draft.servings))||!draft.items.length||!draft.items.every(i=>positive(i.qty)))throw Error('Enter a recipe name, whole number of servings and positive ingredient quantities.');
   if(draft.yield_g!==''&&!positive(draft.yield_g))throw Error('Cooked weight must be positive.');
   const {id:oldId,...data}=draft;const old=c.rows().find(x=>x.id===oldId);
   await c.save({id:oldId||newId(),kind:'recipe',entry_date:dateToday(),created_at:old?.created_at||new Date().toISOString(),data:{...data,name:data.name.trim(),servings:Number(data.servings)}});
   draft=null;c.render();c.message('Recipe saved.');break}
  case 'recipe-plan':case 'recipe-log':{const r=findRecipe(id);if(r)c.open('food',null,{planned:action==='recipe-plan',meal:r.meal,recipeId:id});break}
  case 'calendar-prev':c.setDay(monthMode?shiftMonth(c.day(),-1):plusDays(c.day(),-7));c.render();break;
  case 'calendar-next':c.setDay(monthMode?shiftMonth(c.day(),1):plusDays(c.day(),7));c.render();break;
  case 'calendar-today':c.setDay(dateToday());c.render();break;
  case 'calendar-date':c.setDay(b.dataset.date);c.render();break;
  case 'calendar-month':monthMode=true;c.render();break;
  case 'calendar-week':monthMode=false;c.render();break;
  case 'grocery-prev':c.setDay(plusDays(c.day(),-7));c.render();break;
  case 'grocery-next':c.setDay(plusDays(c.day(),7));c.render();break;
  case 'copy-week':{
   const dates=weekDays(c.day());if(dates.some(d=>c.plans('food',d).length))throw Error('This week already has meals. Choose an empty week to copy.');
   const previous=dates.flatMap(d=>c.plans('food',plusDays(d,-7)));
   if(!previous.length)throw Error('No meals in the previous week.');
   if(confirm('Copy '+previous.length+' meals into this empty week?')){for(const r of previous)await c.save({id:newId(),kind:'food',entry_date:plusDays(r.entry_date,7),created_at:new Date().toISOString(),data:{...r.data,plan_status:'planned'}});c.render();c.message('Meals copied.')}break
  }}
  return true;
 }
 function input(e){
  const x=e.target;
  if(x.id==='ingredientLibrarySearch'){search=x.value;document.getElementById('ingredientResults').innerHTML=libraryResults()}
  if(x.id==='ingredientCategory'){category=x.value;document.getElementById('ingredientResults').innerHTML=libraryResults()}
  if(x.id==='recipeSearch'){recipeSearch=x.value;document.getElementById('recipeResults').innerHTML=recipeList()}
  if(x.id==='recipeIngredientSearch'){ingredientSearch=x.value;document.getElementById('recipeIngredientChoice').innerHTML='<option value="">Select ingredient</option>'+ingredientOptions(ingredientSearch)}
  if(draft&&x.dataset.rfield){draft[x.dataset.rfield]=x.type==='checkbox'?x.checked:x.value;updateRecipeSummary()}
  if(draft&&x.dataset.rqty!==undefined){draft.items[Number(x.dataset.rqty)].qty=x.value;updateRecipeSummary()}
  if(x.dataset.grocery!==undefined){if(x.checked)checked.add(Number(x.dataset.grocery));else checked.delete(Number(x.dataset.grocery))}
 }
 return {library,recipes,calendar,grocery,click,input,recipeAsCatalog,ingredientAsCatalog,breakfastBanner,breakfastSuggestion,clear:()=>{draft=null;checked.clear();search='';recipeSearch='';ingredientSearch=''}};
}
