import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { LogOut, Plus, Pencil, Eye, EyeOff, CalendarDays, Trash2, Bike, ShieldCheck, X, KeyRound } from 'lucide-react';


async function ownerAuth(method: 'GET'|'POST'|'DELETE', body?: object) { const r=await fetch('/api/owner-auth',{method,credentials:'same-origin',headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined}); const d=await r.json().catch(()=>({})); if(!r.ok) throw new Error(d.error||'Authentication failed'); return d; }

type Category = 'bike' | 'scooty';
type Vehicle = {
  id: string; name: string; category: Category; daily_rate: number;
  description: string; image_url: string | null; active: boolean;
};
type Block = { id: string; vehicle_id: string; start_date: string; end_date: string };

const blankVehicle = { name: '', category: 'bike' as Category, daily_rate: 500, description: '', image_url: '', active: true };
const field = 'w-full rounded-lg border border-white/15 bg-[#17221d] px-3 py-3 text-sm text-white outline-none focus:border-orange';

export default function OwnerPanel() {
  const [sessionReady, setSessionReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const isOwner = signedIn;
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [editing, setEditing] = useState<string | null>(null);
  const [form, setForm] = useState(blankVehicle);
  const [blockVehicle, setBlockVehicle] = useState('');
  const [blockStart, setBlockStart] = useState('');
  const [blockEnd, setBlockEnd] = useState('');

  async function loadData() {
    const r = await fetch('/api/owner-data', { credentials: 'same-origin' });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setError(d.error || 'Could not load owner data.'); return; }
    setVehicles((d.vehicles || []) as Vehicle[]);
    setBlocks((d.blocks || []) as Block[]);
  }

  useEffect(() => {
    ownerAuth('GET').then(() => setSignedIn(true)).catch(() => setSignedIn(false)).finally(() => setSessionReady(true));
  }, []);
  useEffect(() => { if (signedIn) void loadData(); }, [signedIn]);

  async function login(e: FormEvent) {
    e.preventDefault(); setBusy(true); setError('');
    try { await ownerAuth('POST', { password }); setSignedIn(true); setPassword(''); }
    catch (err) { setError(err instanceof Error ? err.message : 'Incorrect password.'); }
    finally { setBusy(false); }
  }
  async function logout() {
    try { await ownerAuth('DELETE'); } catch { /* lock locally */ }
    setSignedIn(false); setVehicles([]); setBlocks([]);
  }
  async function changePassword(e: FormEvent) {
    e.preventDefault(); setError('');
    if (newPassword.length < 12) { setError('Use at least 12 characters.'); return; }
    if (newPassword !== confirmPassword) { setError('Passwords do not match.'); return; }
    setBusy(true);
    try { const r=await fetch('/api/owner-password',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({newPassword})}); const d=await r.json().catch(()=>({})); if(!r.ok) throw new Error(d.error||'Could not change password'); setNotice('Password changed successfully.'); setNewPassword(''); setConfirmPassword(''); setChangingPassword(false); }
    catch(err) { setError(err instanceof Error ? err.message : 'Could not change password.'); }
    finally { setBusy(false); }
  }

  const activeCount = useMemo(() => vehicles.filter(v => v.active).length, [vehicles]);
  const unavailableCount = vehicles.length - activeCount;

  function startEdit(vehicle?: Vehicle) {
    if (vehicle) {
      setEditing(vehicle.id);
      setForm({ name: vehicle.name, category: vehicle.category, daily_rate: vehicle.daily_rate, description: vehicle.description, image_url: vehicle.image_url || '', active: vehicle.active });
    } else { setEditing('new'); setForm(blankVehicle); }
    setError('');
  }

  async function saveVehicle(e: FormEvent) {
    e.preventDefault();
    setBusy(true); setError('');
    const payload = { ...form, name: form.name.trim(), description: form.description.trim(), image_url: form.image_url.trim() || null, daily_rate: Number(form.daily_rate) };
    const response = await fetch('/api/owner-data', { method: editing === 'new' ? 'POST' : 'PATCH', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'vehicle', id: editing === 'new' ? undefined : editing, data: payload }) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) setError(result.error || 'Could not save vehicle.'); else { setEditing(null); await loadData(); }
    setBusy(false);
  }

  async function toggleActive(vehicle: Vehicle) {
    const response = await fetch('/api/owner-data', { method: 'PATCH', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'vehicle', id: vehicle.id, data: { active: !vehicle.active } }) });
    const result = await response.json().catch(() => ({})); if (!response.ok) setError(result.error || 'Could not update listing.'); else await loadData();
  }

  async function addBlock(e: FormEvent) {
    e.preventDefault();
    if (!blockVehicle || !blockStart || !blockEnd || blockEnd <= blockStart) {
      setError('Choose a vehicle and a valid date range. The end date must be after the start date.'); return;
    }
    setBusy(true); setError('');
    const response = await fetch('/api/owner-data', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'block', data: { vehicle_id: blockVehicle, start_date: blockStart, end_date: blockEnd } }) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) setError(result.error || 'Could not block dates.'); else { setBlockStart(''); setBlockEnd(''); await loadData(); }
    setBusy(false);
  }

  async function removeBlock(id: string) {
    const response = await fetch('/api/owner-data?id='+encodeURIComponent(id), { method: 'DELETE', credentials: 'same-origin' });
    const result = await response.json().catch(() => ({})); if (!response.ok) setError(result.error || 'Could not remove date block.'); else await loadData();
  }

  if (!sessionReady) return <div className="min-h-screen bg-[#101713] p-6 text-white">Loading owner panel…</div>;

  return <div className="min-h-screen bg-[#101713] text-[#f3eee2]">
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#101713]/95 px-4 py-4 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <a href="/" className="flex items-center gap-3"><img src="/logo.png" className="h-10 w-10 rounded-full" alt="EG Rentals"/><span className="font-display text-xl">EG RENTALS <small className="block font-sans text-[10px] tracking-[.2em] text-orange">OWNER PANEL</small></span></a>
        {signedIn && <div className="flex gap-2"><button onClick={()=>setChangingPassword(true)} className="flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm"><KeyRound size={16}/> Password</button><button onClick={() => void logout()} className="flex items-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-sm"><LogOut size={16}/> Logout</button></div>}
      </div>
    </header>
    <main className="mx-auto max-w-5xl space-y-6 px-4 py-7 pb-16">
      {!signedIn ? <section className="mx-auto mt-10 max-w-md rounded-2xl border border-white/10 bg-[#1a251f] p-6">
        <ShieldCheck className="mb-4 text-orange" size={30}/><h1 className="font-display text-3xl">Owner sign in</h1>
        <p className="mb-6 mt-2 text-sm text-white/60">Enter the shared owner password to continue.</p>
        <form onSubmit={login} className="space-y-3"><input className={field} type="password" autoComplete="current-password" placeholder="Owner password" value={password} onChange={e=>setPassword(e.target.value)} required/><button disabled={busy} className="w-full rounded-lg bg-orange px-4 py-3 font-bold text-[#101713]">{busy?'Checking…':'Unlock dashboard'}</button></form>
      </section> : !isOwner ? <section className="rounded-xl border border-white/10 bg-[#1a251f] p-5"><h1 className="font-display text-2xl">Access not authorised</h1><p className="mt-2 text-sm text-white/65">Your account is signed in, but it is not on the owner allowlist.</p></section> : <>
        <div><p className="text-xs font-bold uppercase tracking-[.2em] text-orange">EG Rentals</p><h1 className="mt-1 font-display text-4xl">Dashboard</h1><p className="mt-1 text-sm text-white/60">Manage your fleet and unavailable dates.</p></div>
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-white/10 bg-[#1a251f] p-4"><Bike className="mb-2 text-orange" size={20}/><p className="text-2xl font-bold">{vehicles.length}</p><p className="text-xs text-white/55">Total vehicles</p></div>
          <div className="rounded-xl border border-white/10 bg-[#1a251f] p-4"><Eye className="mb-2 text-green-400" size={20}/><p className="text-2xl font-bold">{activeCount}</p><p className="text-xs text-white/55">Listed</p></div>
          <div className="rounded-xl border border-white/10 bg-[#1a251f] p-4"><EyeOff className="mb-2 text-orange" size={20}/><p className="text-2xl font-bold">{unavailableCount}</p><p className="text-xs text-white/55">Hidden</p></div>
        </div>
        <section className="rounded-xl border border-white/10 bg-[#1a251f] p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-2xl">Vehicles</h2><button onClick={()=>startEdit()} className="flex items-center gap-2 rounded-lg bg-orange px-3 py-2 text-sm font-bold text-[#101713]"><Plus size={16}/> Add vehicle</button></div>
          <div className="space-y-3">{vehicles.map(v=><article key={v.id} className="flex items-center gap-3 rounded-lg border border-white/10 p-3">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-[#26352c]"><Bike size={22} className="text-orange"/></div>
            <div className="min-w-0 flex-1"><p className="truncate font-semibold">{v.name}</p><p className="text-xs text-white/55">{v.category} · ₹{v.daily_rate}/day · {v.active?'Listed':'Hidden'}</p></div>
            <button title="Edit" onClick={()=>startEdit(v)} className="rounded-lg p-2 text-white/70 hover:bg-white/10"><Pencil size={17}/></button>
            <button title={v.active?'Hide listing':'Show listing'} onClick={()=>void toggleActive(v)} className="rounded-lg p-2 text-white/70 hover:bg-white/10">{v.active?<EyeOff size={17}/>:<Eye size={17}/>}</button>
          </article>)}</div>
          {vehicles.length===0 && <p className="text-sm text-white/55">No vehicles yet. Add your first listing.</p>}
        </section>
        <section className="rounded-xl border border-white/10 bg-[#1a251f] p-4 sm:p-5">
          <h2 className="mb-4 flex items-center gap-2 font-display text-2xl"><CalendarDays className="text-orange"/> Block unavailable dates</h2>
          <form onSubmit={addBlock} className="grid gap-3 sm:grid-cols-4">
            <select className={field+' sm:col-span-2'} value={blockVehicle} onChange={e=>setBlockVehicle(e.target.value)} required><option value="">Select vehicle</option>{vehicles.map(v=><option key={v.id} value={v.id}>{v.name}</option>)}</select>
            <input className={field} type="date" value={blockStart} onChange={e=>setBlockStart(e.target.value)} required/>
            <input className={field} type="date" value={blockEnd} onChange={e=>setBlockEnd(e.target.value)} min={blockStart||undefined} required/>
            <button disabled={busy} className="rounded-lg bg-orange px-4 py-3 text-sm font-bold text-[#101713] sm:col-span-4">Block date range</button>
          </form>
          <div className="mt-5 space-y-2">{blocks.map(b=><div key={b.id} className="flex items-center gap-3 rounded-lg border border-white/10 p-3 text-sm"><div className="min-w-0 flex-1"><p className="font-semibold">{vehicles.find(v=>v.id===b.vehicle_id)?.name||'Vehicle'}</p><p className="text-xs text-white/55">{b.start_date} to {b.end_date} (end date not included)</p></div><button onClick={()=>void removeBlock(b.id)} className="rounded-lg p-2 text-white/60 hover:bg-white/10" title="Remove date block"><Trash2 size={17}/></button></div>)}</div>
          {blocks.length===0 && <p className="mt-4 text-sm text-white/55">No blocked dates.</p>}
        </section>
      </>}
      {notice && <p className="rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-300">{notice}</p>}
      {changingPassword && signedIn && <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4"><form onSubmit={changePassword} className="w-full max-w-md space-y-3 rounded-t-2xl border border-white/10 bg-[#1a251f] p-5 sm:rounded-2xl"><div className="flex items-center justify-between"><h2 className="font-display text-2xl">Change password</h2><button type="button" onClick={()=>setChangingPassword(false)}><X/></button></div><p className="text-sm text-white/60">Use at least 12 characters.</p><input className={field} type="password" placeholder="New password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} minLength={12} required/><input className={field} type="password" placeholder="Confirm new password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} minLength={12} required/><button disabled={busy} className="w-full rounded-lg bg-orange px-4 py-3 font-bold text-[#101713]">{busy?'Saving…':'Save password'}</button></form></div>}
      {error && <div role="alert" className="flex items-start justify-between gap-3 rounded-lg border border-orange/40 bg-orange/10 p-3 text-sm text-orange"><span>{error}</span><button onClick={()=>setError('')} aria-label="Dismiss"><X size={16}/></button></div>}
      {editing && isOwner && <div className="fixed inset-0 z-40 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4">
        <form onSubmit={saveVehicle} className="max-h-[92dvh] w-full max-w-lg space-y-3 overflow-y-auto rounded-t-2xl border border-white/10 bg-[#1a251f] p-5 sm:rounded-2xl">
          <div className="mb-2 flex items-center justify-between"><h2 className="font-display text-2xl">{editing==='new'?'Add vehicle':'Edit vehicle'}</h2><button type="button" onClick={()=>setEditing(null)}><X/></button></div>
          <label className="block text-xs text-white/60">Vehicle name<input className={field+' mt-1'} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required maxLength={80}/></label>
          <div className="grid grid-cols-2 gap-3"><label className="block text-xs text-white/60">Category<select className={field+' mt-1'} value={form.category} onChange={e=>setForm({...form,category:e.target.value as Category})}><option value="bike">Bike</option><option value="scooty">Scooty</option></select></label><label className="block text-xs text-white/60">Daily rate (₹)<input className={field+' mt-1'} type="number" min="1" step="1" value={form.daily_rate} onChange={e=>setForm({...form,daily_rate:Number(e.target.value)})} required/></label></div>
          <label className="block text-xs text-white/60">Description<textarea className={field+' mt-1'} rows={3} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} required maxLength={500}/></label>
          <label className="block text-xs text-white/60">Photo URL<input className={field+' mt-1'} type="url" value={form.image_url} onChange={e=>setForm({...form,image_url:e.target.value})} placeholder="https://…"/></label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.active} onChange={e=>setForm({...form,active:e.target.checked})}/> Show this vehicle on the website</label>
          <button disabled={busy} className="w-full rounded-lg bg-orange px-4 py-3 font-bold text-[#101713]">{busy?'Saving…':'Save vehicle'}</button>
        </form>
      </div>}
    </main>
  </div>;
}
