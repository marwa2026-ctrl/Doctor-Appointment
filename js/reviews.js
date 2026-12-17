/* ===== MEDICARE — Patient feedback CRUD ===== */
const Reviews = (function () {
  const KEY = 'medicare_reviews';
  const SEED_KEY = 'medicare_reviews_seeded';

  function getAll() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch (e) { return []; }
  }
  function saveAll(list) { localStorage.setItem(KEY, JSON.stringify(list)); }

  function getDoctorReviews(doctorId) {
    return getAll()
      .filter(r => r.doctorId === doctorId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  function getCurrentPatientId() {
    const user = Auth.getCurrentUser();
    if (user) return user.id;
    let gid = localStorage.getItem('medicare_guest_id');
    if (!gid) {
      gid = 'guest-' + Math.random().toString(36).slice(2, 10);
      localStorage.setItem('medicare_guest_id', gid);
    }
    return gid;
  }

  function addReview({ doctorId, patientId, patientName, rating, message }) {
    const list = getAll();
    const now = new Date().toISOString();
    const rev = {
      id: 'rev-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      doctorId, patientId, patientName: patientName.trim(),
      rating: Number(rating), message: message.trim(),
      createdAt: now, updatedAt: now
    };
    list.push(rev);
    saveAll(list);
    return rev;
  }

  function updateReview(id, { rating, message }) {
    const list = getAll();
    const i = list.findIndex(r => r.id === id);
    if (i < 0) return null;
    list[i] = { ...list[i], rating: Number(rating), message: message.trim(), updatedAt: new Date().toISOString() };
    saveAll(list);
    return list[i];
  }

  function deleteReview(id) {
    saveAll(getAll().filter(r => r.id !== id));
  }

  function getDoctorRating(doctorId) {
    const doc = (window.Doctors && Doctors.getDoctorById(doctorId)) || null;
    const reviews = getDoctorReviews(doctorId);
    const baseCount = doc ? (doc.baseReviews || 0) : 0;
    const baseSum = doc ? (doc.baseRating || 0) * baseCount : 0;
    const sum = reviews.reduce((a, r) => a + r.rating, 0);
    const count = baseCount + reviews.length;
    const avg = count ? (baseSum + sum) / count : 0;
    return { average: Math.round(avg * 10) / 10, count };
  }

  /* ---------- Seeding ---------- */
  function seed() {
    if (localStorage.getItem(SEED_KEY)) return;
    if (!window.Doctors) return;

    const names = [
      'Jennifer Adams','Michael Torres','Priya Sharma','Robert Chen','Laura Bennett','David Okafor',
      'Emily Carter','James Wilson','Sophia Martinez','Daniel Kim','Olivia Brown','Noah Anderson',
      'Ava Thompson','Liam Garcia','Mia Robinson','Ethan Clark','Isabella Lewis','Mason Walker',
      'Charlotte Hall','Elijah Young','Amelia King','Logan Wright','Harper Scott','Jacob Green',
      'Evelyn Baker','William Adams','Abigail Nelson','Benjamin Hill','Luna Rivera','Henry Campbell',
      'Camila Mitchell','Alexander Perez','Layla Roberts','Sebastian Turner','Nora Phillips','Jack Evans'
    ];

    const templates = [
      (doc) => `${doc.name} was incredibly thorough and explained everything clearly. I felt genuinely cared for throughout the visit.`,
      () => `Excellent consultation. The staff were friendly, the clinic was spotless, and I didn’t have to wait long.`,
      () => `Very professional and reassuring. The treatment plan has worked brilliantly and follow-up was excellent.`,
      (doc) => `${doc.name} listened carefully to all my concerns and gave practical, easy-to-follow advice. Highly recommend.`,
      () => `Booking was simple and the appointment started right on time. A really well-run practice.`
    ];

    const ratings = [5, 5, 4, 5, 5, 4];
    const now = Date.now();
    const dayMs = 86400000;
    const daysAgo = [22, 64, 118];

    const list = [];
    Doctors.DOCTORS.forEach((doc, di) => {
      for (let i = 0; i < 3; i++) {
        const name = names[(di * 3 + i) % names.length];
        const created = new Date(now - (daysAgo[i] + di * 3) * dayMs).toISOString();
        list.push({
          id: `seed-rev-${di}-${i}`,
          doctorId: doc.id,
          patientId: `seed-${di}-${i}`,
          patientName: name,
          rating: ratings[(di + i) % ratings.length],
          message: templates[(di + i) % templates.length](doc),
          createdAt: created,
          updatedAt: created
        });
      }
    });

    saveAll(list);
    localStorage.setItem(SEED_KEY, '1');
  }

  Auth.ensureDemo();
  seed();

  return {
    getAll, getDoctorReviews, getCurrentPatientId,
    addReview, updateReview, deleteReview, getDoctorRating
  };
})();