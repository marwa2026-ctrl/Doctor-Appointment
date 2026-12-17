/* ===== MEDICARE — Shared data & helpers ===== */
window.escapeHtml = function (s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
};
window.initials = function (name) {
  return String(name || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
};
window.formatDate = function (iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};
window.formatDateLong = function (iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return '';
  return d.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
};
window.toISO = function (d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
window.refreshIcons = function () { if (window.lucide) lucide.createIcons(); };

const SLOT_TIMES = ['09:00 AM','10:00 AM','11:30 AM','01:00 PM','02:30 PM','04:00 PM'];

const DEPARTMENTS = [
  { id: 'cardiology',   name: 'Cardiology',   icon: 'heart-pulse', desc: 'Heart and vascular care for every stage of life.' },
  { id: 'neurology',    name: 'Neurology',    icon: 'brain',       desc: 'Diagnosis and treatment of brain and nervous system disorders.' },
  { id: 'dermatology',  name: 'Dermatology',  icon: 'sparkles',    desc: 'Skin, hair and nail health with medical and cosmetic care.' },
  { id: 'pediatrics',   name: 'Pediatrics',   icon: 'baby',        desc: 'Gentle, expert care for infants, children and teens.' },
  { id: 'orthopedics',  name: 'Orthopedics',  icon: 'bone',        desc: 'Bones, joints, muscles and sports injury rehabilitation.' },
  { id: 'dentistry',    name: 'Dentistry',    icon: 'smile',       desc: 'Preventive, restorative and cosmetic dental treatments.' },
  { id: 'ophthalmology',name: 'Ophthalmology',icon: 'eye',         desc: 'Comprehensive eye care, vision correction and surgery.' },
  { id: 'gynecology',   name: 'Gynecology',   icon: 'flower-2',    desc: 'Women’s health, maternity and reproductive care.' }
];

const photo = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=640&q=80`;

const DOCTORS = [
  {
    id: 'doctor1', name: 'Dr. Amelia Carter', departmentId: 'cardiology', specialty: 'Cardiology',
    title: 'Consultant Cardiologist', experience: 14, fee: 80, available: true,
    photo: photo('photo-1559839734-2b71ea197ec2'),
    baseRating: 4.8, baseReviews: 96,
    bio: 'Dr. Carter is a consultant cardiologist with 14 years of experience in preventive cardiology and heart failure management. She leads the hospital’s cardiac rehabilitation programme and is known for her clear, patient-first approach.',
    education: ['MBBS, University of Michigan Medical School', 'MD (Cardiology), Johns Hopkins University', 'Fellowship in Interventional Cardiology, Mayo Clinic'],
    certifications: ['Board Certified in Cardiovascular Disease', 'Fellow of the American College of Cardiology'],
    expertise: ['Preventive Cardiology','Heart Failure Management','Echocardiography','Hypertension'],
    languages: ['English','Spanish'], days: ['Mon','Tue','Wed','Thu'], times: SLOT_TIMES
  },
  {
    id: 'doctor2', name: 'Dr. Daniel Whitfield', departmentId: 'cardiology', specialty: 'Cardiology',
    title: 'Senior Interventional Cardiologist', experience: 19, fee: 95, available: true,
    photo: photo('photo-1612349317150-e413f6a5b16d'),
    baseRating: 4.9, baseReviews: 132,
    bio: 'Dr. Whitfield has performed over 3,000 cardiac catheterisations and specialises in complex coronary interventions. He is passionate about rapid recovery pathways and patient education.',
    education: ['MBBS, University of Toronto', 'MD, McGill University', 'Interventional Cardiology Fellowship, Cleveland Clinic'],
    certifications: ['Board Certified in Interventional Cardiology', 'Fellow, Society for Cardiovascular Angiography'],
    expertise: ['Angioplasty & Stenting','Acute Coronary Syndromes','Cardiac Imaging','Lipid Disorders'],
    languages: ['English','French'], days: ['Mon','Wed','Fri','Sat'], times: SLOT_TIMES
  },
  {
    id: 'doctor3', name: 'Dr. Sofia Nguyen', departmentId: 'neurology', specialty: 'Neurology',
    title: 'Consultant Neurologist', experience: 12, fee: 90, available: true,
    photo: photo('photo-1594824476967-48c8b964273f'),
    baseRating: 4.8, baseReviews: 84,
    bio: 'Dr. Nguyen focuses on headache disorders, epilepsy and neurodegenerative conditions. She combines detailed diagnostics with a calm, explanatory consultation style.',
    education: ['MBBS, University of Melbourne', 'MD (Neurology), University of Sydney', 'Epilepsy Fellowship, Mayo Clinic'],
    certifications: ['Board Certified in Neurology', 'Member, American Academy of Neurology'],
    expertise: ['Headache & Migraine','Epilepsy Management','Memory Disorders','EEG Interpretation'],
    languages: ['English','Vietnamese'], days: ['Tue','Wed','Thu','Fri'], times: SLOT_TIMES
  },
  {
    id: 'doctor4', name: 'Dr. Marcus Ellington', departmentId: 'neurology', specialty: 'Neurology',
    title: 'Senior Neurologist & Stroke Specialist', experience: 21, fee: 110, available: false,
    photo: photo('photo-1622253692010-333f2da6031d'),
    baseRating: 4.7, baseReviews: 156,
    bio: 'Dr. Ellington is a stroke specialist with two decades of experience in acute neurology and neuro-rehabilitation. He leads the hospital’s thrombolysis service.',
    education: ['MBBS, University of Cambridge', 'MD, University of London', 'Stroke Medicine Fellowship, Oxford'],
    certifications: ['Board Certified in Neurology & Stroke Medicine', 'Fellow, Royal College of Physicians'],
    expertise: ['Acute Stroke Care','Neuro-rehabilitation','Movement Disorders','Neuropathy'],
    languages: ['English','German'], days: ['Mon','Tue','Thu','Sat'], times: SLOT_TIMES
  },
  {
    id: 'doctor5', name: 'Dr. Priya Raman', departmentId: 'dermatology', specialty: 'Dermatology',
    title: 'Consultant Dermatologist', experience: 10, fee: 70, available: true,
    photo: photo('photo-1614608682850-e0d6ed316d47'),
    baseRating: 4.9, baseReviews: 73,
    bio: 'Dr. Raman treats a wide range of skin conditions including acne, eczema and psoriasis, with a special interest in paediatric dermatology and early skin cancer detection.',
    education: ['MBBS, University of Delhi', 'MD (Dermatology), All India Institute of Medical Sciences', 'Dermoscopy Fellowship, London'],
    certifications: ['Board Certified in Dermatology', 'Member, American Academy of Dermatology'],
    expertise: ['Acne & Rosacea','Eczema & Psoriasis','Skin Cancer Screening','Paediatric Dermatology'],
    languages: ['English','Hindi','Tamil'], days: ['Mon','Tue','Wed','Fri'], times: SLOT_TIMES
  },
  {
    id: 'doctor6', name: 'Dr. Ethan Park', departmentId: 'dermatology', specialty: 'Dermatology',
    title: 'Dermatologist & Skin Surgeon', experience: 8, fee: 65, available: true,
    photo: photo('photo-1607990281513-2c110a25bd8c'),
    baseRating: 4.6, baseReviews: 41,
    bio: 'Dr. Park performs minor skin surgery and laser treatments alongside general dermatology. He is known for his careful technique and reassuring manner with anxious patients.',
    education: ['MBBS, Yonsei University', 'Dermatology Residency, Seoul National University Hospital'],
    certifications: ['Board Certified in Dermatology', 'Certificate in Laser Dermatology'],
    expertise: ['Skin Surgery','Laser Treatments','Mole Evaluation','Hair Loss'],
    languages: ['English','Korean'], days: ['Tue','Thu','Fri','Sat'], times: SLOT_TIMES
  },
  {
    id: 'doctor7', name: 'Dr. Lucas Meyer', departmentId: 'pediatrics', specialty: 'Pediatrics',
    title: 'Consultant Pediatrician', experience: 9, fee: 65, available: true,
    photo: photo('photo-1537368910025-700350fe46c7'),
    baseRating: 4.9, baseReviews: 88,
    bio: 'Dr. Meyer provides warm, family-centred care for children from birth to adolescence, with a special interest in childhood asthma and allergy management.',
    education: ['MBBS, University of Cape Town', 'MD (Paediatrics), University of Pretoria', 'Paediatric Allergy Fellowship, Toronto'],
    certifications: ['Board Certified in Paediatrics', 'Member, American Academy of Pediatrics'],
    expertise: ['Childhood Asthma','Allergies','Growth & Development','Vaccinations'],
    languages: ['English','Afrikaans'], days: ['Mon','Tue','Wed','Thu','Fri'], times: SLOT_TIMES
  },
  {
    id: 'doctor8', name: 'Dr. Grace Liu', departmentId: 'pediatrics', specialty: 'Pediatrics',
    title: 'Pediatric Specialist', experience: 13, fee: 78, available: true,
    photo: photo('photo-1591604021695-0c69b7c05981'),
    baseRating: 4.8, baseReviews: 67,
    bio: 'Dr. Liu has extensive experience in neonatal follow-up and childhood developmental assessments. She works closely with families to build practical, confidence-boosting care plans.',
    education: ['MBBS, National Taiwan University', 'MD (Paediatrics), University of Hong Kong', 'Neonatology Fellowship, Singapore'],
    certifications: ['Board Certified in Paediatrics', 'Certificate in Developmental Paediatrics'],
    expertise: ['Newborn Care','Developmental Assessment','Childhood Nutrition','Infectious Diseases'],
    languages: ['English','Mandarin'], days: ['Mon','Wed','Thu','Fri'], times: SLOT_TIMES
  },
  {
    id: 'doctor9', name: 'Dr. Hannah Brooks', departmentId: 'orthopedics', specialty: 'Orthopedics',
    title: 'Orthopedic Surgeon', experience: 16, fee: 85, available: true,
    photo: photo('photo-1651008376811-b90baee60c1f'),
    baseRating: 4.7, baseReviews: 102,
    bio: 'Dr. Brooks specialises in knee and shoulder arthroscopy and sports injury rehabilitation. She has worked with professional athletes and recreational runners alike.',
    education: ['MBBS, University of Edinburgh', 'FRCS (Orth), Royal College of Surgeons', 'Sports Medicine Fellowship, Sydney'],
    certifications: ['Board Certified in Orthopaedic Surgery', 'Member, British Orthopaedic Association'],
    expertise: ['Knee Arthroscopy','Shoulder Surgery','Sports Injuries','Joint Injections'],
    languages: ['English','French'], days: ['Mon','Tue','Thu','Fri'], times: SLOT_TIMES
  },
  {
    id: 'doctor10', name: 'Dr. Omar Haddad', departmentId: 'dentistry', specialty: 'Dentistry',
    title: 'Consultant Dentist', experience: 11, fee: 60, available: false,
    photo: photo('photo-1622902046580-2b47f47f5471'),
    baseRating: 4.6, baseReviews: 58,
    bio: 'Dr. Haddad offers preventive, restorative and cosmetic dentistry with a gentle touch. He is particularly experienced in root canal therapy and crowns.',
    education: ['BDS, University of Jordan', 'MSc Restorative Dentistry, King’s College London'],
    certifications: ['Member, Royal College of Surgeons (Dental)', 'Certified in Digital Dentistry'],
    expertise: ['Root Canal Therapy','Crowns & Bridges','Cosmetic Dentistry','Paediatric Dentistry'],
    languages: ['English','Arabic'], days: ['Tue','Wed','Thu','Sat'], times: SLOT_TIMES
  },
  {
    id: 'doctor11', name: 'Dr. Claire Fontaine', departmentId: 'ophthalmology', specialty: 'Ophthalmology',
    title: 'Consultant Ophthalmologist', experience: 13, fee: 75, available: true,
    photo: photo('photo-1582750433449-648ed127bb54'),
    baseRating: 4.8, baseReviews: 91,
    bio: 'Dr. Fontaine specialises in cataract surgery and glaucoma management. She uses modern micro-incision techniques for faster recovery and clearer vision.',
    education: ['MBBS, University of Montreal', 'MD (Ophthalmology), McGill University', 'Glaucoma Fellowship, Moorfields Eye Hospital'],
    certifications: ['Board Certified in Ophthalmology', 'Fellow, Royal College of Ophthalmologists'],
    expertise: ['Cataract Surgery','Glaucoma Management','Diabetic Retinopathy','Dry Eye Syndrome'],
    languages: ['English','French'], days: ['Mon','Tue','Wed','Fri'], times: SLOT_TIMES
  },
  {
    id: 'doctor12', name: 'Dr. Isabel Moreno', departmentId: 'gynecology', specialty: 'Gynecology',
    title: 'Consultant Gynecologist', experience: 15, fee: 88, available: true,
    photo: photo('photo-1638202993928-7267aad84c31'),
    baseRating: 4.9, baseReviews: 119,
    bio: 'Dr. Moreno provides compassionate care across maternity, fertility and menopause. She has a special interest in minimally invasive gynaecological surgery.',
    education: ['MBBS, University of Barcelona', 'MD (Obstetrics & Gynaecology), University of Madrid', 'Laparoscopy Fellowship, Paris'],
    certifications: ['Board Certified in Obstetrics & Gynaecology', 'Member, European Society of Gynaecological Endoscopy'],
    expertise: ['Maternity Care','Fertility Assessment','Menopause Management','Laparoscopic Surgery'],
    languages: ['English','Spanish','Catalan'], days: ['Mon','Tue','Thu','Fri'], times: SLOT_TIMES
  }
];

window.Doctors = {
  DEPARTMENTS,
  DOCTORS,
  SLOT_TIMES,
  getDoctorById(id) { return DOCTORS.find(d => d.id === id) || null; },
  getDepartmentById(id) { return DEPARTMENTS.find(d => d.id === id) || null; },
  getDoctorsByDepartment(deptId) { return DOCTORS.filter(d => d.departmentId === deptId); }
};