/* Optional Supabase production adapter. Works in demo mode until config.js is filled. */
(async () => {
  const cfg = window.ERIC_MOTORS_CONFIG || {};
  const configured = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
  let client = null;
  if (configured) {
    try {
      const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
      client = createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    } catch (e) { console.error('Supabase failed to load', e); }
  }
  const api = {
    configured: Boolean(client), client,
    async session() { if (!client) return null; const { data } = await client.auth.getSession(); return data.session; },
    async signUp({ email, password, fullName, phone, country }) {
      if (!client) throw new Error('Supabase has not been configured yet.');
      const { data, error } = await client.auth.signUp({ email, password, options: { data: { full_name: fullName, phone, country } } });
      if (error) throw error; return data;
    },
    async signIn(email, password) { if (!client) throw new Error('Supabase has not been configured yet.'); const { data, error } = await client.auth.signInWithPassword({ email, password }); if (error) throw error; return data; },
    async signOut() { if (client) { const { error } = await client.auth.signOut(); if (error) throw error; } },
    async profile() { const s = await this.session(); if (!s) return null; const { data, error } = await client.from('profiles').select('*').eq('id', s.user.id).single(); if (error) throw error; return data; },
    async getListings() { if (!client) return null; const { data, error } = await client.from('listings').select('*').order('created_at', { ascending: false }).limit(100); if (error) throw error; return data; },
    async createListing(v) { const s = await this.session(); if (!s) throw new Error('Please sign in first.'); const p = await this.profile(); if (!['seller','admin'].includes(p.role)) throw new Error('Your account must be approved as a seller before posting listings.'); const priceText = String(v.price || '').trim(); const match = priceText.match(/^([0-9,]+(?:\.[0-9]{1,2})?)\s*(USD|RWF|CDF|KES|UGX|TZS|BIF|ZMW|ZAR|EUR)$/i); const row = { seller_id:s.user.id, title:v.title, category:v.type, make:v.make||'', model:v.model||'', year:v.year?Number(v.year):null, price:match?Number(match[1].replace(/,/g,'')):null, currency:match?match[2].toUpperCase():'USD', price_note:priceText&&!match?priceText:(match?'':'Request a quote'), location:v.location||'', description:v.description||'', seller_phone:v.phone||p.phone||'', image_urls:v.image?[v.image]:[], status:'pending' }; const { error } = await client.from('listings').insert(row); if (error) throw error; },
    async moderate(id, status) { const p = await this.profile(); if (p?.role !== 'admin') throw new Error('Admin permission required.'); const { error } = await client.from('listings').update({ status }).eq('id', id); if (error) throw error; },
    async deleteListing(id) { const p = await this.profile(); if (p?.role !== 'admin') throw new Error('Admin permission required.'); const { error } = await client.from('listings').delete().eq('id', id); if (error) throw error; }
  };
  window.EMBackend = api;
  document.dispatchEvent(new CustomEvent('em-backend-ready', { detail: { configured: api.configured } }));
})();
