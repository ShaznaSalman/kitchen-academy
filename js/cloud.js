/* =========================================================
   CLOUD — the only code that talks to the backend (Supabase):
   signing in, saving and loading the journal, photos and share
   links. Everything here returns plain data or throws an Error.
   With no settings in config.js the app simply stays offline.
   ========================================================= */
const Cloud=(()=>{
  const C=typeof CLOUD_CONFIG!=='undefined'?CLOUD_CONFIG:{};
  const ready=!!(C.url&&C.anonKey&&typeof supabase!=='undefined'&&supabase.createClient);
  const BUCKET='photos',PAGE=500;
  let sb=null,user=null;const subs=new Set();

  function client(){
    if(!ready)throw Error('Cloud sync isn’t set up');
    /* pkce: sign-in links come back as ?code=…, which leaves the #/ routes alone */
    return sb||(sb=supabase.createClient(C.url,C.anonKey,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'kitchenAcademyAuth'}}))}
  /* turn a Supabase {data,error} answer into data, or a thrown Error */
  function ok({data,error}){if(error)throw Object.assign(Error(error.message||'The cloud didn’t answer'),{code:error.code,status:error.status||error.statusCode});return data}
  const me=()=>{if(!user)throw Object.assign(Error('not signed in'),{status:401});return user.id};
  /* the page to come back to after a sign-in link (none when opened as a file) */
  const backTo=()=>/^https?:$/.test(location.protocol)?location.origin+location.pathname:undefined;

  async function init(){
    if(!ready)return null;const c=client();
    c.auth.onAuthStateChange((ev,session)=>{const u=session?.user||null,changed=(u&&u.id)!==(user&&user.id);user=u;
      /* run listeners outside the auth callback, as Supabase recommends */
      if(changed)setTimeout(()=>subs.forEach(f=>f(user,ev)),0)});
    const back=new URLSearchParams(location.search),fromLink=back.has('code')||back.has('error')||back.has('error_description');
    const{data,error}=await c.auth.getSession();user=data.session?.user||null;
    if(fromLink)history.replaceState(null,'',location.pathname+location.hash);
    /* a sign-in link that didn't work: say so instead of quietly showing the page signed out */
    if(fromLink&&!user){const why=back.get('error_description')||error?.message||'';
      throw Error('That sign-in link didn’t work'+(why?` (${why.replace(/\+/g,' ').slice(0,120)})`:'')+'. Links only work in the browser you asked from and only once — sign in again and type the 6-digit code from the email instead.')}
    return user}

  return{
    ready,google:ready&&!!C.google,siteUrl:C.siteUrl||'',
    get user(){return user},
    onUser:f=>subs.add(f),
    init,

    /* ---------- signing in: a 6-digit code (or link) by email, or Google ---------- */
    sendCode:async email=>ok(await client().auth.signInWithOtp({email,options:{shouldCreateUser:true,emailRedirectTo:backTo()}})),
    verifyCode:async(email,token)=>ok(await client().auth.verifyOtp({email,token,type:'email'})),
    googleSignIn:async()=>ok(await client().auth.signInWithOAuth({provider:'google',options:{redirectTo:backTo()}})),
    signOut:async()=>ok(await client().auth.signOut({scope:'local'})),

    /* ---------- recipes: one row each, pulled in pages, pushed in batches ---------- */
    async pullRecipes(since){const out=[];for(let from=0;;from+=PAGE){
        let q=client().from('recipes').select('id,data,deleted,client_updated_at,updated_at').eq('user_id',me());
        if(since)q=q.gt('updated_at',since);
        const rows=ok(await q.order('updated_at',{ascending:true}).order('id',{ascending:true}).range(from,from+PAGE-1));
        out.push(...rows);if(rows.length<PAGE)return out}},
    async countRecipes(){const{count,error}=await client().from('recipes').select('id',{count:'exact',head:true}).eq('user_id',me()).eq('deleted',false);ok({error});return count||0},
    pushRecipes:async rows=>ok(await client().rpc('sync_push_recipes',{p_rows:rows})),

    /* ---------- the journal: one row, saved only over the version last seen ---------- */
    pullJournal:async()=>ok(await client().from('journals').select('data,updated_at').eq('user_id',me()).maybeSingle()),
    pushJournal:async(data,base)=>(ok(await client().rpc('sync_push_journal',{p_data:data,p_base:base||null}))||[])[0],

    /* ---------- photos: private files in photos/<user id>/<ref> ---------- */
    uploadPhoto:async(ref,blob)=>ok(await client().storage.from(BUCKET).upload(`${me()}/${ref}`,blob,{contentType:blob.type||'image/jpeg',upsert:true,cacheControl:'31536000'})),
    downloadPhoto:async ref=>ok(await client().storage.from(BUCKET).download(`${me()}/${ref}`)),
    async listPhotos(){const out=[];for(let offset=0;;offset+=1000){
        const rows=ok(await client().storage.from(BUCKET).list(me(),{limit:1000,offset,sortBy:{column:'name',order:'asc'}}));
        out.push(...rows.filter(r=>r.id));if(rows.length<1000)return out}},
    async removePhotos(refs){for(let i=0;i<refs.length;i+=100)ok(await client().storage.from(BUCKET).remove(refs.slice(i,i+100).map(r=>`${me()}/${r}`)))},

    /* ---------- content the owner edits in the dashboard (anyone may read it) ---------- */
    async content(){/* every content table, in the order the owner set */
      const T={seasons:['seasons','sort,id'],dates:['season_dates','priority,id'],recipes:['library_recipes','sort,id'],gear:['appliance_guides','sort,id'],prices:['ingredient_prices','sort,id'],markets:['market_prices','price_id,market,source'],swaps:['swaps','sort,id'],lessons:['lessons','sort,id'],
        badges:['badges','sort,id'],cuisines:['cuisines','sort,name'],units:['units','sort,id'],densities:['ingredient_densities','sort,ingredient'],staples:['pantry_staples','sort,name'],
        groups:['sticker_groups','sort,id'],options:['style_options','kind,sort,id'],settings:['app_settings','key']};
      const get=([t,o])=>o.split(',').reduce((q,c)=>q.order(c,{ascending:true}),client().from(t).select('*')).then(ok);
      const keys=Object.keys(T),res=await Promise.allSettled(keys.map(k=>get(T[k])));
      if(res.every(r=>r.status==='rejected'))throw res[0].reason;/* offline or not set up: keep what we have */
      return Object.fromEntries(keys.map((k,i)=>[k,res[i].status==='fulfilled'?res[i].value:null]))},/* a table that isn't there yet keeps the built-in copy */

    /* ---------- share links ---------- */
    createShare:async(recipeId,snapshot)=>ok(await client().from('shares').insert({recipe_id:recipeId,snapshot}).select('slug').single()).slug,
    myShares:async()=>ok(await client().from('shares').select('slug,recipe_id,created_at,name:snapshot->>name').eq('user_id',me()).order('created_at',{ascending:false})),
    deleteShare:async slug=>ok(await client().from('shares').delete().eq('slug',slug).eq('user_id',me())),
    getShare:async slug=>ok(await client().rpc('get_shared_recipe',{p_slug:slug})),

    /* ---------- sharing with everyone in the app ---------- */
    myName:async()=>ok(await client().from('profiles').select('display_name').eq('user_id',me()).maybeSingle())?.display_name||'',
    async setName(name){const id=me(),had=ok(await client().from('profiles').select('user_id').eq('user_id',id).maybeSingle());
      ok(had?await client().from('profiles').update({display_name:name}).eq('user_id',id):await client().from('profiles').insert({user_id:id,display_name:name}))},
    community:async()=>ok(await client().from('community_recipes')
      .select('id,user_id,recipe_id,updated_at,name:snapshot->>name,art:snapshot->>art,cat:snapshot->>cat,cuisine:snapshot->>cuisine,time:snapshot->>time,profiles(display_name)')
      .eq('hidden',false).order('updated_at',{ascending:false}).limit(300)),
    communityRecipe:async id=>ok(await client().from('community_recipes').select('id,user_id,recipe_id,snapshot,created_at,updated_at,hidden,profiles(display_name)').eq('id',id).maybeSingle()),
    myCommunity:async()=>ok(await client().from('community_recipes').select('id,recipe_id,updated_at,hidden,name:snapshot->>name').eq('user_id',me()).order('updated_at',{ascending:false})),
    async publish(recipeId,snapshot){const id=me(),had=ok(await client().from('community_recipes').select('id').eq('user_id',id).eq('recipe_id',recipeId).maybeSingle());
      if(had){ok(await client().from('community_recipes').update({snapshot}).eq('id',had.id));return had.id}
      return ok(await client().from('community_recipes').insert({user_id:id,recipe_id:recipeId,snapshot}).select('id').single()).id},
    unpublish:async id=>ok(await client().from('community_recipes').delete().eq('id',id).eq('user_id',me())),

    /* ---------- visits, messages, reports and the admin panel: functions the database checks ---------- */
    rpc:async(name,args)=>ok(await client().rpc(name,args)),
    notice:async()=>ok(await client().from('app_notices').select('id,body').order('id',{ascending:false}).limit(1))[0]||null,

    /* ---------- the family cookbook (every change goes through a checked function) ---------- */
    async famGroup(uid){const m=ok(await client().from('family_members').select('group_id').eq('user_id',uid).maybeSingle());if(!m)return null;
      const[g,p]=await Promise.all([client().from('family_groups').select('id,name,invite_code').eq('id',m.group_id).single(),client().from('family_members').select('user_id,name,owner').eq('group_id',m.group_id).order('joined_at')]);return{...ok(g),people:ok(p)}},
    famPull:async(g,rev)=>ok(await client().from('family_recipes').select('*').eq('group_id',g).gt('rev',rev).order('rev').limit(200)),
    famSave:async(id,data,base)=>ok(await client().rpc('family_save',{p_id:id,p_data:data,p_base:base})),
    famRemove:async id=>ok(await client().rpc('family_remove',{p_id:id})),
    famHistory:async(g,id)=>ok(await client().from('family_history').select('version,data,saved_name,saved_at').eq('group_id',g).eq('recipe_id',id).order('version',{ascending:false})),
    famCreate:async(name,me)=>ok(await client().rpc('family_create',{p_name:name,p_me:me})),
    famJoin:async(code,me)=>ok(await client().rpc('family_join',{p_code:code,p_me:me})),
    famLeave:async()=>ok(await client().rpc('family_leave')),
    famNewCode:async()=>ok(await client().rpc('family_new_code')),
    famKick:async uid=>ok(await client().rpc('family_remove_person',{p_user:uid})),
    famListen(g,f){const ch=client().channel('family-'+g).on('postgres_changes',{event:'*',schema:'public',table:'family_recipes',filter:'group_id=eq.'+g},f).subscribe();return()=>client().removeChannel(ch)},

    /* ---------- leaving: photos first (storage can’t be emptied from SQL), then the account ---------- */
    async deleteAccount(){const files=await this.listPhotos();if(files.length)await this.removePhotos(files.map(f=>f.name));
      ok(await client().rpc('delete_my_account'));try{await client().auth.signOut({scope:'local'})}catch(e){}user=null;subs.forEach(f=>f(null,'SIGNED_OUT'))}
  }})();
