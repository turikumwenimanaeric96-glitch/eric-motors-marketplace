(() => {
  const $ = id => document.getElementById(id);
  let mode = 'signin', backendReady = false, signedIn = null;
  const form = $('accountForm');
  if (!form) return;
  const show = (msg) => { const t=$('toast'); t.textContent=msg; t.classList.add('show'); setTimeout(()=>t.classList.remove('show'),4000); };
  const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function setMode(next) {
    mode=next; const signup=mode==='signup';
    $('accountTitle').textContent=signup?'Create account':'Sign in';
    $('accountSubmit').textContent=signup?'Create account':'Sign in';
    $('fullNameWrap').hidden=!signup; $('phoneWrap').hidden=!signup; $('countryWrap').hidden=!signup;
    $('accountHint').textContent=signup?'New accounts start as buyers. Seller posting is enabled after admin approval.':'Use your registered email and password.';
    $('accountSwitch').textContent=signup?'Already have an account? Sign in':'Create an account';
    form.elements.password.autocomplete=signup?'new-password':'current-password';
  }
  $('accountOpen').addEventListener('click',()=>{
    $('accountLogout').hidden=!signedIn;
    $('accountHint').textContent=signedIn?`Signed in${signedIn.email?` as ${signedIn.email}`:''}.`:(backendReady?'Your account works across devices.':'Demo mode: configure Supabase to activate shared accounts.');
    $('accountDialog').showModal();
  });
  $('accountSwitch').addEventListener('click',()=>setMode(mode==='signin'?'signup':'signin'));
  $('accountLogout').addEventListener('click',async()=>{try{await window.EMBackend.signOut();signedIn=null;show('You have signed out.');$('accountDialog').close();$('accountOpen').textContent='Sign in';}catch(e){show(e.message);}});
  form.addEventListener('submit',async e=>{
    e.preventDefault(); if(!backendReady){show('Supabase is not connected yet. Add the project URL and public anon key in config.js.');return;}
    const f=new FormData(form); try {
      if(mode==='signup'){
        const d=await window.EMBackend.signUp({email:f.get('email'),password:f.get('password'),fullName:f.get('fullName'),phone:f.get('phone'),country:f.get('country')});
        show(d.session?'Account created.':'Check your email to confirm your account.');
      } else {
        const d=await window.EMBackend.signIn(f.get('email'),f.get('password'));signedIn=d.user;$('accountOpen').textContent='My account';show('Signed in successfully.');$('accountDialog').close();
      }
    } catch(err){show(err.message||'Account request failed.');}
  });
  async function refreshLiveListings(){
    try {
      const rows=await window.EMBackend.getListings();
      const mapped=(rows||[]).filter(x=>x.status==='approved').map(x=>({id:x.id,type:x.category,title:x.title,make:x.make,model:x.model,year:x.year,location:x.location,description:x.description,price:x.price_note||(x.price?`${x.price} ${x.currency}`:'Request a quote'),phone:x.seller_phone,tag:x.category,icon:x.category==='part'?'⚙️':x.category==='machinery'?'🚜':'🚘',image:x.image_urls?.[0]||'',status:'approved'}));
      const grid=$('listingGrid');
      if(!mapped.length){grid.innerHTML='';$('emptyState').hidden=false;$('emptyState').textContent='No approved listings yet. Contact Eric Motors to request a vehicle or part.';return;}
      grid.innerHTML=mapped.map(x=>{
        const d=[x.make,x.model,x.year,x.location,x.description].filter(Boolean).join(' · ');
        const visual=x.image?`<img src="${esc(x.image)}" alt="${esc(x.title)}" loading="lazy" onerror="this.style.display='none'">`:`<span>${x.icon}</span>`;
        return `<article class="listing-card"><div class="listing-photo">${visual}</div><div class="listing-info"><small>${esc(x.type)}</small><h3>${esc(x.title)}</h3><p>${esc(d)}</p><div class="listing-bottom"><b>${esc(x.price)}</b><a href="https://wa.me/${(x.phone||'250785795988').replace(/\D/g,'')}?text=${encodeURIComponent('Hello, I am interested in '+x.title)}" target="_blank" rel="noopener">Enquire ↗</a></div></div></article>`;
      }).join('');$('emptyState').hidden=true;
    } catch(err){
      console.error('Marketplace sync failed:',err);
      $('listingGrid').innerHTML='';$('emptyState').hidden=false;$('emptyState').textContent='Marketplace data could not be loaded. Please try again later or contact Eric Motors.';
    }
  }
  document.addEventListener('em-backend-ready',async e=>{
    backendReady=e.detail.configured;
    if(!backendReady)return;
    // Do not leave local sample/demo listings visible when the real database is active.
    $('listingGrid').innerHTML='';$('emptyState').hidden=false;$('emptyState').textContent='Loading approved marketplace listings…';
    try{const s=await window.EMBackend.session();signedIn=s?.user||null;if(signedIn)$('accountOpen').textContent='My account';}catch(err){console.warn(err);}
    await refreshLiveListings();
  });
  // Live listing submissions replace the browser-only demo handler.
  $('listingForm').addEventListener('submit',async e=>{
    if(!backendReady)return;
    e.preventDefault();e.stopImmediatePropagation();
    try{const f=new FormData(e.currentTarget);await window.EMBackend.createListing(Object.fromEntries(f.entries()));e.currentTarget.reset();$('listingDialog').close();show('Listing submitted for admin review.');await refreshLiveListings();}
    catch(err){show(err.message||'Could not submit listing.');}
  },true);
  async function openLiveAdmin(){
    try{
      const p=await window.EMBackend.profile();
      if(p?.role!=='admin'){show('Admin access is restricted to the verified site administrator.');return;}
      const rows=await window.EMBackend.getListings();
      $('adminStats').innerHTML=`<div><b>${rows.length}</b><small>Total listings</small></div><div><b>${rows.filter(x=>x.status==='approved').length}</b><small>Approved</small></div><div><b>${rows.filter(x=>x.status==='pending').length}</b><small>Pending review</small></div>`;
      $('adminList').innerHTML=rows.map(x=>`<article class="admin-item"><div><b>${esc(x.title)}</b><small>${esc(x.location||'')} · ${esc(x.status)}</small></div><div class="admin-item-actions">${x.status==='pending'?`<button data-live-approve="${esc(x.id)}">Approve</button><button data-live-reject="${esc(x.id)}">Reject</button>`:''}<button class="danger" data-live-delete="${esc(x.id)}">Delete</button></div></article>`).join('')||'<p>No listings yet.</p>';
      $('adminList').onclick=async ev=>{const b=ev.target.closest('button');if(!b)return;try{if(b.dataset.liveApprove)await window.EMBackend.moderate(b.dataset.liveApprove,'approved');else if(b.dataset.liveReject)await window.EMBackend.moderate(b.dataset.liveReject,'rejected');else if(b.dataset.liveDelete&&confirm('Delete this listing permanently?'))await window.EMBackend.deleteListing(b.dataset.liveDelete);await refreshLiveListings();await openLiveAdmin();show('Listing updated.');}catch(err){show(err.message||'Moderation failed.');}};
      $('adminDialog').showModal();
    }catch(err){show(err.message||'Please sign in with the admin account.');}
  }
  // Capture phase prevents the demo admin panel from opening in production mode.
  $('adminOpen').addEventListener('click',e=>{if(!backendReady)return;e.preventDefault();e.stopImmediatePropagation();openLiveAdmin();},true);
  setMode('signin');
})();
