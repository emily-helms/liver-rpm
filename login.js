// api/login.js
// Vercel Serverless Function — handles patient and provider login
//
// SETUP: Connect a real database by replacing the mock data below.
// Recommended: Supabase (https://supabase.com) — add these env vars in Vercel dashboard:
//   SUPABASE_URL=https://your-project.supabase.co
//   SUPABASE_SERVICE_KEY=your-service-role-key
//
// For a quick Supabase swap, install: npm install @supabase/supabase-js
// Then replace the mock lookup below with:
//   const { createClient } = require('@supabase/supabase-js')
//   const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_KEY)
//   const { data, error } = await supabase.from('patients').select('*').eq('patient_id', patient_id).single()

// --- Mock patient/provider data (replace with DB lookup) ---
const MOCK_PATIENTS = {
  'MGH-48291': { name: 'Sarah M.', score: 72, streak: 12 },
  'MGH-39182': { name: 'John D.',  score: 58, streak: 7  },
  'MGH-55012': { name: 'Tom Lee',  score: 41, streak: 2  },
  'MGH-61438': { name: 'Jane Doe', score: 29, streak: 0  },
  'MGH-70293': { name: 'Maria G.', score: 65, streak: 9  },
  'MGH-82104': { name: 'Robert K.',score: 77, streak: 21 },
};

const MOCK_PROVIDERS = {
  'dr.zhang@mgh.harvard.edu': { name: 'Dr. Wei Zhang', role: 'Hepatology' },
};

module.exports = async (req, res) => {
  // CORS headers — restrict to your domain in production
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { patient_id, email, role } = req.body || {};

  try {
    if (role === 'patient') {
      if (!patient_id) return res.status(400).json({ error: 'patient_id is required' });

      const patient = MOCK_PATIENTS[patient_id];
      if (!patient) return res.status(401).json({ error: 'Patient ID not found' });

      return res.status(200).json({
        success: true,
        patient_id,
        name: patient.name,
      });
    }

    if (role === 'provider') {
      if (!email) return res.status(400).json({ error: 'email is required' });

      const provider = MOCK_PROVIDERS[email.toLowerCase()];
      if (!provider) return res.status(401).json({ error: 'Provider not found' });

      return res.status(200).json({
        success: true,
        email,
        name: provider.name,
        role: provider.role,
      });
    }

    return res.status(400).json({ error: 'role must be "patient" or "provider"' });

  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
