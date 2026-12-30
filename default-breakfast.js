import {ingredients} from './ingredients.js';
import {recipeTotals} from './kitchen-model.js';
import {plusDays,weekDays,newId} from './model.js';
// Built-in optional recipe template, not a prescribed intake. Display is separate from saved records.
const definitions = [
  [
    "Vegetable poha + curd",
    "1 bowl poha + 1 small bowl curd",
    "Rinse poha. Sauté vegetables in oil, add poha and peanuts, cook and serve with curd.",
    [
      [
        "Poha (flattened rice)",
        "dry",
        50
      ],
      [
        "Onion / pyaz",
        "raw",
        30
      ],
      [
        "Carrot / gajar",
        "raw",
        40
      ],
      [
        "Green peas",
        "boiled",
        30
      ],
      [
        "Peanuts / groundnuts",
        "raw",
        7
      ],
      [
        "Groundnut oil",
        "plain",
        5
      ],
      [
        "Curd (dahi)",
        "plain",
        100
      ]
    ]
  ],
  [
    "Vegetable upma + milk",
    "1 bowl upma + 250 ml milk",
    "Roast suji, cook gently with vegetables and water, and serve with milk.",
    [
      [
        "Suji / rava",
        "dry",
        50
      ],
      [
        "Onion / pyaz",
        "raw",
        30
      ],
      [
        "Carrot / gajar",
        "raw",
        30
      ],
      [
        "Green peas",
        "boiled",
        30
      ],
      [
        "Groundnut oil",
        "plain",
        5
      ],
      [
        "Toned milk",
        "plain",
        250
      ]
    ]
  ],
  [
    "Overnight oats",
    "40 g oats + 200 ml milk + chia seeds + fruit",
    "Mix oats, milk and chia; refrigerate overnight. Add fruit before serving.",
    [
      [
        "Oats",
        "dry",
        40
      ],
      [
        "Toned milk",
        "plain",
        200
      ],
      [
        "Chia seeds",
        "dry",
        5
      ],
      [
        "Banana",
        "raw",
        80
      ]
    ]
  ],
  [
    "Muesli",
    "40 g unsweetened muesli + 200 ml milk + nuts",
    "Combine muesli, milk and nuts. Use actual muesli brand label for more accurate values.",
    [
      [
        "Muesli",
        "generic dry",
        40
      ],
      [
        "Toned milk",
        "plain",
        200
      ],
      [
        "Almonds / badam",
        "raw",
        10
      ]
    ]
  ],
  [
    "Besan chilla + curd",
    "2 medium chillas + curd",
    "Whisk besan with water and vegetables. Cook two chillas with oil and serve with curd.",
    [
      [
        "Besan (gram flour)",
        "dry",
        60
      ],
      [
        "Onion / pyaz",
        "raw",
        30
      ],
      [
        "Tomato",
        "raw",
        40
      ],
      [
        "Groundnut oil",
        "plain",
        5
      ],
      [
        "Curd (dahi)",
        "plain",
        100
      ]
    ]
  ],
  [
    "Moong dal chilla + mint chutney + curd",
    "2 medium chillas + mint chutney + curd",
    "Soak moong, drain and blend with water. Make two chillas and serve with chutney and curd.",
    [
      [
        "Moong dal (yellow)",
        "dry",
        60
      ],
      [
        "Onion / pyaz",
        "raw",
        30
      ],
      [
        "Groundnut oil",
        "plain",
        5
      ],
      [
        "Green chutney",
        "generic",
        15
      ],
      [
        "Curd (dahi)",
        "plain",
        100
      ]
    ]
  ],
  [
    "Paneer sandwich",
    "2 whole-wheat bread slices + 50–60 g paneer",
    "Fill bread with paneer and toast without added oil, or serve fresh.",
    [
      [
        "Whole wheat bread",
        "ready to eat",
        60
      ],
      [
        "Low-fat paneer",
        "generic",
        55
      ]
    ]
  ]
];
export const defaultBreakfasts=definitions.map(([name,portion,recipe_instructions,parts])=>{
 const recipe_items=parts.map(([name,state,qty])=>{
  const ingredient=ingredients.find(i=>i.name===name&&i.state===state);
  if(!ingredient)throw Error('Missing breakfast ingredient: '+name);
  return {...ingredient,qty};
 });
 return {name,meal:'Breakfast',portion,...recipeTotals(recipe_items),plan_status:'planned',recipe_items,recipe_instructions,recipe_servings:1,notes:'Built-in vegetarian breakfast. Generic ingredient estimates; portions and label values are editable.',template:'default-breakfast-v1'};
});
export const breakfastForDay=date=>defaultBreakfasts[(new Date(date+'T12:00:00Z').getUTCDay()+6)%7];
export const hasBreakfast=(rows,date)=>rows.some(r=>r.kind==='food'&&r.entry_date===date&&String(r.data?.meal||'').trim().toLowerCase()==='breakfast');
export const nextThreeWeeks=today=>Array.from({length:21},(_,i)=>plusDays(weekDays(today)[0],7+i));
export const breakfastCandidates=(dates,rows)=>[...new Set(dates)].filter(d=>!hasBreakfast(rows,d));
export function breakfastRecord(date,id=newId()){
 return {id,kind:'food',entry_date:date,created_at:new Date().toISOString(),data:structuredClone(breakfastForDay(date))};
}
// Deterministic cloud UUID scoped to owner and date prevents duplicate template inserts on two devices.
export async function breakfastCloudId(owner,date){
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('fittrack-default-breakfast-v1:'+owner+':'+date))).slice(0,16);
 bytes[6]=(bytes[6]&15)|80;bytes[8]=(bytes[8]&63)|128;
 const hex=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
 return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}
