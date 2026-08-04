const baseJobs = [
  {id:1,title:'რესტორნის მენეჯერი',company:'Old Boulevard',category:'რესტორნები',type:'სრული განაკვეთი',location:'ბათუმი',salary:2400,date:'დღეს',logo:'OB'},
  {id:2,title:'Front Desk Agent',company:'Courtyard Batumi',category:'სასტუმროები',type:'სრული განაკვეთი',location:'ბათუმი',salary:1800,date:'დღეს',logo:'CB'},
  {id:3,title:'გაყიდვების კონსულტანტი',company:'Batumi Mall',category:'გაყიდვები',type:'სრული განაკვეთი',location:'ბათუმი',salary:1500,date:'1 დღის წინ',logo:'BM'},
  {id:4,title:'SMM მენეჯერი',company:'Black Sea Digital',category:'ტექნოლოგიები',type:'დისტანციური',location:'დისტანციური',salary:2200,date:'1 დღის წინ',logo:'BD'},
  {id:5,title:'ბარმენი',company:'Skyline Rooftop',category:'რესტორნები',type:'ნახევარი განაკვეთი',location:'ბათუმი',salary:1300,date:'2 დღის წინ',logo:'SR'},
  {id:6,title:'ოფისის ადმინისტრატორი',company:'Adjara Group',category:'ოფისი',type:'სრული განაკვეთი',location:'ბათუმი',salary:1700,date:'2 დღის წინ',logo:'AG'},
  {id:7,title:'მძღოლი',company:'Batumi Transfer',category:'ტრანსპორტი',type:'სრული განაკვეთი',location:'ხელვაჩაური',salary:1900,date:'3 დღის წინ',logo:'BT'},
  {id:8,title:'მზარეულის დამხმარე',company:'Seaside Kitchen',category:'რესტორნები',type:'სტაჟირება',location:'ქობულეთი',salary:1000,date:'3 დღის წინ',logo:'SK'}
];

const categories = [
  ['🏨','სასტუმროები'],['🍽️','რესტორნები'],['🛍️','გაყიდვები'],['💻','ტექნოლოგიები'],
  ['🏢','ოფისი'],['🚗','ტრანსპორტი'],['🎓','განათლება'],['🧹','დასუფთავება']
];

let jobs = [...baseJobs];
let activeCategory = '';

const jobList = document.getElementById('jobList');
const emptyState = document.getElementById('emptyState');
const keywordInput = document.getElementById('keywordInput');
const locationInput = document.getElementById('locationInput');
const typeFilter = document.getElementById('typeFilter');
const sortFilter = document.getElementById('sortFilter');
const modal = document.getElementById('jobModal');
const toast = document.getElementById('toast');
const applyModal = document.getElementById('applyModal');

function renderCategories(){
  document.getElementById('categoryGrid').innerHTML = categories.map(([icon,name]) => {
    const count = jobs.filter(j => j.category === name).length;
    return `<button class="category-card" data-category="${name}"><span>${icon}</span><strong>${name}</strong><small>${count} ვაკანსია</small></button>`;
  }).join('');
}

function renderJobs(){
  const keyword = keywordInput.value.trim().toLowerCase();
  const location = locationInput.value;
  const type = typeFilter.value;
  let filtered = jobs.filter(job => {
    const text = `${job.title} ${job.company} ${job.category}`.toLowerCase();
    return (!keyword || text.includes(keyword)) && (!location || job.location === location) && (!type || job.type === type) && (!activeCategory || job.category === activeCategory);
  });
  if(sortFilter.value === 'salary-high') filtered.sort((a,b)=>b.salary-a.salary);
  if(sortFilter.value === 'salary-low') filtered.sort((a,b)=>a.salary-b.salary);
  jobList.innerHTML = filtered.map(job => `
    <article class="job-card">
      <div class="company-logo">${job.logo || job.company.slice(0,2).toUpperCase()}</div>
      <div>
        <span class="tag">${job.category}</span>
        <h3>${job.title}</h3>
        <div class="company">${job.company}</div>
        <div class="job-meta"><span>📍 ${job.location}</span><span>🕒 ${job.type}</span></div>
      </div>
      <div class="job-side"><span class="salary">₾${Number(job.salary).toLocaleString('ka-GE')}</span><small>${job.date}</small><br><button class="apply-btn" data-apply="${job.id}">განაცხადი</button></div>
    </article>`).join('');
  emptyState.hidden = filtered.length !== 0;
}

function showToast(message){
  toast.textContent = message; toast.classList.add('show');
  setTimeout(()=>toast.classList.remove('show'),2600);
}

function openModal(){modal.classList.add('open');modal.setAttribute('aria-hidden','false');document.body.style.overflow='hidden'}
function closeModal(){modal.classList.remove('open');modal.setAttribute('aria-hidden','true');document.body.style.overflow=''}
function openApply(job){
  document.getElementById('applyJobInput').value = `${job.title} — ${job.company}`;
  document.getElementById('applyJobName').textContent = `${job.title} — ${job.company}`;
  applyModal.classList.add('open'); applyModal.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden';
}
function closeApply(){applyModal.classList.remove('open');applyModal.setAttribute('aria-hidden','true');document.body.style.overflow=''}
function encodeForm(form){ return new URLSearchParams(new FormData(form)).toString(); }
async function submitNetlifyForm(form){
  const response = await fetch('/', {method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body:encodeForm(form)});
  if(!response.ok) throw new Error('Form submission failed');
}

document.getElementById('searchForm').addEventListener('submit',e=>{e.preventDefault();activeCategory='';renderJobs();document.getElementById('jobs').scrollIntoView({behavior:'smooth'})});
[keywordInput,locationInput,typeFilter,sortFilter].forEach(el=>el.addEventListener('input',renderJobs));

document.addEventListener('click',e=>{
  if(e.target.matches('[data-open-modal]')) openModal();
  if(e.target.matches('[data-close-modal]')) closeModal();
  if(e.target.matches('[data-close-apply]')) closeApply();
  if(e.target.matches('[data-category]')){activeCategory=e.target.dataset.category;renderJobs();document.getElementById('jobs').scrollIntoView({behavior:'smooth'});}
  if(e.target.matches('[data-tag]')){keywordInput.value=e.target.dataset.tag;activeCategory='';renderJobs();document.getElementById('jobs').scrollIntoView({behavior:'smooth'});}
  if(e.target.matches('[data-apply]')) { const job=jobs.find(j=>String(j.id)===String(e.target.dataset.apply)); if(job) openApply(job); }
});

document.getElementById('jobForm').addEventListener('submit', async e=>{
  e.preventDefault();
  const button=e.target.querySelector('button[type=submit]'); button.disabled=true; button.textContent='იგზავნება...';
  try{ await submitNetlifyForm(e.target); e.target.reset(); closeModal(); showToast('ვაკანსია გაიგზავნა შემოწმებისთვის!'); }
  catch(err){ showToast('გაგზავნა ვერ მოხერხდა. სცადეთ თავიდან.'); }
  finally{ button.disabled=false; button.textContent='ვაკანსიის გაგზავნა'; }
});

document.getElementById('applyForm').addEventListener('submit', async e=>{
  e.preventDefault();
  const button=e.target.querySelector('button[type=submit]'); button.disabled=true; button.textContent='იგზავნება...';
  try{ await submitNetlifyForm(e.target); e.target.reset(); closeApply(); showToast('განაცხადი წარმატებით გაიგზავნა!'); }
  catch(err){ showToast('გაგზავნა ვერ მოხერხდა. სცადეთ თავიდან.'); }
  finally{ button.disabled=false; button.textContent='განაცხადის გაგზავნა'; }
});

document.getElementById('newsletterForm').addEventListener('submit', async e=>{
  e.preventDefault();
  try{ await submitNetlifyForm(e.target); e.target.reset(); showToast('თქვენ წარმატებით გამოიწერეთ სიახლეები!'); }
  catch(err){ showToast('გამოწერა ვერ მოხერხდა. სცადეთ თავიდან.'); }
});
document.getElementById('menuBtn').addEventListener('click',()=>document.getElementById('nav').classList.toggle('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();closeApply();}});

renderCategories();renderJobs();
