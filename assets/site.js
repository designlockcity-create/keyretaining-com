(function(){
  const P = window.KR_PRODUCTS, COLORS = window.KR_COLORS;
  const byId = Object.fromEntries(P.map(p=>[String(p.id),p]));
  const UTM = 'utm_source=keyretaining.com&utm_medium=referral';
  const $ = (s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const money = n => '$' + Number(n).toFixed(2);
  const esc = s => String(s==null?'':s).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const KEY_ABBR = {'Keyed Different':'KD','Keyed Alike':'KA','Master Keyed':'MK'};

  function imgFor(p,color){ return p.images[color] || p.images['_'] || Object.values(p.images)[0]; }
  function findVariant(p, st){
    return p.variants.find(v => (!p.colors.length || v.color===st.color) && (!st.keying || v.keying===st.keying) && (!st.shackle || !v.shackle || v.shackle===st.shackle));
  }
  function fallbackHref(v){ return `https://lockcity.com/cart/${v.id}:1?attributes[source]=keyretaining.com&${UTM}`; }
  function productHref(p){ return p.url + '?' + UTM; }

  function cardHTML(p, style){
    const st = {color: p.colors[0] || null, keying: p.keyings.includes('Keyed Different') ? 'Keyed Different' : p.keyings[0], shackle: p.shackles[0] || null};
    const v = findVariant(p, st) || p.variants[0];
    const swatches = p.colors.length ? `<div class="swatches" role="group" aria-label="Color">${p.colors.map((c,i)=>`<button type="button" class="sw${i===0?' on':''}" data-color="${esc(c)}" title="${esc(c)}" aria-label="${esc(c)}" aria-pressed="${i===0}" style="--sw:${COLORS[c]||'#ccc'}"></button>`).join('')}</div><div class="swatch-name">${esc(st.color)}</div>` : '';
    const keySel = p.keyings.length>1 ? `<label class="opt"><span>Keying</span><select data-opt="keying">${p.keyings.map(k=>`<option${k===st.keying?' selected':''}>${esc(k)}</option>`).join('')}</select></label>` : `<div class="opt static"><span>Keying</span><b>${esc(st.keying||'')}</b></div>`;
    const shSel = p.shackles.length>1 ? `<label class="opt"><span>Shackle</span><select data-opt="shackle">${p.shackles.map(s=>`<option>${esc(s)}</option>`).join('')}</select></label>` : (p.shackles.length===1 ? `<div class="opt static"><span>Shackle</span><b>${esc(p.shackles[0])}</b></div>` : '');
    const priceRange = p.min===p.max ? money(p.min) : `${money(p.min)} – ${money(p.max)}`;
    return `<article class="pcard pcard-${style}" data-pid="${p.id}" data-brand="${esc(p.vendor)}" data-body="${esc(p.body)}" data-use="${esc(p.use)}" data-keyings="${esc(p.keyings.join('|'))}" data-shackles="${esc(p.shackles.join('|'))}" data-min="${p.min}">
      <a class="pcard-img" href="${esc(productHref(p))}" target="_blank" rel="noopener noreferrer" aria-label="View ${esc(p.title)} at lockcity.com"><img src="${esc(imgFor(p, st.color))}" alt="${esc(p.title)}" loading="lazy" width="300" height="300"><span class="kr-badge">Key retaining</span></a>
      <div class="pcard-body">
        <div class="pcard-brand">${esc(p.vendor)} &middot; ${esc(p.body)}</div>
        <h3 class="pcard-title"><a href="${esc(productHref(p))}" target="_blank" rel="noopener noreferrer">${esc(p.title)}</a></h3>
        <ul class="pcard-specs"><li>${esc(p.width)} body</li><li>${esc(p.shackleMat)}</li>${p.shackles.length?`<li>${esc(p.shackles.join(' or '))} shackle</li>`:''}<li>${p.variants.length} option${p.variants.length>1?'s':''}</li></ul>
        ${swatches}
        <div class="opts">${keySel}${shSel}</div>
        <div class="pcard-buy">
          <div class="price"><span class="price-now">${money(v.price)}</span><span class="price-range">${p.min===p.max?'':'from ' + priceRange.split(' – ')[0]}</span><span class="sku"></span></div>
          <div class="buy-actions"><label class="qty"><span class="vh">Quantity</span><input type="number" min="1" max="999" value="1" inputmode="numeric"></label><button type="button" class="add-btn">Add to cart</button></div>
        </div>
        <a class="fallback" href="${esc(fallbackHref(v))}" target="_blank" rel="nofollow noopener noreferrer">Or add this option directly at lockcity.com</a>
      </div>
    </article>`;
  }

  function initCard(card){
    const p = byId[card.dataset.pid];
    const st = {color: p.colors[0] || null, keying: p.keyings.includes('Keyed Different') ? 'Keyed Different' : p.keyings[0], shackle: p.shackles[0] || null};
    const sync = ()=>{
      const v = findVariant(p, st) || p.variants[0];
      $('.price-now', card).textContent = money(v.price);
      $('.sku', card).textContent = v.sku ? 'SKU ' + v.sku : '';
      $('.pcard-img img', card).src = imgFor(p, st.color);
      const sn = $('.swatch-name', card); if (sn) sn.textContent = st.color;
      $('.fallback', card).href = fallbackHref(v);
      card._variant = v;
    };
    $$('.sw', card).forEach(b=>b.addEventListener('click', ()=>{
      $$('.sw', card).forEach(x=>{x.classList.remove('on'); x.setAttribute('aria-pressed','false');});
      b.classList.add('on'); b.setAttribute('aria-pressed','true'); st.color = b.dataset.color; sync();
    }));
    $$('select[data-opt]', card).forEach(s=>s.addEventListener('change', ()=>{ st[s.dataset.opt] = s.value; sync(); }));
    $('.add-btn', card).addEventListener('click', ()=>{
      const q = Math.max(1, parseInt($('.qty input', card).value, 10) || 1);
      addToCart(p, card._variant, st, q);
    });
    sync();
  }

  function renderCatalog(style){
    $$('[data-catalog]').forEach(root=>{
      const order = (root.dataset.order||'').split(',').filter(Boolean);
      let list = P.slice();
      if (order.length) list.sort((a,b)=>{const ia=order.indexOf(a.model), ib=order.indexOf(b.model); return (ia<0?99:ia)-(ib<0?99:ib);});
      root.innerHTML = list.map(p=>cardHTML(p, style)).join('');
      $$('.pcard', root).forEach(initCard);
    });
  }

  function initFilters(){
    $$('[data-filters]').forEach(fx=>{
      const target = $(fx.dataset.filters);
      const state = {};
      const apply = ()=>{
        let n = 0;
        $$('.pcard', target).forEach(card=>{
          let ok = true;
          for (const [k, vals] of Object.entries(state)){
            if (!vals.size) continue;
            let have;
            if (k==='keying') have = card.dataset.keyings.split('|');
            else if (k==='shackle') have = card.dataset.shackles.split('|').filter(Boolean);
            else have = [card.dataset[k]];
            if (![...vals].some(v=>have.includes(v))) ok = false;
          }
          card.hidden = !ok; if (ok) n++;
        });
        const rc = $(fx.dataset.count || '#resultCount'); if (rc) rc.textContent = n + (n===1 ? ' model' : ' models');
        const empty = $('.no-results', target.parentElement) || $('.no-results'); if (empty && empty.closest('section')===target.closest('section')) empty.hidden = n>0;
      };
      $$('[data-filter]', fx).forEach(el=>{
        const k = el.dataset.filter, v = el.dataset.val;
        const handler = ()=>{
          state[k] = state[k] || new Set();
          if (el.type === 'checkbox'){ el.checked ? state[k].add(v) : state[k].delete(v); }
          else {
            const on = !el.classList.contains('on');
            if (el.dataset.single !== undefined){ $$('[data-filter="'+k+'"]', fx).forEach(x=>{x.classList.remove('on'); x.setAttribute('aria-pressed','false');}); state[k].clear(); }
            if (on){ el.classList.add('on'); el.setAttribute('aria-pressed','true'); state[k].add(v);} else { el.classList.remove('on'); el.setAttribute('aria-pressed','false'); state[k].delete(v);}
          }
          apply();
        };
        el.addEventListener(el.type==='checkbox' ? 'change' : 'click', handler);
      });
      $$('[data-reset]', fx).forEach(b=>b.addEventListener('click', ()=>{
        Object.values(state).forEach(s=>s.clear());
        $$('[data-filter]', fx).forEach(el=>{ el.classList.remove('on'); if (el.type==='checkbox') el.checked=false; el.setAttribute && el.setAttribute('aria-pressed','false'); });
        apply();
      }));
      const sort = $('[data-sort]', fx) || (fx.dataset.sortSel && $(fx.dataset.sortSel));
      if (sort) sort.addEventListener('change', ()=>{
        const cards = $$('.pcard', target);
        const val = sort.value;
        cards.sort((a,b)=> val==='price-asc' ? a.dataset.min-b.dataset.min : val==='price-desc' ? b.dataset.min-a.dataset.min : 0);
        cards.forEach(c=>target.appendChild(c));
      });
      apply();
    });
  }

  let cart = [];
  try { cart = JSON.parse(localStorage.getItem('kr-cart') || '[]'); } catch(e){ cart = []; }
  const save = ()=>{ try { localStorage.setItem('kr-cart', JSON.stringify(cart)); } catch(e){} };
  function checkoutHref(){
    if (!cart.length) return 'https://lockcity.com/cart?attributes[source]=keyretaining.com&' + UTM;
    return 'https://lockcity.com/cart/' + cart.map(i=>`${i.id}:${i.qty}`).join(',') + '?attributes[source]=keyretaining.com&' + UTM;
  }
  function renderCart(){
    const box = $('#cartItems'); const count = cart.reduce((s,i)=>s+i.qty,0);
    $$('.cart-toggle .cnt').forEach(c=>c.textContent = count);
    if (!cart.length){ box.innerHTML = '<p class="empty">Your cart is empty.<br>Choose a lock and select Add to cart.</p>'; }
    else box.innerHTML = cart.map((i,ix)=>`<div class="ci" data-ix="${ix}"><img src="${esc(i.img)}" alt=""><div><div class="t">${esc(i.short)}</div><div class="o">${esc([i.color, i.keying, i.shackle ? i.shackle + ' shackle' : ''].filter(Boolean).join(' · '))}${i.sku ? '<br>SKU ' + esc(i.sku) : ''}</div><div class="q"><button type="button" data-d="-1" aria-label="Decrease quantity">−</button><span>${i.qty}</span><button type="button" data-d="1" aria-label="Increase quantity">+</button></div><button type="button" class="rm">Remove</button></div><div class="p">${money(i.price * i.qty)}</div></div>`).join('');
    $('#cartSubtotal').textContent = money(cart.reduce((s,i)=>s + i.price*i.qty, 0));
    const co = $('#checkoutBtn'); co.href = checkoutHref(); co.setAttribute('aria-disabled', cart.length ? 'false' : 'true');
    save();
  }
  let toastT;
  function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(toastT); toastT=setTimeout(()=>t.classList.remove('show'), 1800); }
  function addToCart(p, v, st, q){
    const ex = cart.find(i=>i.id===v.id);
    if (ex) ex.qty += q; else cart.push({id: v.id, qty: q, price: Number(v.price), short: p.short, color: st.color, keying: v.keying, shackle: v.shackle, sku: v.sku, img: imgFor(p, st.color)});
    renderCart(); toast('Added to cart'); openDrawer();
  }
  function openDrawer(){ document.body.classList.add('drawer-open'); $('#cartDrawer').setAttribute('aria-hidden','false'); }
  function closeDrawer(){ document.body.classList.remove('drawer-open'); $('#cartDrawer').setAttribute('aria-hidden','true'); }
  $$('.cart-toggle').forEach(b=>b.addEventListener('click', openDrawer));
  $('#cartClose').addEventListener('click', closeDrawer);
  $('#drawerBackdrop').addEventListener('click', closeDrawer);
  document.addEventListener('keydown', e=>{ if (e.key==='Escape') closeDrawer(); });
  $('#cartItems').addEventListener('click', e=>{
    const row = e.target.closest('.ci'); if (!row) return; const ix = +row.dataset.ix;
    if (e.target.dataset.d){ cart[ix].qty += +e.target.dataset.d; if (cart[ix].qty < 1) cart.splice(ix,1); }
    else if (e.target.classList.contains('rm')) cart.splice(ix,1);
    else return;
    renderCart();
  });

  $$('[data-nav-toggle]').forEach(b=>b.addEventListener('click', ()=>{ const n=$(b.dataset.navToggle); const open=n.classList.toggle('open'); b.setAttribute('aria-expanded', open); }));

  renderCatalog(document.body.dataset.cardStyle || 'a');
  initFilters();
  renderCart();
})();
