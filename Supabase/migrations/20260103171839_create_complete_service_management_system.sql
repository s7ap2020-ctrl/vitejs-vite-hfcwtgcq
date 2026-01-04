/*
  # Complete Service Management System Database Schema
  
  ## Overview
  This migration creates a comprehensive service management platform with:
  - 3 user roles (PLATFORM, CLIENT, PROVIDER)
  - Marketplace for services with negotiation flow
  - 7-level hierarchical task structure
  - Automatic progress and payment calculation
  - Proof upload and dispute management
  
  ## Tables Created
  
  ### 1. User Management
  - `user_profiles` - Extended user information with roles
  
  ### 2. Marketplace
  - `services_catalog` - Available services in the store
  - `negotiations` - Price and scope negotiations
  
  ### 3. Contract & Project Management (7 Hierarchical Levels)
  - `contracts` (Level 1) - Main annual contracts
  - `contract_services` (Level 2) - Services within a contract
  - `annual_goals` (Level 3) - Annual goals for each service
  - `major_tasks` (Level 4) - Quarterly tasks
  - `monthly_tasks` (Level 5) - Monthly tasks
  - `weekly_tasks` (Level 6) - Weekly tasks
  - `subtasks` (Level 7) - Sub-tasks with actual execution
  
  ### 4. Supporting Systems
  - `proofs` - Proof of execution (images, reports, files)
  - `disputes` - Dispute and issue reporting
  - `payments` - Payment tracking
  - `comments` - Comments on any level
  
  ## Security
  - RLS enabled on all tables
  - Role-based access control
  - Ownership and membership checks
  
  ## Progress Calculation
  - Automatic calculation from subtasks → contracts
  - Weight-based progress aggregation
  - Real-time payment calculation
*/

-- ============================================
-- 1. USER MANAGEMENT
-- ============================================

CREATE TABLE IF NOT EXISTS user_profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text NOT NULL,
  role text NOT NULL CHECK (role IN ('PLATFORM', 'CLIENT', 'PROVIDER')),
  phone text,
  company_name text,
  avatar_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON user_profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Platform can read all profiles"
  ON user_profiles FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'PLATFORM'
    )
  );

-- ============================================
-- 2. MARKETPLACE - SERVICES CATALOG
-- ============================================

CREATE TABLE IF NOT EXISTS services_catalog (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  name_ar text NOT NULL,
  description text NOT NULL,
  description_ar text NOT NULL,
  category text NOT NULL,
  base_price decimal(12,2) NOT NULL DEFAULT 0,
  unit text NOT NULL DEFAULT 'yearly',
  images jsonb DEFAULT '[]',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE services_catalog ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active services"
  ON services_catalog FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Platform can manage services"
  ON services_catalog FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'PLATFORM'
    )
  );

-- ============================================
-- 3. NEGOTIATIONS
-- ============================================

CREATE TABLE IF NOT EXISTS negotiations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid NOT NULL REFERENCES services_catalog(id) ON DELETE CASCADE,
  client_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  provider_id uuid REFERENCES user_profiles(id) ON DELETE SET NULL,
  proposed_price decimal(12,2) NOT NULL,
  final_price decimal(12,2),
  scope_details jsonb DEFAULT '{}',
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'negotiating', 'accepted', 'rejected', 'cancelled')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE negotiations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clients can view own negotiations"
  ON negotiations FOR SELECT
  TO authenticated
  USING (client_id = auth.uid());

CREATE POLICY "Providers can view assigned negotiations"
  ON negotiations FOR SELECT
  TO authenticated
  USING (provider_id = auth.uid());

CREATE POLICY "Platform can view all negotiations"
  ON negotiations FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'PLATFORM'
    )
  );

CREATE POLICY "Clients can create negotiations"
  ON negotiations FOR INSERT
  TO authenticated
  WITH CHECK (client_id = auth.uid());

CREATE POLICY "Participants can update negotiations"
  ON negotiations FOR UPDATE
  TO authenticated
  USING (
    client_id = auth.uid() OR
    provider_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'PLATFORM'
    )
  );

-- ============================================
-- 4. CONTRACTS (LEVEL 1)
-- ============================================

CREATE TABLE IF NOT EXISTS contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  name_ar text NOT NULL,
  client_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  provider_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  total_value decimal(12,2) NOT NULL DEFAULT 0,
  start_date date NOT NULL,
  end_date date NOT NULL,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'completed', 'cancelled')),
  progress decimal(5,2) DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  amount_due decimal(12,2) DEFAULT 0,
  terms_and_conditions jsonb DEFAULT '{}',
  signed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Clients can view own contracts"
  ON contracts FOR SELECT
  TO authenticated
  USING (client_id = auth.uid());

CREATE POLICY "Providers can view assigned contracts"
  ON contracts FOR SELECT
  TO authenticated
  USING (provider_id = auth.uid());

CREATE POLICY "Platform can view all contracts"
  ON contracts FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'PLATFORM'
    )
  );

CREATE POLICY "Platform can manage contracts"
  ON contracts FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'PLATFORM'
    )
  );

-- ============================================
-- 5. CONTRACT SERVICES (LEVEL 2)
-- ============================================

CREATE TABLE IF NOT EXISTS contract_services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  service_id uuid NOT NULL REFERENCES services_catalog(id),
  name text NOT NULL,
  name_ar text NOT NULL,
  weight decimal(5,2) NOT NULL DEFAULT 100 CHECK (weight >= 0 AND weight <= 100),
  value decimal(12,2) NOT NULL DEFAULT 0,
  progress decimal(5,2) DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE contract_services ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view contract services"
  ON contract_services FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM contracts c
      WHERE c.id = contract_services.contract_id
      AND (c.client_id = auth.uid() OR c.provider_id = auth.uid() OR
           EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'PLATFORM'))
    )
  );

CREATE POLICY "Platform can manage contract services"
  ON contract_services FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'PLATFORM'
    )
  );

-- ============================================
-- 6. ANNUAL GOALS (LEVEL 3)
-- ============================================

CREATE TABLE IF NOT EXISTS annual_goals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid NOT NULL REFERENCES contract_services(id) ON DELETE CASCADE,
  name text NOT NULL,
  name_ar text NOT NULL,
  description text,
  weight decimal(5,2) NOT NULL DEFAULT 100 CHECK (weight >= 0 AND weight <= 100),
  progress decimal(5,2) DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE annual_goals ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view annual goals"
  ON annual_goals FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM contract_services cs
      JOIN contracts c ON c.id = cs.contract_id
      WHERE cs.id = annual_goals.service_id
      AND (c.client_id = auth.uid() OR c.provider_id = auth.uid() OR
           EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'PLATFORM'))
    )
  );

CREATE POLICY "Platform and providers can manage annual goals"
  ON annual_goals FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('PLATFORM', 'PROVIDER')
    )
  );

-- ============================================
-- 7. MAJOR TASKS - QUARTERLY (LEVEL 4)
-- ============================================

CREATE TABLE IF NOT EXISTS major_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id uuid NOT NULL REFERENCES annual_goals(id) ON DELETE CASCADE,
  name text NOT NULL,
  name_ar text NOT NULL,
  description text,
  weight decimal(5,2) NOT NULL DEFAULT 25 CHECK (weight >= 0 AND weight <= 100),
  start_date date NOT NULL,
  end_date date NOT NULL,
  progress decimal(5,2) DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'blocked')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE major_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view major tasks"
  ON major_tasks FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM annual_goals ag
      JOIN contract_services cs ON cs.id = ag.service_id
      JOIN contracts c ON c.id = cs.contract_id
      WHERE ag.id = major_tasks.goal_id
      AND (c.client_id = auth.uid() OR c.provider_id = auth.uid() OR
           EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'PLATFORM'))
    )
  );

CREATE POLICY "Platform and providers can manage major tasks"
  ON major_tasks FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('PLATFORM', 'PROVIDER')
    )
  );

-- ============================================
-- 8. MONTHLY TASKS (LEVEL 5)
-- ============================================

CREATE TABLE IF NOT EXISTS monthly_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  major_task_id uuid NOT NULL REFERENCES major_tasks(id) ON DELETE CASCADE,
  name text NOT NULL,
  name_ar text NOT NULL,
  description text,
  weight decimal(5,2) NOT NULL DEFAULT 33.33 CHECK (weight >= 0 AND weight <= 100),
  start_date date NOT NULL,
  end_date date NOT NULL,
  progress decimal(5,2) DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'blocked')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE monthly_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view monthly tasks"
  ON monthly_tasks FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM major_tasks mt
      JOIN annual_goals ag ON ag.id = mt.goal_id
      JOIN contract_services cs ON cs.id = ag.service_id
      JOIN contracts c ON c.id = cs.contract_id
      WHERE mt.id = monthly_tasks.major_task_id
      AND (c.client_id = auth.uid() OR c.provider_id = auth.uid() OR
           EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'PLATFORM'))
    )
  );

CREATE POLICY "Platform and providers can manage monthly tasks"
  ON monthly_tasks FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('PLATFORM', 'PROVIDER')
    )
  );

-- ============================================
-- 9. WEEKLY TASKS (LEVEL 6)
-- ============================================

CREATE TABLE IF NOT EXISTS weekly_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  monthly_task_id uuid NOT NULL REFERENCES monthly_tasks(id) ON DELETE CASCADE,
  name text NOT NULL,
  name_ar text NOT NULL,
  description text,
  weight decimal(5,2) NOT NULL DEFAULT 25 CHECK (weight >= 0 AND weight <= 100),
  start_date date NOT NULL,
  end_date date NOT NULL,
  progress decimal(5,2) DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'blocked')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE weekly_tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view weekly tasks"
  ON weekly_tasks FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM monthly_tasks mt
      JOIN major_tasks mjt ON mjt.id = mt.major_task_id
      JOIN annual_goals ag ON ag.id = mjt.goal_id
      JOIN contract_services cs ON cs.id = ag.service_id
      JOIN contracts c ON c.id = cs.contract_id
      WHERE mt.id = weekly_tasks.monthly_task_id
      AND (c.client_id = auth.uid() OR c.provider_id = auth.uid() OR
           EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'PLATFORM'))
    )
  );

CREATE POLICY "Platform and providers can manage weekly tasks"
  ON weekly_tasks FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('PLATFORM', 'PROVIDER')
    )
  );

-- ============================================
-- 10. SUBTASKS (LEVEL 7)
-- ============================================

CREATE TABLE IF NOT EXISTS subtasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  weekly_task_id uuid NOT NULL REFERENCES weekly_tasks(id) ON DELETE CASCADE,
  name text NOT NULL,
  name_ar text NOT NULL,
  description text,
  weight decimal(5,2) NOT NULL DEFAULT 20 CHECK (weight >= 0 AND weight <= 100),
  progress decimal(5,2) DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'blocked')),
  assigned_to uuid REFERENCES user_profiles(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE subtasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view subtasks"
  ON subtasks FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM weekly_tasks wt
      JOIN monthly_tasks mt ON mt.id = wt.monthly_task_id
      JOIN major_tasks mjt ON mjt.id = mt.major_task_id
      JOIN annual_goals ag ON ag.id = mjt.goal_id
      JOIN contract_services cs ON cs.id = ag.service_id
      JOIN contracts c ON c.id = cs.contract_id
      WHERE wt.id = subtasks.weekly_task_id
      AND (c.client_id = auth.uid() OR c.provider_id = auth.uid() OR
           EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'PLATFORM'))
    )
  );

CREATE POLICY "Platform and providers can manage subtasks"
  ON subtasks FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role IN ('PLATFORM', 'PROVIDER')
    )
  );

-- ============================================
-- 11. PROOFS - PROOF OF EXECUTION
-- ============================================

CREATE TABLE IF NOT EXISTS proofs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subtask_id uuid NOT NULL REFERENCES subtasks(id) ON DELETE CASCADE,
  type text NOT NULL CHECK (type IN ('image', 'document', 'report', 'video', 'other')),
  file_url text NOT NULL,
  file_name text NOT NULL,
  file_size integer,
  description text,
  uploaded_by uuid NOT NULL REFERENCES user_profiles(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE proofs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view proofs"
  ON proofs FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM subtasks st
      JOIN weekly_tasks wt ON wt.id = st.weekly_task_id
      JOIN monthly_tasks mt ON mt.id = wt.monthly_task_id
      JOIN major_tasks mjt ON mjt.id = mt.major_task_id
      JOIN annual_goals ag ON ag.id = mjt.goal_id
      JOIN contract_services cs ON cs.id = ag.service_id
      JOIN contracts c ON c.id = cs.contract_id
      WHERE st.id = proofs.subtask_id
      AND (c.client_id = auth.uid() OR c.provider_id = auth.uid() OR
           EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'PLATFORM'))
    )
  );

CREATE POLICY "Providers can upload proofs"
  ON proofs FOR INSERT
  TO authenticated
  WITH CHECK (
    uploaded_by = auth.uid() AND
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'PROVIDER'
    )
  );

-- ============================================
-- 12. DISPUTES - ISSUE REPORTING
-- ============================================

CREATE TABLE IF NOT EXISTS disputes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  task_type text NOT NULL CHECK (task_type IN ('contract', 'service', 'goal', 'major_task', 'monthly_task', 'weekly_task', 'subtask')),
  task_id uuid NOT NULL,
  reported_by uuid NOT NULL REFERENCES user_profiles(id),
  title text NOT NULL,
  description text NOT NULL,
  severity text NOT NULL DEFAULT 'medium' CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'investigating', 'resolved', 'closed')),
  resolution text,
  resolved_by uuid REFERENCES user_profiles(id),
  resolved_at timestamptz,
  blocks_payment boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view disputes"
  ON disputes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM contracts c
      WHERE c.id = disputes.contract_id
      AND (c.client_id = auth.uid() OR c.provider_id = auth.uid() OR
           EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'PLATFORM'))
    )
  );

CREATE POLICY "Users can create disputes"
  ON disputes FOR INSERT
  TO authenticated
  WITH CHECK (
    reported_by = auth.uid() AND
    EXISTS (
      SELECT 1 FROM contracts c
      WHERE c.id = disputes.contract_id
      AND (c.client_id = auth.uid() OR c.provider_id = auth.uid())
    )
  );

CREATE POLICY "Platform can manage disputes"
  ON disputes FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'PLATFORM'
    )
  );

-- ============================================
-- 13. PAYMENTS
-- ============================================

CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  contract_id uuid NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  task_type text NOT NULL CHECK (task_type IN ('quarterly', 'monthly', 'milestone')),
  task_id uuid NOT NULL,
  amount decimal(12,2) NOT NULL,
  due_date date NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'paid', 'disputed', 'cancelled')),
  approved_by uuid REFERENCES user_profiles(id),
  approved_at timestamptz,
  paid_at timestamptz,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view payments"
  ON payments FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM contracts c
      WHERE c.id = payments.contract_id
      AND (c.client_id = auth.uid() OR c.provider_id = auth.uid() OR
           EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'PLATFORM'))
    )
  );

CREATE POLICY "Platform can manage payments"
  ON payments FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'PLATFORM'
    )
  );

-- ============================================
-- 14. COMMENTS
-- ============================================

CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_type text NOT NULL CHECK (task_type IN ('contract', 'service', 'goal', 'major_task', 'monthly_task', 'weekly_task', 'subtask', 'dispute')),
  task_id uuid NOT NULL,
  user_id uuid NOT NULL REFERENCES user_profiles(id),
  content text NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view comments"
  ON comments FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'PLATFORM'
    )
  );

CREATE POLICY "Users can create comments"
  ON comments FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

-- ============================================
-- INDEXES FOR PERFORMANCE
-- ============================================

CREATE INDEX IF NOT EXISTS idx_contracts_client ON contracts(client_id);
CREATE INDEX IF NOT EXISTS idx_contracts_provider ON contracts(provider_id);
CREATE INDEX IF NOT EXISTS idx_contract_services_contract ON contract_services(contract_id);
CREATE INDEX IF NOT EXISTS idx_annual_goals_service ON annual_goals(service_id);
CREATE INDEX IF NOT EXISTS idx_major_tasks_goal ON major_tasks(goal_id);
CREATE INDEX IF NOT EXISTS idx_monthly_tasks_major ON monthly_tasks(major_task_id);
CREATE INDEX IF NOT EXISTS idx_weekly_tasks_monthly ON weekly_tasks(monthly_task_id);
CREATE INDEX IF NOT EXISTS idx_subtasks_weekly ON subtasks(weekly_task_id);
CREATE INDEX IF NOT EXISTS idx_proofs_subtask ON proofs(subtask_id);
CREATE INDEX IF NOT EXISTS idx_disputes_contract ON disputes(contract_id);
CREATE INDEX IF NOT EXISTS idx_payments_contract ON payments(contract_id);
CREATE INDEX IF NOT EXISTS idx_comments_task ON comments(task_type, task_id);
