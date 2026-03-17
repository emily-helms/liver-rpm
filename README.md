# MGH Liver Health RPM Tool#

Patient + Provider web app. Deploy to Vercel in ~5 minutes.

---

## Project Structure

```
liver-rpm/
├── public/
│   └── index.html        ← Full patient + provider UI
├── api/
│   ├── login.js          ← POST /api/login
│   ├── checkins.js       ← GET + POST /api/checkins
│   ├── patients.js       ← GET /api/patients
│   └── messages.js       ← GET + POST /api/messages
├── vercel.json           ← Routing config
├── package.json
└── README.md
```

---

## Deploy to Vercel (5 minutes)

### Option A — Drag & Drop (fastest)
1. Go to https://vercel.com and sign in (free account)
2. Click **Add New Project → drag this folder**
3. Click **Deploy**
4. Done — you'll get a live URL like `https://liver-rpm.vercel.app`

### Option B — Vercel CLI
```bash
npm install -g vercel
cd liver-rpm
vercel          # follow prompts, deploys to preview URL
vercel --prod   # deploys to production
```

### Option C — GitHub (recommended for ongoing work)
1. Push this folder to a GitHub repo
2. Go to https://vercel.com → **Import Git Repository**
3. Select your repo → **Deploy**
4. Every `git push` auto-deploys

---

## Connect a Real Database (Supabase)

The API files currently use in-memory mock data. To persist data across
real users, connect Supabase in 3 steps:

### 1. Create a Supabase project
Go to https://supabase.com → New Project → copy your URL + service key

### 2. Run this SQL in Supabase's SQL editor
```sql
create table patients (
  id uuid default gen_random_uuid() primary key,
  patient_id text unique not null,
  name text,
  created_at timestamptz default now()
);

create table checkins (
  id uuid default gen_random_uuid() primary key,
  patient_id text references patients(patient_id),
  score integer,
  streak integer,
  alcohol text,
  energy integer,
  medication_taken text,
  created_at timestamptz default now()
);

create table messages (
  id uuid default gen_random_uuid() primary key,
  to_patient_id text references patients(patient_id),
  from_provider text,
  body text,
  read boolean default false,
  created_at timestamptz default now()
);

-- Index for fast patient lookups
create index on checkins(patient_id);
create index on messages(to_patient_id);
```

### 3. Add environment variables in Vercel dashboard
Go to your project → Settings → Environment Variables → add:
```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
```

### 4. Swap mock data in API files
Each `api/*.js` file has a comment block at the top showing exactly
which lines to replace with the Supabase SDK call.

---

## Local Development

```bash
npm install
npx vercel dev    # runs on http://localhost:3000
```

This spins up both the static frontend and all /api routes locally,
matching the production Vercel environment exactly.

---

## API Reference

| Method | Endpoint | Body / Params | Returns |
|--------|----------|---------------|---------|
| POST | `/api/login` | `{ patient_id, role: "patient" }` | `{ success, patient_id, name }` |
| POST | `/api/login` | `{ email, role: "provider" }` | `{ success, email, name }` |
| GET | `/api/checkins?patient_id=X` | — | `{ checkins: [...] }` |
| POST | `/api/checkins` | `{ patient_id, score, streak, alcohol, energy, medication_taken }` | `{ success, checkin }` |
| GET | `/api/patients` | `?status=active&search=name` | `{ patients, summary }` |
| POST | `/api/messages` | `{ to_patient_id, from_provider, body }` | `{ success, message }` |
| GET | `/api/messages?patient_id=X` | — | `{ messages: [...] }` |

---

## HIPAA Note

This is a prototype. Before deploying to real patients:
- Use Supabase's HIPAA-compliant tier (requires Business plan + BAA)
- Or migrate to AWS/Azure HIPAA-eligible infrastructure
- Add proper auth (Supabase Auth or Auth0) to replace the demo login
- Enable SSL (Vercel does this automatically)
- Contact MGH Innovation Hub for compliance guidance
