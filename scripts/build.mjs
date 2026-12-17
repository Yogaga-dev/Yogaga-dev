import fs from 'node:fs/promises';
const p=JSON.parse(await fs.readFile(new URL('../profile.json',import.meta.url),'utf8'));
const root=new URL('../',import.meta.url);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
let data={sample:true,stats:{Commits:0,PRs:0,Issues:0,Stars:0,Repos:0},languages:[],days:[]};
if(process.argv.includes('--live')){
 const token=process.env.GH_TOKEN||process.env.GITHUB_TOKEN;
 if(!token)throw Error('GH_TOKEN or GITHUB_TOKEN is required for real data');
 const query=`query($login:String!){user(login:$login){repositories(first:100,ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false){nodes{stargazerCount languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name}}}}} contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar{weeks{contributionDays{date contributionCount}}}}}}`;
 const res=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:`Bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({query,variables:{login:p.username}})});
 const result=await res.json();if(!res.ok||result.errors)throw Error(JSON.stringify(result.errors||result));
 const u=result.data.user,c=u.contributionsCollection,repos=u.repositories.nodes;
 const lang={};for(const r of repos)for(const e of r.languages.edges)lang[e.node.name]=(lang[e.node.name]||0)+e.size;
 data={sample:false,updated:new Date().toISOString(),stats:{Commits:c.totalCommitContributions,PRs:c.totalPullRequestContributions,Issues:c.totalIssueContributions,Stars:repos.reduce((s,r)=>s+r.stargazerCount,0),Repos:repos.length},languages:Object.entries(lang).sort((a,b)=>b[1]-a[1]),days:c.contributionCalendar.weeks.flatMap(w=>w.contributionDays)};
 await fs.writeFile(new URL('data.json',root),JSON.stringify(data,null,2));
}else {try{data=JSON.parse(await fs.readFile(new URL('data.json',root),'utf8'))}catch{}}
const font={Y:['10001','10001','01010','00100','00100','00100','00100'],O:['01110','10001','10001','10001','10001','10001','01110'],U:['10001','10001','10001','10001','10001','10001','01110'],S:['01111','10000','10000','01110','00001','00001','11110'],E:['11111','10000','10000','11110','10000','10000','11111'],F:['11111','10000','10000','11110','10000','10000','10000'],G:['01111','10000','10000','10111','10001','10001','01110'],A:['01110','10001','10001','11111','10001','10001','10001'],' ':['000','000','000','000','000','000','000']};
let theme;
const text=(x,y,s,size=16,color=theme.fg)=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}">${esc(s)}</text>`;
const square=(x,y,color,delay=0,size=9)=>`<rect class="build" style="animation-delay:${delay.toFixed(2)}s" x="${x}" y="${y}" width="${size}" height="${size}" rx="2" fill="${color}"/>`;
function pixels(s,x,y,unit=7){let out='',off=0;for(const ch of s.toUpperCase()){const rows=font[ch]||font[' '];for(let r=0;r<7;r++)for(let c=0;c<rows[r].length;c++)out+=square(x+(off+c)*unit,y+r*unit,rows[r][c]==='1'?theme.accent:theme.grid,(off+c+r)*.015,unit-2);off+=rows[0].length+1}return out}
function card(id,title,height,body){return `<svg xmlns="http://www.w3.org/2000/svg" width="860" height="${height}" viewBox="0 0 860 ${height}" role="img" aria-labelledby="title"><title id="title">${esc(title)}</title><style>text{font-family:ui-monospace,SFMono-Regular,Consolas,monospace}.build{animation:build 12s infinite both;transform-box:fill-box;transform-origin:center}@keyframes build{0%,5%{opacity:0;transform:translateY(-16px) rotateY(70deg) scale(.4)}20%,78%{opacity:1;transform:none}90%,100%{opacity:0;transform:scale(.4)}}@media(prefers-reduced-motion:reduce){.build{animation:none}}</style><rect x="1" y="1" width="858" height="${height-2}" rx="18" fill="${theme.bg}" stroke="${theme.border}"/>${text(28,36,title.toUpperCase(),12,theme.muted)}${body}</svg>`}
await fs.mkdir(new URL('assets/',root),{recursive:true});
for(const mode of ['dark','light']){
 theme=mode==='dark'?{bg:'#090b10',fg:'#e6edf3',muted:'#8b949e',border:'#30363d',grid:'#21262d',accent:'#f85149'}:{bg:'#ffffff',fg:'#1f2328',muted:'#656d76',border:'#d0d7de',grid:'#ebedf0',accent:'#cf222e'};
 const cards={};
 const trail=[
 ['01 / FOUNDATION','Law studies · curiosity for technology','Learning, experimenting and solving everyday problems'],
 ['02 / FIRST PRODUCT','FlouSi · personal finance for Android','Expense tracking, budgets, goals and receipt scanning'],
 ['03 / EXPANDING','QR Scanner · a focused utility','Building simple tools with a clear purpose'],
 ['04 / NEXT CHAPTER','FYNEX · fitness and daily habits','Workouts, nutrition and consistency'],
 ['05 / KEEP BUILDING','AI tools · data analysis · mobile apps','From an idea to a working product']
 ];
 cards.journey=card('journey','My journey / learn → build → ship',470,
 '<path d="M48 66V420" stroke="'+theme.border+'" stroke-width="3"/>'+
 trail.map((a,i)=>square(40,68+i*78,theme.accent,i*.35,16)+text(78,78+i*78,a[0],11,theme.accent)+text(78,103+i*78,a[1],17)+text(78,125+i*78,a[2],12,theme.muted)).join(''));
 cards.exploring=card('exploring','Learning roadmap / languages to explore',165,
 ['Python','C','Go'].map((a,i)=>Array.from({length:12},(_,j)=>square(30+i*270+j*14,62,theme.grid,j*.04,10)).join('')+text(30+i*270,111,a,21)).join('')+text(30,143,'Exploration goals · not repository usage or proficiency scores',12,theme.muted));

 cards.header=card('header',p.name,240,pixels('YG',30,65,12)+pixels('YOUSSEF',230,65,11)+pixels('GAGA',230,145,6)+text(30,220,p.tagline,13));
 cards.about=card('about','About / commit log',240,`<path d="M38 64V205" stroke="${theme.accent}" stroke-width="2"/>`+p.about.map((s,i)=>square(32,60+i*43,theme.accent,i*.6,13)+text(62,72+i*43,s,16)).join(''));
 cards.stack=card('stack','My toolkit / mobile development',220,p.stack.map((s,i)=>{let x=30+(i%3)*275,y=60+Math.floor(i/3)*78;return Array.from({length:15},(_,j)=>square(x+(j%5)*11,y+Math.floor(j/5)*11,theme.accent,i*.2+j*.025,8)).join('')+text(x+66,y+23,s,18)}).join(''));
 cards.stats=card('stats','GitHub / '+(data.sample?'awaiting first sync':'last 12 months + public repos'),240,Object.entries(data.stats).map(([key,n],i)=>{let out='';for(let r=0;r<Math.min(9,Math.max(1,Math.ceil(Math.log2(n+1)))) ;r++)for(let c=0;c<6;c++)out+=square(30+i*165+c*12,167-r*12,n?theme.accent:theme.grid,(r+c)*.04);return out+text(30+i*165,195,n,23)+text(30+i*165,220,key,13)}).join(''));
 let total=data.languages.reduce((s,l)=>s+l[1],0),alloc=[];
 if(total){const raw=data.languages.map(([name,n])=>({name,n:100*n/total}));alloc=raw.map(a=>({name:a.name,count:Math.floor(a.n),rem:a.n%1}));let rest=100-alloc.reduce((s,a)=>s+a.count,0);for(const a of [...alloc].sort((a,b)=>b.rem-a.rem).slice(0,rest))a.count++}
 const colors=['#f85149','#db6d28','#d29922','#3fb950','#58a6ff','#bc8cff','#f778ba'];let cells=[],ci=0;alloc.forEach((a,j)=>{for(let n=0;n<a.count;n++)cells.push(colors[j%colors.length])});
 cards.languages=card('languages','Public code / 100 squares',210,Array.from({length:100},(_,i)=>square(30+(i%25)*15,65+Math.floor(i/25)*15,cells[i]||theme.grid,i*.012,11)).join('')+text(30,150,total?alloc.filter(a=>a.count).map((a,i)=>`${a.name} ${a.count}%`).join(' · '):'No public language data available yet',13)+text(30,180,'Measured by repository language bytes · private code excluded',12,theme.muted));
 let best=0,run=0,end=-1;data.days.forEach((d,i)=>{run=d.contributionCount?run+1:0;if(run>best){best=run;end=i}});
 cards.streak=card('streak','Keep building / animated square wall',210,Array.from({length:371},(_,i)=>square(30+Math.floor(i/7)*14,65+(i%7)*14,['#f85149','#da3633','#b62324','#ff7b72'][Math.floor(i/7)%4],Math.floor(i/7)*.035+(i%7)*.025,10)).join('')+text(30,190,'Decorative animation · real longest contribution streak: '+best+' days',13));
 p.projects.forEach((a,i)=>cards['project-'+i]=card('project-'+i,a.name,135,Array.from({length:14},(_,j)=>square(30+j*14,58,j<6?theme.accent:theme.grid,j*.07)).join('')+text(30,110,a.description,16)));
 cards.links=card('links','Find me',110,p.links.map((a,i)=>square(30+i*230,65,theme.accent,i*.3,12)+text(54+i*230,77,a.name,16)).join(''));
 cards.footer=card('footer','Build / ship / repeat',125,Array.from({length:40},(_,i)=>square(30+i*19,58,theme.accent,i*.06,13)).join('')+text(30,105,data.sample?'Ready for first GitHub sync':'Everything up-to-date · '+data.updated.slice(0,10),13));
 for(const [id,svg]of Object.entries(cards))await fs.writeFile(new URL(`assets/${id}-${mode}.svg`,root),svg);
}
const pic=(id,alt)=>`<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="assets/${id}-dark.svg">\n  <img src="assets/${id}-light.svg" width="860" alt="${esc(alt)}">\n</picture>`;
const toolkit = '[![Flutter, Dart, Firebase, HTML, CSS, JavaScript, Python, C, Go, Linux, Bash, Git, GitHub and VS Code](https://skillicons.dev/icons?i=flutter,dart,firebase,html,css,js,py,c,go,linux,bash,git,github,vscode&perline=7&theme=dark)](https://skillicons.dev)';
const projects = p.projects.slice(0, 3).map(({name, description, url}) => `- [**${name}**](${url}) — ${description}`).join('\n');
const readme = [
 '<!-- Generated by scripts/build.mjs. -->',
 pic('header', p.name + ' — Flutter and Android apps'),
 '## About me',
 'I’m Youssef Gaga, an independent developer from Morocco. I build Android apps with Flutter and Dart, including FlouSi for tracking expenses and FYNEX for fitness and daily habits.',
 '## Tech stack',
 toolkit,
 'Flutter, Dart and Firebase for mobile development. Exploring Python, C and Go.',
 '## Projects',
 projects,
 '<details>\n<summary>GitHub activity</summary>\n\n' + pic('stats', 'GitHub activity and public repository counts') + '\n\n' + pic('streak', 'Animated square wall and longest contribution streak') + '\n\n</details>',
 p.links.filter(a=>a.name==='Email').map(a=>`[Contact](${a.url})`).join(' · ')
].join('\n\n');
await fs.writeFile(new URL('README.md',root),readme);
await fs.writeFile(new URL('preview.html',root),`<!doctype html><meta charset="utf-8"><title>Youssef Gaga — Profile preview</title><style>body{margin:32px auto;max-width:860px;padding:16px;background:#010409;color:white;font-family:system-ui}img{width:100%;margin:7px 0}button{padding:12px;cursor:pointer}</style><button onclick="document.querySelectorAll('img').forEach(i=>i.src=i.src.includes('-dark')?i.src.replace('-dark','-light'):i.src.replace('-light','-dark'))">Switch dark / light</button>`+['header','about','journey','stack','exploring','stats','languages','streak',...p.projects.map((_,i)=>'project-'+i),'footer'].map(id=>`<img src="assets/${id}-dark.svg" alt="${id}">`).join(''));
console.log('Built dark and light SVG cards, README and preview.');
