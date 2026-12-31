// Show the library only to signed-in admins. The server enforces this too.
function deny(text){
  const gate=$('gate');gate.textContent=text+' ';
}
async function start(){
  const {data}=await sb.auth.getSession();
  const user=data.session&&data.session.user;
  if(!user||user.is_anonymous){$('libSignin').hidden=false;return deny('Sign in with your Spargles account.')}
  $('signOutBtn').hidden=false;
  const admin=must(await sb.from('admins').select('user_id').eq('user_id',user.id).maybeSingle());
  if(!admin){
    deny('This page is for administrators only.');
    const out=document.createElement('button');out.textContent='Sign out';out.onclick=signOut;$('gate').append(out);
    return;
  }
  ready=true;
  $('gate').hidden=true;$('app').hidden=false;$('headerActions').hidden=false;
  await refresh();
  await scanDuplicates();
}
async function signOut(){await sb.auth.signOut();location.reload()}
$('signOutBtn').onclick=signOut;
$('libSignin').onsubmit=async e=>{
  e.preventDefault();
  const form=e.target;$('libError').textContent='';
  try{
    const res=await sb.auth.signInWithPassword({email:$('libEmail').value.trim(),password:$('libPassword').value,options:{captchaToken:window.sparglesCaptcha.token(form)}});
    if(res.error)throw res.error;
    location.reload();
  }catch(err){$('libError').textContent=err.message||'Could not sign in.';window.sparglesCaptcha.reset(form)}
};
window.addEventListener('unhandledrejection',e=>{
  console.error(e.reason);
  $('storageStatus').textContent=`Something went wrong: ${(e.reason&&e.reason.message)||'please reload'}`;
});
start().catch(err=>{console.error(err);$('gate').textContent='Could not load the library. Reload to try again.'});
