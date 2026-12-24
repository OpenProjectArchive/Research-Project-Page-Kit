type Repo={name:string;full_name:string;default_branch:string;html_url:string;owner:{login:string}};
export type GitHubUser={login:string;avatar_url:string;html_url:string};
export type Published={repo:Repo;url:string;status:string};
export function slug(title:string){return title.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,70)||'research-project'}
async function request<T>(token:string,path:string,method='GET',body?:unknown):Promise<T>{
 const r=await fetch('https://api.github.com'+path,{method,headers:{Accept:'application/vnd.github+json',Authorization:'Bearer '+token,'Content-Type':'application/json','X-GitHub-Api-Version':'2022-11-28'},body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(30000)});
 if(!r.ok){const error=await r.json().catch(()=>({}));throw Error('GitHub '+r.status+': '+(error.message||'Request failed'))}if(r.status===204)return undefined as T;return r.json()
}
export const getUser=(t:string)=>request<GitHubUser>(t,'/user');
function b64(s:string){const bytes=new TextEncoder().encode(s);let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(binary)}
export async function publishProject(token:string,name:string,html:string,progress:(s:string)=>void,onRepo:(repo:Repo)=>void,existing?:Repo):Promise<Published>{
 if(!/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/.test(name))throw Error('Use a repository name of 1–80 letters, numbers, dots, dashes or underscores.');
 if(new TextEncoder().encode(html).length>8_000_000)throw Error('Page exceeds 8 MB. Reduce embedded figure sizes.');
 let repo=existing;if(!repo){progress('Creating a new public repository');repo=await request<Repo>(token,'/user/repos','POST',{name,description:'Academic research project page',private:false,auto_init:true});onRepo(repo)}
 const path='/repos/'+encodeURIComponent(repo.owner.login)+'/'+encodeURIComponent(repo.name);
 progress('Uploading the standalone project page');
 let sha:string|undefined;
 if(existing){try{sha=(await request<{sha:string}>(token,path+'/contents/index.html?ref='+encodeURIComponent(repo.default_branch))).sha}catch(e){if(!(e instanceof Error)||!e.message.startsWith('GitHub 404:'))throw e}}
 await request(token,path+'/contents/index.html','PUT',{message:'Publish research project page',content:b64(html),branch:repo.default_branch,...(sha?{sha}:{})});
 progress('Enabling GitHub Pages');
 let site:{html_url:string;status:string;source?:{branch:string;path:string}};
 try{site=await request(token,path+'/pages')}catch(e){if(!(e instanceof Error)||!e.message.startsWith('GitHub 404:'))throw e;site=await request(token,path+'/pages','POST',{source:{branch:repo.default_branch,path:'/'}})}
 if(site.source&&(site.source.branch!==repo.default_branch||site.source.path!=='/'))throw Error('Pages is using a different publishing source. Change it in repository settings.');
 return {repo,url:site.html_url||'https://'+repo.owner.login+'.github.io/'+repo.name+'/',status:site.status||'queued'}
}
export async function getPagesStatus(token:string,repo:Repo){return request<{html_url:string;status:string}>(token,'/repos/'+encodeURIComponent(repo.owner.login)+'/'+encodeURIComponent(repo.name)+'/pages')}
