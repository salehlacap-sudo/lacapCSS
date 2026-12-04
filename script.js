const $=s=>document.querySelector(s);
const peso=n=>'P'+n;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const slug=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');

function ph(label){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450"><rect width="100%" height="100%" fill="#ecdcc8"/><text x="50%" y="50%" fill="#6b4630" font-family="sans-serif" font-size="26" text-anchor="middle">${esc(label)}</text></svg>`;
  return 'data:image/svg+xml,'+encodeURIComponent(svg);
}

const O=(n,p)=>[n,p];
const MENU={
  Coffee:[
    {name:'Hot Coffee',tag:'Regular',sizes:[O('12oz',49),O('16oz',59)],items:['Café Filipino (Black Coffee)','Spanish Latte','Café Mocha','Caramel Macchiato','Hot Choco']},
    {name:'Cold Coffee',tag:'Regular',sizes:[O('16oz',49),O('22oz',59)],items:['Iced Coffee (Black Coffee)','Iced Café Latte','Iced Mocha','Iced Café Caramel','Iced Choco']},
    {name:'Grainsmart Rice Coffee (Hot)',tag:'Premium',note:'Sweetened by stevia',sizes:[O('12oz',99),O('16oz',109)],items:['Café Filipino (Black Coffee)','Toffee Caramel','Cappuccino','Barley Matcha Latte','Chocolate']}
  ],
  Frappe:[
    {name:'Cream-Based Frappe',tag:'Regular',sizes:[O('16oz',59)],items:['Taro','Strawberry','Cheesecake','Java Chip',"Cookies N' Cream"]},
    {name:'Coffee-Based Frappe',tag:'Regular',sizes:[O('22oz',69)],items:['Vanilla Coffee','Mocha','Caramel Macchiato']},
    {name:'Vita Frappe',tag:'Premium',note:'Sweetened by stevia',sizes:[O('16oz',99)],items:['Barley Matcha',"Cookies N' Cream",'Java Chip Chocolate','Strawberry','Mocha (Coffee Based)']}
  ],
  'Milk Tea':[
    {name:'Milk Tea',tag:'Regular',sizes:[O('16oz',59),O('22oz',69)],items:['Caramel','Nutella','Cheesecake','Matcha','Okinawa']},
    {name:'Premium Milk Tea',tag:'Premium',note:'Sweetened by stevia',sizes:[O('16oz',99)],items:['White Rabbit','Tiger Sugar','Okinawa','Hokkaido','Taro','Brown Sugar']}
  ],
  Juice:[
    {name:'Fruit Juice',tag:'Regular',sizes:[O('16oz',29),O('22oz',39)],items:['Green Apple Kiwi','Honey Peach Mango','Passion Fruit Lychee','Berry Melon','Sweet Ube','Nectar Juice']},
    {name:'Shimmer Juice',tag:'Premium',note:'Sweetened by stevia',sizes:[O('16oz',99)],items:['Cherry Lychee','Peach Lychee','Melon Lychee','Lemon','Cucumber','Strawberry Cherry']}
  ]
};





function renderMenu(cat){
  document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.cat===cat));
  $('#menuList').innerHTML=MENU[cat].map((g,gi)=>`
    <div class="group">
      <div class="group-head"><h3>${esc(g.name)}</h3><span class="tag ${g.tag==='Premium'?'premium':''}">${g.tag}</span>${g.note?`<span>${esc(g.note)}</span>`:''}</div>
      <div class="cards">${g.items.map((it,ii)=>`
        <article class="card">
<img class="thumb" src="images/${encodeURIComponent(it)}.jpg" data-alt="images/${encodeURIComponent(it)}.jpg" data-label="${esc(it)}" alt="${esc(it)}" loading="lazy">
          <div class="card-body"><h4>${esc(it)}</h4>
            <p>${esc(g.name)}${g.note?', '+esc(g.note.toLowerCase()):''}</p>
            <div class="card-foot">
              <select aria-label="Size for ${esc(it)}">${g.sizes.map((s,si)=>`<option value="${si}">${s[0]} - ${peso(s[1])}</option>`).join('')}</select>
              <button class="btn" data-add="${cat}|${gi}|${ii}">Add</button>
            </div>
          </div></article>`).join('')}
      </div>
    </div>`).join('');
}
$('#menuList').addEventListener('error',e=>{
  const img=e.target;
  if(img.tagName!=='IMG')return;
  if(!img.dataset.tried&&img.dataset.alt){img.dataset.tried='1';img.src=img.dataset.alt;}
  else{img.onerror=null;img.src=ph(img.dataset.label||'Photo');}
},true);

$('#tabs').innerHTML=Object.keys(MENU).map(c=>`<button role="tab" data-cat="${esc(c)}">${esc(c)}</button>`).join('');
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b)renderMenu(b.dataset.cat)});
renderMenu('Coffee');

const cart=new Map();
$('#menuList').addEventListener('click',e=>{
  const b=e.target.closest('[data-add]');if(!b)return;
  const [cat,gi,ii]=b.dataset.add.split('|');
  const g=MENU[cat][gi],name=g.items[ii],size=g.sizes[b.previousElementSibling.value];
  const key=`${name}|${g.name}|${size[0]}`;
  const row=cart.get(key)||{name,size:size[0],price:size[1],qty:0};
  row.qty++;cart.set(key,row);renderCart();
  b.textContent='Added';setTimeout(()=>b.textContent='Add',900);
});
function renderCart(){
  const rows=[...cart.entries()];
  $('#cartItems').innerHTML=rows.length?rows.map(([k,r])=>`
    <li><div><strong>${esc(r.name)}</strong><br><small>${r.size} - ${peso(r.price)} each</small></div>
    <strong>${peso(r.price*r.qty)}</strong>
    <div class="qty"><button data-q="${esc(k)}" data-d="-1" aria-label="Fewer">-</button><span>${r.qty}</span><button data-q="${esc(k)}" data-d="1" aria-label="More">+</button></div>
    <button class="rm" data-rm="${esc(k)}">Remove</button></li>`).join(''):'<li class="empty">Your order is empty. Add a drink from the menu.</li>';
  $('#total').textContent=peso(rows.reduce((s,[,r])=>s+r.price*r.qty,0));
  $('#cartCount').textContent=rows.reduce((s,[,r])=>s+r.qty,0);
}
$('#cartItems').addEventListener('click',e=>{
  const q=e.target.dataset.q,rm=e.target.dataset.rm;
  if(q){const r=cart.get(q);if(r){r.qty+=+e.target.dataset.d;if(r.qty<1)cart.delete(q)}}
  if(rm)cart.delete(rm);
  renderCart();
});
const toggleCart=open=>{$('#cart').classList.toggle('open',open);$('#scrim').classList.toggle('open',open);$('#cart').setAttribute('aria-hidden',String(!open));$('#note').textContent=''};
$('#openCart').onclick=()=>toggleCart(true);
$('#closeCart').onclick=$('#scrim').onclick=()=>toggleCart(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){toggleCart(false);$('#lb').classList.remove('open')}});
$('#checkout').onclick=()=>{
  $('#note').textContent=cart.size?'Thanks! Show this order at the counter, or message us to confirm. (Connect this button to your ordering system.)':'Add a drink first.';
};
renderCart();

$('#grid').innerHTML=Array.from({length:GALLERY},(_,i)=>`<button aria-label="Open photo ${i+1}"><img src="images/gallery-${i+1}.jpg" alt="GrainSmart Cafe photo ${i+1}" loading="lazy" onerror="this.onerror=null;this.src=ph('Photo ${i+1}')"></button>`).join('');
$('#grid').addEventListener('click',e=>{
  const img=e.target.closest('button')?.querySelector('img');if(!img)return;
  $('#lb img').src=img.src;$('#lb img').alt=img.alt;$('#lb').classList.add('open');
});
$('#lb').onclick=()=>$('#lb').classList.remove('open');

const burger=$('#burger'),links=$('#links');
burger.onclick=()=>{const o=links.classList.toggle('open');burger.setAttribute('aria-expanded',o)};
links.onclick=e=>{if(e.target.tagName==='A'){links.classList.remove('open');burger.setAttribute('aria-expanded',false)}};

$('#form').addEventListener('submit',e=>{
  e.preventDefault();
  const f=e.target;let ok=true;
  const rules={name:v=>v.trim().length>1||'Enter your name.',email:v=>/^\S+@\S+\.\S+$/.test(v)||'Enter a valid email like name@example.com.',msg:v=>v.trim().length>=10||'Write at least 10 characters.'};
  for(const k in rules){
    const el=f.elements[k],r=rules[k](el.value);
    el.classList.toggle('bad',r!==true);el.nextElementSibling.textContent=r===true?'':r;
    if(r!==true)ok=false;
  }
  $('#ok').textContent=ok?'Message sent. We will reply soon. (Connect to a form service to really send.)':'';
  if(ok)f.reset();
});

const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.1});
document.querySelectorAll('.section').forEach(s=>{s.classList.add('reveal');io.observe(s)});