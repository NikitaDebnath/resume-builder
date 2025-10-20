// Utility to escape HTML
function escapeHtml(s) {
  return (s || '').toString()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// DOM Elements
const form = document.getElementById('resumeForm');
const nameIn = document.getElementById('name');
const emailIn = document.getElementById('email');
const phoneIn = document.getElementById('phone');
const summaryIn = document.getElementById('summary');
const skillsContainer = document.getElementById('skillsContainer');
const educationList = document.getElementById('educationList');
const experienceList = document.getElementById('experienceList');

const p_name = document.getElementById('p_name');
const p_summary = document.getElementById('p_summary');
const p_email = document.getElementById('p_email');
const p_phone = document.getElementById('p_phone');
const p_skills = document.getElementById('p_skills');
const p_education = document.getElementById('p_education');
const p_experience = document.getElementById('p_experience');

const progress = document.getElementById('progressBar');
const skills = new Set();
const inputsToCheck = [nameIn, emailIn, phoneIn, summaryIn];

// --- Progress ---
function updateProgress() {
  let filled = 0;
  inputsToCheck.forEach(i => { if (i.value.trim()) filled++; });
  if (skills.size > 0) filled++;
  if (educationList.children.length > 0) filled++;
  if (experienceList.children.length > 0) filled++;
  const pct = Math.min(100, Math.round((filled / 7) * 100));
  progress.style.width = pct + '%';
}

// --- Create Rows ---
function createEduRow(data={inst:'', degree:'', year:''}) {
  const c = document.createElement('div');
  c.className = 'list-item';
  c.innerHTML = `
    <input class="edu-inst" placeholder="Institute/School" value="${escapeHtml(data.inst)}" />
    <input class="edu-degree" placeholder="Degree / Course" value="${escapeHtml(data.degree)}" />
    <input class="edu-year" placeholder="Year" style="width:96px" value="${escapeHtml(data.year)}" />
    <button class="btn alt remove">Remove</button>`;
  return c;
}
function createExpRow(data={title:'', company:'', duration:'', desc:''}) {
  const c = document.createElement('div');
  c.className = 'list-item';
  c.innerHTML = `
    <input class="exp-title" placeholder="Job Title" value="${escapeHtml(data.title)}" />
    <input class="exp-company" placeholder="Company" value="${escapeHtml(data.company)}" />
    <input class="exp-duration" placeholder="Duration (e.g. 2022-24)" style="width:140px" value="${escapeHtml(data.duration)}" />
    <button class="btn alt desc-toggle">Edit Description</button>
    <button class="btn alt remove">Remove</button>
    <textarea class="exp-desc" placeholder="Short role description" style="width:100%;display:none;margin-top:8px"></textarea>`;
  return c;
}

// --- Render Preview ---
function renderPreview() {
  p_name.textContent = nameIn.value || 'Your Name';
  p_summary.textContent = summaryIn.value || 'Profile summary will appear here.';
  p_email.textContent = emailIn.value || 'you@example.com';
  p_phone.textContent = phoneIn.value || '+91 98765 43210';

  // skills
  p_skills.innerHTML = '';
  [...skills].forEach(s => {
    const el = document.createElement('span');
    el.className = 'skill-pill';
    el.textContent = s;
    p_skills.appendChild(el);
  });

  // education
  p_education.innerHTML = '';
  [...educationList.children].forEach(node => {
    const inst = node.querySelector('.edu-inst').value;
    const degree = node.querySelector('.edu-degree').value;
    const year = node.querySelector('.edu-year').value;
    if (inst || degree || year) {
      const wrap = document.createElement('div');
      wrap.className = 'edu-item';
      wrap.innerHTML = `<strong>${escapeHtml(degree || inst)}</strong>
        <div class="small">${escapeHtml(inst)} ${year ? '- ' + escapeHtml(year) : ''}</div>`;
      p_education.appendChild(wrap);
    }
  });

  // experience
  p_experience.innerHTML = '';
  [...experienceList.children].forEach(node => {
    const title = node.querySelector('.exp-title').value;
    const company = node.querySelector('.exp-company').value;
    const dur = node.querySelector('.exp-duration').value;
    const desc = node.querySelector('.exp-desc').value;
    if (title || company || dur || desc) {
      const wrap = document.createElement('div');
      wrap.className = 'exp-item';
      wrap.innerHTML = `<strong>${escapeHtml(title || company)}</strong>
        <div class="small">${escapeHtml(company)} ${dur ? '- ' + escapeHtml(dur) : ''}</div>
        <div style="margin-top:6px">${escapeHtml(desc)}</div>`;
      p_experience.appendChild(wrap);
    }
  });

  const resume = document.getElementById('preview');
  resume.classList.remove('fade-in');
  void resume.offsetWidth;
  resume.classList.add('fade-in');
  updateProgress();
}

// --- Skills Management ---
function renderSkills() {
  skillsContainer.innerHTML = '';
  skills.forEach(s => {
    const chip = document.createElement('span');
    chip.className = 'skill-pill';
    chip.textContent = s;
    const rem = document.createElement('button');
    rem.className = 'btn alt';
    rem.textContent = 'x';
    rem.style.marginLeft = '8px';
    rem.addEventListener('click', () => {
      skills.delete(s);
      renderSkills();
      renderPreview();
    });
    const wrap = document.createElement('span');
    wrap.style.display = 'inline-flex';
    wrap.style.alignItems = 'center';
    wrap.style.marginRight = '6px';
    wrap.appendChild(chip);
    wrap.appendChild(rem);
    skillsContainer.appendChild(wrap);
  });
}

// --- Event Bindings ---
[nameIn, emailIn, phoneIn, summaryIn].forEach(el => el.addEventListener('input', renderPreview));
document.querySelectorAll('button[data-skill]').forEach(b => {
  b.addEventListener('click', () => { skills.add(b.dataset.skill); renderSkills(); renderPreview(); });
});
document.getElementById('addSkillBtn').addEventListener('click', () => {
  const v = document.getElementById('skillInput');
  if (v.value.trim()) {
    skills.add(v.value.trim());
    v.value = '';
    renderSkills();
    renderPreview();
  }
});
document.getElementById('skillInput').addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); document.getElementById('addSkillBtn').click(); }
});

document.getElementById('addEdu').addEventListener('click', () => {
  const row = createEduRow();
  educationList.appendChild(row);
  row.querySelector('.remove').addEventListener('click', () => { row.remove(); renderPreview(); });
  Array.from(row.querySelectorAll('input')).forEach(i => i.addEventListener('input', renderPreview));
  renderPreview();
});

document.getElementById('addExp').addEventListener('click', () => {
  const row = createExpRow();
  experienceList.appendChild(row);
  row.querySelector('.remove').addEventListener('click', () => { row.remove(); renderPreview(); });
  row.querySelector('.desc-toggle').addEventListener('click', () => {
    const ta = row.querySelector('.exp-desc');
    ta.style.display = ta.style.display === 'none' ? 'block' : 'none';
  });
  Array.from(row.querySelectorAll('input, textarea')).forEach(i => i.addEventListener('input', renderPreview));
  renderPreview();
});

// --- Buttons ---
document.getElementById('previewBtn').addEventListener('click', renderPreview);
document.getElementById('resetBtn').addEventListener('click', () => {
  form.reset(); skills.clear(); skillsContainer.innerHTML = '';
  educationList.innerHTML = ''; experienceList.innerHTML = '';
  renderPreview();
});
document.getElementById('clearBtn').addEventListener('click', () => {
  if (confirm('Clear ALL fields and preview?')) {
    form.reset(); skills.clear(); skillsContainer.innerHTML = '';
    educationList.innerHTML = ''; experienceList.innerHTML = '';
    renderPreview();
  }
});

// --- PDF Download ---
document.getElementById('downloadPdf').addEventListener('click', () => {
  const opt = {
    margin: 0.3,
    filename: (nameIn.value.trim() ? nameIn.value.trim().replace(/\s+/g, '_') : 'resume') + '.pdf',
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait' }
  };
  const element = document.getElementById('preview');
  html2pdf().set(opt).from(element).save();
});

// --- Initialize ---
window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('addEdu').click();
  document.getElementById('addExp').click();
  renderPreview();
});
