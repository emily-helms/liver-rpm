// api/patients.js
// Vercel Serverless Function — returns patient list for the provider dashboard
//
// SETUP: Replace mock data with a real DB query.
// Supabase example:
//   const { data } = await supabase
//     .from('patients')
//     .select('*, checkins(score, streak, created_at)')
//     .order('name')

const MOCK_PATIENTS = [
  { patient_id: 'MGH-48291', name: 'Sarah M.',  score: 72, streak: 12, last_checkin: '2025-03-17', status: 'active'   },
  { patient_id: 'MGH-39182', name: 'John D.',   score: 58, streak: 7,  last_checkin: '2025-03-17', status: 'active'   },
  { patient_id: 'MGH-55012', name: 'Tom Lee',   score: 41, streak: 2,  last_checkin: '2025-03-15', status: 'low'      },
  { patient_id: 'MGH-61438', name: 'Jane Doe',  score: 29, streak: 0,  last_checkin: '2025-03-12', status: 'inactive' },
  { patient_id: 'MGH-70293', name: 'Maria G.',  score: 65, streak: 9,  last_checkin: '2025-03-17', status: 'active'   },
  { patient_id: 'MGH-82104', name: 'Robert K.', score: 77, streak: 21, last_checkin: '2025-03-17', status: 'active'   },
];

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const { status, search } = req.query || {};

  let patients = [...MOCK_PATIENTS];

  if (status && status !== 'all') {
    patients = patients.filter(p => p.status === status);
  }
  if (search) {
    const q = search.toLowerCase();
    patients = patients.filter(p =>
      p.name.toLowerCase().includes(q) || p.patient_id.toLowerCase().includes(q)
    );
  }

  const summary = {
    total: MOCK_PATIENTS.length,
    avg_score: Math.round(MOCK_PATIENTS.reduce((s, p) => s + p.score, 0) / MOCK_PATIENTS.length * 10) / 10,
    active_pct: Math.round(MOCK_PATIENTS.filter(p => p.status === 'active').length / MOCK_PATIENTS.length * 100),
  };

  return res.status(200).json({ patients, summary });
};
