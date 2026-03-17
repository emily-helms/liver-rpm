// api/messages.js
// Vercel Serverless Function — provider sends messages to patients
//
// SETUP: Replace in-memory store with DB.
// Supabase example:
//   POST: await supabase.from('messages').insert({ from_provider, to_patient_id, body })
//   GET:  await supabase.from('messages').select('*').eq('to_patient_id', patient_id).order('created_at', { ascending: false })

const store = [];

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  // GET /api/messages?patient_id=MGH-XXXXX
  if (req.method === 'GET') {
    const { patient_id } = req.query || {};
    if (!patient_id) return res.status(400).json({ error: 'patient_id required' });
    const messages = store.filter(m => m.to_patient_id === patient_id)
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return res.status(200).json({ messages });
  }

  // POST /api/messages
  if (req.method === 'POST') {
    const { to_patient_id, from_provider, body } = req.body || {};
    if (!to_patient_id || !body) return res.status(400).json({ error: 'to_patient_id and body required' });

    const msg = {
      id: Date.now().toString(),
      to_patient_id,
      from_provider: from_provider || 'Dr. Wei Zhang',
      body,
      created_at: new Date().toISOString(),
      read: false,
    };
    store.push(msg);
    return res.status(201).json({ success: true, message: msg });
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
