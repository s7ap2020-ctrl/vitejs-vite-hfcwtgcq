-- Sample Data for Service Management System
-- Annual Cleaning Contract 2026

-- Note: You need to create these users in Supabase Auth first, then insert their profiles
-- For demo purposes, we'll use placeholder UUIDs that you'll replace with actual user IDs

-- Sample user IDs (replace with actual auth.users IDs)
-- Platform User: '00000000-0000-0000-0000-000000000001'
-- Client User:   '00000000-0000-0000-0000-000000000002'
-- Provider User: '00000000-0000-0000-0000-000000000003'

-- 1. Service Catalog - Cleaning Service
INSERT INTO services_catalog (id, name, name_ar, description, description_ar, category, base_price, unit, is_active)
VALUES (
  'a1111111-1111-1111-1111-111111111111',
  'Annual Facility Cleaning Service',
  'خدمة تنظيف المنشأة السنوية',
  'Comprehensive facility cleaning service including all areas, rooms, lobbies, and restrooms on a weekly basis throughout the year',
  'خدمة تنظيف شاملة للمنشأة تشمل جميع المناطق والغرف والردهات ودورات المياه على أساس أسبوعي طوال العام',
  'Cleaning',
  1000000.00,
  'yearly',
  true
);

-- 2. Contract - Annual Cleaning Contract 2026
INSERT INTO contracts (id, name, name_ar, client_id, provider_id, total_value, start_date, end_date, status, progress, amount_due)
VALUES (
  'c0000000-0000-0000-0000-000000000001',
  'Annual Cleaning Contract 2026',
  'عقد التنظيف السنوي 2026',
  '00000000-0000-0000-0000-000000000002',
  '00000000-0000-0000-0000-000000000003',
  1000000.00,
  '2026-01-01',
  '2026-12-31',
  'active',
  25.00,
  250000.00
);

-- 3. Contract Service (Level 2)
INSERT INTO contract_services (id, contract_id, service_id, name, name_ar, weight, value, progress)
VALUES (
  's0000000-0000-0000-0000-000000000001',
  'c0000000-0000-0000-0000-000000000001',
  'a1111111-1111-1111-1111-111111111111',
  'Cleaning Service',
  'خدمة التنظيف',
  100.00,
  1000000.00,
  25.00
);

-- 4. Annual Goal (Level 3)
INSERT INTO annual_goals (id, service_id, name, name_ar, description, weight, progress)
VALUES (
  'g0000000-0000-0000-0000-000000000001',
  's0000000-0000-0000-0000-000000000001',
  'Maintain Facility Cleanliness',
  'الحفاظ على نظافة المنشأة',
  'Ensure all areas are cleaned according to contract specifications',
  100.00,
  25.00
);

-- 5. Major Tasks - Quarterly (Level 4)
INSERT INTO major_tasks (id, goal_id, name, name_ar, description, weight, start_date, end_date, progress, status)
VALUES
  ('q1000000-0000-0000-0000-000000000001', 'g0000000-0000-0000-0000-000000000001', 'Q1 Clean & Inspection', 'التنظيف والفحص - الربع الأول', 'Q1 quarterly cleaning tasks', 25.00, '2026-01-01', '2026-03-31', 100.00, 'completed'),
  ('q2000000-0000-0000-0000-000000000002', 'g0000000-0000-0000-0000-000000000001', 'Q2 Clean & Inspection', 'التنظيف والفحص - الربع الثاني', 'Q2 quarterly cleaning tasks', 25.00, '2026-04-01', '2026-06-30', 0.00, 'pending'),
  ('q3000000-0000-0000-0000-000000000003', 'g0000000-0000-0000-0000-000000000001', 'Q3 Clean & Inspection', 'التنظيف والفحص - الربع الثالث', 'Q3 quarterly cleaning tasks', 25.00, '2026-07-01', '2026-09-30', 0.00, 'pending'),
  ('q4000000-0000-0000-0000-000000000004', 'g0000000-0000-0000-0000-000000000001', 'Q4 Clean & Inspection', 'التنظيف والفحص - الربع الرابع', 'Q4 quarterly cleaning tasks', 25.00, '2026-10-01', '2026-12-31', 0.00, 'pending');

-- 6. Monthly Tasks for Q1 (Level 5)
INSERT INTO monthly_tasks (id, major_task_id, name, name_ar, description, weight, start_date, end_date, progress, status)
VALUES
  ('m1000000-0000-0000-0000-000000000001', 'q1000000-0000-0000-0000-000000000001', 'January Cleaning', 'تنظيف شهر يناير', 'January monthly cleaning', 33.33, '2026-01-01', '2026-01-31', 100.00, 'completed'),
  ('m2000000-0000-0000-0000-000000000002', 'q1000000-0000-0000-0000-000000000001', 'February Cleaning', 'تنظيف شهر فبراير', 'February monthly cleaning', 33.33, '2026-02-01', '2026-02-28', 100.00, 'completed'),
  ('m3000000-0000-0000-0000-000000000003', 'q1000000-0000-0000-0000-000000000001', 'March Cleaning', 'تنظيف شهر مارس', 'March monthly cleaning', 33.34, '2026-03-01', '2026-03-31', 100.00, 'completed');

-- 7. Weekly Tasks for January (Level 6)
INSERT INTO weekly_tasks (id, monthly_task_id, name, name_ar, description, weight, start_date, end_date, progress, status)
VALUES
  ('w1000000-0000-0000-0000-000000000001', 'm1000000-0000-0000-0000-000000000001', 'Week 1 Cleaning', 'تنظيف الأسبوع الأول', 'Week 1 - Jan 1-7', 25.00, '2026-01-01', '2026-01-07', 100.00, 'completed'),
  ('w2000000-0000-0000-0000-000000000002', 'm1000000-0000-0000-0000-000000000001', 'Week 2 Cleaning', 'تنظيف الأسبوع الثاني', 'Week 2 - Jan 8-14', 25.00, '2026-01-08', '2026-01-14', 100.00, 'completed'),
  ('w3000000-0000-0000-0000-000000000003', 'm1000000-0000-0000-0000-000000000001', 'Week 3 Cleaning', 'تنظيف الأسبوع الثالث', 'Week 3 - Jan 15-21', 25.00, '2026-01-15', '2026-01-21', 100.00, 'completed'),
  ('w4000000-0000-0000-0000-000000000004', 'm1000000-0000-0000-0000-000000000001', 'Week 4 Cleaning', 'تنظيف الأسبوع الرابع', 'Week 4 - Jan 22-31', 25.00, '2026-01-22', '2026-01-31', 100.00, 'completed');

-- 8. Subtasks for Week 1 (Level 7)
INSERT INTO subtasks (id, weekly_task_id, name, name_ar, description, weight, progress, status, assigned_to, completed_at)
VALUES
  ('t1000000-0000-0000-0000-000000000001', 'w1000000-0000-0000-0000-000000000001', 'Room 101 Cleaning', 'تنظيف غرفة 101', 'Clean and sanitize Room 101', 20.00, 100.00, 'completed', '00000000-0000-0000-0000-000000000003', '2026-01-07 16:00:00'),
  ('t2000000-0000-0000-0000-000000000002', 'w1000000-0000-0000-0000-000000000001', 'Room 102 Cleaning', 'تنظيف غرفة 102', 'Clean and sanitize Room 102', 20.00, 100.00, 'completed', '00000000-0000-0000-0000-000000000003', '2026-01-07 16:15:00'),
  ('t3000000-0000-0000-0000-000000000003', 'w1000000-0000-0000-0000-000000000001', 'Room 103 Cleaning', 'تنظيف غرفة 103', 'Clean and sanitize Room 103', 20.00, 100.00, 'completed', '00000000-0000-0000-0000-000000000003', '2026-01-07 16:30:00'),
  ('t4000000-0000-0000-0000-000000000004', 'w1000000-0000-0000-0000-000000000001', 'Lobby Cleaning', 'تنظيف الردهة', 'Clean and sanitize main lobby', 20.00, 100.00, 'completed', '00000000-0000-0000-0000-000000000003', '2026-01-07 16:45:00'),
  ('t5000000-0000-0000-0000-000000000005', 'w1000000-0000-0000-0000-000000000001', 'Restrooms Cleaning', 'تنظيف دورات المياه', 'Clean and sanitize all restrooms', 20.00, 100.00, 'completed', '00000000-0000-0000-0000-000000000003', '2026-01-07 17:00:00');

-- 9. Sample Proofs for Week 1 Subtasks
INSERT INTO proofs (subtask_id, type, file_url, file_name, description, uploaded_by)
VALUES
  ('t1000000-0000-0000-0000-000000000001', 'image', 'https://images.pexels.com/photos/4099238/pexels-photo-4099238.jpeg', 'room-101-clean.jpg', 'Room 101 after cleaning', '00000000-0000-0000-0000-000000000003'),
  ('t2000000-0000-0000-0000-000000000002', 'image', 'https://images.pexels.com/photos/4099471/pexels-photo-4099471.jpeg', 'room-102-clean.jpg', 'Room 102 after cleaning', '00000000-0000-0000-0000-000000000003'),
  ('t3000000-0000-0000-0000-000000000003', 'image', 'https://images.pexels.com/photos/4099237/pexels-photo-4099237.jpeg', 'room-103-clean.jpg', 'Room 103 after cleaning', '00000000-0000-0000-0000-000000000003'),
  ('t4000000-0000-0000-0000-000000000004', 'image', 'https://images.pexels.com/photos/2724749/pexels-photo-2724749.jpeg', 'lobby-clean.jpg', 'Lobby after cleaning', '00000000-0000-0000-0000-000000000003'),
  ('t5000000-0000-0000-0000-000000000005', 'image', 'https://images.pexels.com/photos/2724748/pexels-photo-2724748.jpeg', 'restrooms-clean.jpg', 'Restrooms after cleaning', '00000000-0000-0000-0000-000000000003');

-- 10. Sample Payment for Q1
INSERT INTO payments (contract_id, task_type, task_id, amount, due_date, status, notes)
VALUES
  ('c0000000-0000-0000-0000-000000000001', 'quarterly', 'q1000000-0000-0000-0000-000000000001', 250000.00, '2026-04-01', 'approved', 'Q1 2026 payment - 25% of contract value');

-- 11. Sample Comment
INSERT INTO comments (task_type, task_id, user_id, content)
VALUES
  ('subtask', 't1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'Great work! Room is very clean.');