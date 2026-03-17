// api/checkins.js
// Vercel Serverless Function — save and retrieve patient check-ins
//
// SETUP: This file uses an in-memory store as a placeholder.
// In production, swap the in-memory store for a real database.
//
// Supabase example (npm install @supabase/supabase-js):
//   const { createClient } = require('@supabase/supabase-js')
//   const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY)
//
//   POST: await supabase.from('checkins').insert(req.body)
//   GET:  await supabase.from('checkins').select('*').eq('patient_id', patient_id).order('created_at', { ascending: false }).limit(30)
//
// Supabase table schema (run in Supabase SQL editor):
//   create table checkins (
//     id uuid default gen_random_uuid() primary key,
//     patient_id text not null,
//     score integer,
//     streak integer,
//     alcohol text,
//     energy integer,
//     medication_taken text,
//     created_at timestamptz default now()
//   );
//   create index on checkins(patient_id);

// --- In-memory store (cleared on each cold start — replace with DB) ---
// Seeded with realistic demo data so the UI works out of the box
const store = {
  'MGH-48291': [
    { id: '1', patient_id: 'MGH-48291', score: 54, streak: 1,  alcohol: 'no',  energy: 2, medication_taken: 'yes', created_at: '2025-03-06T08:00:00Z' },
    { id: '2', patient_id: 'MGH-48291', score: 57, streak: 2,  alcohol: 'no',  energy: 3, medication_taken: 'yes', created_at: '2025-03-07T08:00:00Z' },
    { id: '3', patient_id: 'MGH-48291', score: 59, streak: 3,  alcohol: 'no',  energy: 3, medication_taken: 'yes', created_at: '2025-03-08T08:00:00Z' },
    { id: '4', patient_id: 'MGH-48291', score: 61, streak: 4,  alcohol: 'no',  energy: 3, medication_taken: 'yes', created_at: '2025-03-09T08:00:00Z' },
    { id: '5', patient_id: 'MGH-48291', score: 63, streak: 5,  alcohol: 'no',  energy: 4, medication_taken: 'yes', created_at: '2025-03-10T08:00:00Z' },
    { id: '6', patient_id: 'MGH-48291', score: 65, streak: 6,  alcohol: 'no',  energy: 4, medication_taken: 'yes', created_at: '2025-03-11T08:00:00Z' },
    { id: '7', patient_id: 'MGH-48291', score: 67, streak: 7,  alcohol: 'no',  energy: 4, medication_taken: 'yes', created_at: '2025-03-12T08:00:00Z' },
    { id: '8', patient_id: 'MGH-48291', score: 68, streak: 8,  alcohol: 'no',  energy: 3, medication_taken: 'yes', created_at: '2025-03-13T08:00:00Z' },
    { id: '9', patient_id: 'MGH-48291', score: 70, streak: 9,  alcohol: 'no',  energy: 4, medication_taken: 'yes', created_at: '2025-03-14T08:00:00Z' },
    { id: '10',patient_id: 'MGH-48291', score: 71, streak: 10, alcohol: 'no',  energy: 4, medication_taken: 'yes', created_at: '2025-03-15T08:00:00Z' },
    { id: '11',patient_id: 'MGH-48291', score: 71, streak: 11, alcohol: 'no',  energy: 3, medication_taken: 'no',  created_at: '2025-03-16T08:00:00Z' },
    { id: '12',patient_id: 'MGH-48291', score: 72, streak: 12, alcohol: 'no',  energy: 3, medication_taken: 'yes', created_at: '2025-03-17T08:00:00Z' },
  ],
  'MGH-39182': [
    { id: '20',patient_id: 'MGH-39182', score: 44, streak: 1, alcohol: 'no', energy: 2, medication_taken: 'yes', created_at: '2025-03-11T09:00:00Z' },
    { id: '21',patient_id: 'MGH-39182', score: 49, streak: 2, alcohol: 'no', energy: 2, medication_taken: 'yes', created_at: '2025-03-12T09:00:00Z' },
    { id: '22',patient_id: 'MGH-39182', score: 53, streak: 3, alcohol: 'no', energy: 3, medication_taken: 'yes', created_at: '2025-03-13T09:00:00Z' },
    { id: '23',patient_id: 'MGH-39182', score: 55, streak: 4, alcohol: 'no', energy: 3, medication_taken: 'no',  created_at: '2025-03-14T09:00:00Z' },
    { id: '24',patient_id: 'MGH-39182', score: 56, streak: 5, alcohol: 'no', energy: 3, medication_taken: 'yes', created_at: '2025-03-15T09:00:00Z' },
    { id: '25',patient_id: 'MGH-39182', score: 57, streak: 6, alcohol: 'no', energy: 3, medication_taken: 'yes', created_at: '2025-03-16T09:00:00Z' },
    { id: '26',patient_id: 'MGH-39182', score: 58, streak: 7, alcohol: 'no', energy: 4, medication_taken: 'yes', created_at: '2025-03-17T09:00:00Z' },
  ],
};

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  // ── GET /api/checkins?patient_id=MGH-XXXXX ──────────────────────────────
  if (req.method === 'GET') {
    const patient_id = req.query?.patient_id;
    if (!patient_id) return res.status(400).json({ error: 'patient_id query param required' });

    const checkins = (store[patient_id] || [])
      .slice()
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .slice(0, 30);

    return res.status(200).json({ checkins });
  }

  // ── POST /api/checkins ──────────────────────────────────────────────────
  if (req.method === 'POST') {
    const { patient_id, score, streak, alcohol, energy, medication_taken, created_at } = req.body || {};

    if (!patient_id) return res.status(400).json({ error: 'patient_id is required' });
    if (score === undefined) return res.status(400).json({ error: 'score is required' });

    const record = {
      id: Date.now().toString(),
      patient_id,
      score: parseInt(score),
      streak: parseInt(streak) || 0,
      alcohol: alcohol || 'no',
      energy: parseInt(energy) || 3,
      medication_taken: medication_taken || 'no',
      created_at: created_at || new Date().toISOString(),
    };

    if (!store[patient_id]) store[patient_id] = [];
    store[patient_id].push(record);

    return res.status(201).json({ success: true, checkin: record });
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
