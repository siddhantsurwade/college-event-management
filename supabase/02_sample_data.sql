-- ==============================================================================
-- CampusPulse College Events Portal
-- File 2: Fictional Demonstration Sample Data (02_sample_data.sql)
-- Run this AFTER running 01_schema.sql.
-- Note: Uses "ON CONFLICT DO NOTHING" so re-running will NEVER overwrite edited data.
-- Wrapped in a transaction for atomic execution.
-- ==============================================================================

BEGIN;

-- ------------------------------------------------------------------------------
-- 1. Pilot Organization (Single College Campus)
-- ------------------------------------------------------------------------------
INSERT INTO public.organizations (id, slug, name, short_name)
VALUES (
  'a0000000-0000-0000-0000-000000000001',
  'campus-college',
  'Campus Engineering College',
  'CEC'
)
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 2. Hosting Groups (Clubs, Student Chapters, Sports Board, NSS)
-- ------------------------------------------------------------------------------
INSERT INTO public.hosting_groups (id, organization_id, slug, name, category, department, description)
VALUES
(
  'b0000000-0000-0000-0000-000000000001',
  'a0000000-0000-0000-0000-000000000001',
  'coding-society',
  'Campus Coding Society',
  'Student Chapter',
  'Dept. of Computer Science & Engineering',
  'Student chapter promoting competitive programming, open source, and software engineering skills.'
),
(
  'b0000000-0000-0000-0000-000000000002',
  'a0000000-0000-0000-0000-000000000001',
  'nss-unit-3',
  'National Service Scheme (NSS Unit #3)',
  'Welfare Cell',
  'Student Welfare Board',
  'Dedicated to community service, blood donation drives, literacy camps, and public health awareness.'
),
(
  'b0000000-0000-0000-0000-000000000003',
  'a0000000-0000-0000-0000-000000000001',
  'sports-board',
  'Department of Physical Education & Sports Board',
  'Sports Council',
  'Physical Education Department',
  'Organizes annual inter-department tournaments, athletics meets, and campus fitness training.'
),
(
  'b0000000-0000-0000-0000-000000000004',
  'a0000000-0000-0000-0000-000000000001',
  'robotics-society',
  'Robotics & Automation Society (RAS)',
  'Technical Club',
  'Dept. of Electrical & Electronics',
  'Hands-on technical group building rovers, drones, IoT devices, and automation prototypes.'
),
(
  'b0000000-0000-0000-0000-000000000005',
  'a0000000-0000-0000-0000-000000000001',
  'innovation-cell',
  'Student Innovation & Entrepreneurship Cell',
  'Council',
  'Dean of Academics & Incubation Hub',
  'Fosters startup ideation, campus hackathons, product prototyping, and angel investor pitching.'
)
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 3. Fictional Sample Events
-- Start and end timestamps are derived directly from the published schedule text.
-- All sample events are flagged with is_demo = true.
-- ------------------------------------------------------------------------------
INSERT INTO public.events (
  id,
  organization_id,
  hosting_group_id,
  slug,
  title,
  category,
  status,
  is_blocked,
  starts_at,
  ends_at,
  location,
  venue_type,
  capacity,
  eligibility,
  short_description,
  description,
  highlights,
  prerequisites,
  faculty_coordinator,
  student_lead,
  registration_url,
  registration_label,
  is_demo
) VALUES
(
  -- Event 1: Hands-on ML Workshop
  -- Stated Schedule: Saturday, Oct 24, 2026, 10:00 AM – 1:30 PM IST (3.5 hours)
  'c0000000-0000-0000-0000-000000000001',
  'a0000000-0000-0000-0000-000000000001',
  'b0000000-0000-0000-0000-000000000001',
  'ai-ml-workshop-2026',
  'Hands-on Workshop: Practical Machine Learning with Python',
  'Workshops',
  'published',
  false,
  '2026-10-24 10:00:00+05:30',
  '2026-10-24 13:30:00+05:30',
  'Advanced Computing Lab 3, 2nd Floor, IT Block',
  'Computer Lab (Air Conditioned)',
  '60 Students (First-come basis)',
  'Open to 2nd, 3rd, and 4th Year Engineering students',
  'A practical crash course on tabular data analysis using pandas, feature preprocessing, and training basic classification models using scikit-learn.',
  'This student-led interactive workshop guides participants through the practical workflow of machine learning. Rather than focusing solely on mathematics, attendees will write Python code to clean datasets, engineer features, evaluate classification models, and visualize metrics. Bring your laptop with Anaconda or VS Code pre-installed.',
  ARRAY[
    'Data preparation & handling missing values with pandas',
    'Training Decision Trees and Random Forests on sample dataset',
    'Model performance evaluation: Precision, Recall, and ROC curves',
    'Digital certificate of participation issued by Coding Society'
  ],
  'Basic knowledge of Python programming (loops, functions, and lists).',
  'Dr. V. Ramanathan (CSE Dept.)',
  'Aarav Sharma (3rd Year CSE)',
  NULL,
  NULL,
  true
),
(
  -- Event 2: NSS Blood Donation Camp
  -- Stated Schedule: Wednesday, Oct 28, 2026, 9:00 AM – 4:30 PM IST (7.5 hours)
  'c0000000-0000-0000-0000-000000000002',
  'a0000000-0000-0000-0000-000000000001',
  'b0000000-0000-0000-0000-000000000002',
  'nss-blood-donation-2026',
  'Annual Campus Blood Donation Camp & Health Screening',
  'NSS Volunteering',
  'published',
  false,
  '2026-10-28 09:00:00+05:30',
  '2026-10-28 16:30:00+05:30',
  'Auditorium Foyer & Health Center, Ground Floor, Main Block',
  'Indoor Campus Auditorium',
  'Unlimited Donors • 40 Student Volunteer slots',
  'Donors must be 18+ years, weight >= 50kg, and medically fit',
  'Join the campus NSS unit in organizing the annual voluntary blood donation drive. Student volunteers assist in registration, refreshments, and donor care.',
  'Every year, our campus NSS unit partners with certified medical practitioners from the government blood bank to collect vital blood units for local emergency hospitals. Student volunteers will manage registration desks, oversee hydration stations, guide donors through medical check-ups, and distribute donor cards and refreshers.',
  ARRAY[
    'Comprehensive donor health screening (HB test, BP, BMI check)',
    'Certified donor certificate & official donor card issued',
    'Juice, energy snacks, and resting lounge provided for all donors',
    'NSS activity hours logged for registered student volunteers'
  ],
  'Good health. Have a hearty breakfast at least 1 hour before donating.',
  'Prof. Anjali Deshmukh (NSS Program Officer)',
  'Pooja Verma (Final Year ECE)',
  NULL,
  NULL,
  true
),
(
  -- Event 3: Badminton Championship
  -- Stated Schedule: Friday, Nov 06, 2026, 8:30 AM – 5:30 PM IST (9 hours)
  'c0000000-0000-0000-0000-000000000003',
  'a0000000-0000-0000-0000-000000000001',
  'b0000000-0000-0000-0000-000000000003',
  'inter-dept-badminton-2026',
  'Inter-Department Badminton Championship (Men & Women)',
  'Sports',
  'published',
  false,
  '2026-11-06 08:30:00+05:30',
  '2026-11-06 17:30:00+05:30',
  'Indoor Sports Complex, Court 1 & 2',
  'Synthetic Wooden Badminton Courts',
  '16 Teams per branch category',
  'Current enrolled students with valid College ID Card',
  'Annual knockout badminton tournament covering Men’s Singles, Women’s Singles, and Mixed Doubles across all engineering branches.',
  'The Department of Physical Education invites all departmental teams to compete in the 2026 Badminton Championship. Matches will be conducted according to standard Badminton World Federation (BWF) rally point rules in a best-of-3 format (15 points in preliminary rounds, 21 points for semifinals & finals). Medals and the Rolling Trophy will be presented during the evening valedictory.',
  ARRAY[
    'Categories: Men Singles, Women Singles, Mixed Doubles',
    'Standard Yonex Mavis 350 shuttles provided by the sports department',
    'Official referees and electronic scoreboards',
    'Trophies for Winners & Runners-up; certificates for all participants'
  ],
  'Non-marking badminton shoes are strictly mandatory on the synthetic courts.',
  'Coach Rajesh Patil (Sports Director)',
  'Kunal Patil (Sports Secretary)',
  NULL,
  NULL,
  true
),
(
  -- Event 4: ESP32 & IoT Robotics Bootcamp
  -- Stated Schedule: Saturday Nov 14 9:30 AM – Sunday Nov 15 4:30 PM IST (2-day bootcamp)
  'c0000000-0000-0000-0000-000000000004',
  'a0000000-0000-0000-0000-000000000001',
  'b0000000-0000-0000-0000-000000000004',
  'embedded-robotics-bootcamp-2026',
  'ESP32 & IoT Robotics 2-Day Weekend Bootcamp',
  'Workshops',
  'published',
  false,
  '2026-11-14 09:30:00+05:30',
  '2026-11-15 16:30:00+05:30',
  'Mechatronics Lab 102, Engineering Workshop Block',
  'Hardware Embedded Systems Lab',
  '40 Participants (Working in pairs of 2)',
  'Open to all branches. Beginners welcome.',
  'Learn how to interface sensors, Wi-Fi modules, and motor drivers with the ESP32 microcontroller to build an IoT-enabled mobile rover.',
  'A complete hands-on weekend bootcamp covering circuit prototyping, GPIO configuration, Wi-Fi telemetry over MQTT, and motor control. Participants will be provided with an ESP32 development board, ultrasonic sensors, motor shields, and chassis kit to assemble during the session. By Sunday evening, you will control your rover through a local web dashboard.',
  ARRAY[
    'Takeaway project code templates & hardware breadboard diagrams',
    'ESP32 Wi-Fi web-server creation for wireless telemetry',
    'Mini obstacle-avoidance track competition at the end of Day 2',
    'Certificate from Robotics & Automation Society'
  ],
  'Laptop with Arduino IDE 2.0 installed. Micro-USB programming cable.',
  'Prof. S. Kulkarni (EEE Dept.)',
  'Meera Nair (3rd Year ECE)',
  NULL,
  NULL,
  true
),
(
  -- Event 5: Native Tree Plantation Drive
  -- Stated Schedule: Saturday, Nov 21, 2026, 7:30 AM – 11:30 AM IST (4 hours)
  'c0000000-0000-0000-0000-000000000005',
  'a0000000-0000-0000-0000-000000000001',
  'b0000000-0000-0000-0000-000000000002',
  'nss-green-campus-drive-2026',
  'Green Campus Initiative: Native Tree Plantation Drive',
  'NSS Volunteering',
  'published',
  false,
  '2026-11-21 07:30:00+05:30',
  '2026-11-21 11:30:00+05:30',
  'North Perimeter Boundary & Botanical Garden, Campus',
  'Outdoor Campus Grounds',
  '60 Volunteers needed',
  'Open to all students, faculty members, and campus residents',
  'Contribute to our campus ecosystem by planting 150 native tree saplings and installing drip-watering collars along the perimeter fence.',
  'Join student volunteers in making our college greener! We will plant indigenous trees (Neem, Peepal, Gulmohar, and Jamun) suited for our local soil. Volunteers will prepare planting beds, stake saplings, mulching, and affix QR tags with tree species information for our digital botanical catalog. Light breakfast and energy drinks will be served.',
  ARRAY[
    'Hands-on guidance on native plant conservation & composting',
    'Volunteering hours credit for NSS enrolled students',
    'Morning breakfast & refreshment pack provided to all volunteers',
    'Adoption badge: you can name and care for your planted sapling'
  ],
  'Comfortable clothing suitable for outdoor gardening and covered shoes.',
  'Dr. Ramesh Gupta (Dean Student Affairs)',
  'Devika Menon (3rd Year Civil)',
  NULL,
  NULL,
  true
),
(
  -- Event 6: HackNova 24-Hour Hackathon
  -- Stated Schedule: Friday, Nov 27 10:00 AM – Saturday Nov 28 10:00 AM IST (24 hours non-stop)
  'c0000000-0000-0000-0000-000000000006',
  'a0000000-0000-0000-0000-000000000001',
  'b0000000-0000-0000-0000-000000000005',
  'hacknova-hackathon-2026',
  'HackNova 2026: 24-Hour Inter-College Innovation Hackathon',
  'Technical Fest',
  'published',
  false,
  '2026-11-27 10:00:00+05:30',
  '2026-11-28 10:00:00+05:30',
  'Central Auditorium & Incubation Hub, 4th Floor',
  'Auditorium & Incubation Coworking Hall',
  '40 Teams (2 to 4 members per team)',
  'Undergraduate students from any recognized college/university',
  'Form a team and build prototype solutions for Smart Campus, Healthcare Access, and Sustainable Energy in an exhilarating 24-hour sprint.',
  'HackNova brings together coders, designers, hardware hackers, and domain thinkers for a 24-hour continuous sprint. Mentors from leading tech firms will conduct checkpoint reviews. High-speed Wi-Fi, midnight pizza, caffeine stations, and quiet resting zones are arranged inside the innovation center. Cash prizes and incubation grants for the top 3 teams.',
  ARRAY[
    'Three Problem Tracks: Smart Campus, Healthcare, and Sustainable Tech',
    'Mid-sprint code mentoring sessions with alumni tech leads',
    'Full meals, midnight pizza, beverages, and bean-bag rest pods provided',
    'Exciting cash prizes and incubation pilot opportunities'
  ],
  'Teams must bring their own laptops, chargers, and hardware components.',
  'Dr. Priya Sundaram (Incubation Center In-Charge)',
  'Siddharth Rao (President, Innovation Cell)',
  NULL,
  NULL,
  true
),
(
  -- Verification Record A: Internal Draft Event (Tests RLS Security: Must NEVER appear publicly)
  'c0000000-0000-0000-0000-000000000098',
  'a0000000-0000-0000-0000-000000000001',
  'b0000000-0000-0000-0000-000000000001',
  'unapproved-draft-seminar-2026',
  '[DRAFT] Unapproved Proposed Tech Talk',
  'Workshops',
  'draft',
  false,
  '2026-12-05 14:00:00+05:30',
  '2026-12-05 16:00:00+05:30',
  'Classroom 401',
  'Classroom',
  '30 Students',
  'Draft only',
  'Draft event pending faculty coordinator approval.',
  'Full draft details awaiting review.',
  ARRAY['Draft Agenda Item'],
  'None',
  'Pending Coordinator',
  'Draft Lead',
  NULL,
  NULL,
  true
),
(
  -- Verification Record B: Moderated Blocked Event (Tests RLS Security: Must NEVER appear publicly)
  'c0000000-0000-0000-0000-000000000099',
  'a0000000-0000-0000-0000-000000000001',
  'b0000000-0000-0000-0000-000000000003',
  'policy-violating-gathering-2026',
  '[BLOCKED] Unauthorized After-Hours Gathering',
  'Sports',
  'published',
  true,  -- BLOCKED by campus moderation
  '2026-12-10 18:00:00+05:30',
  '2026-12-10 21:00:00+05:30',
  'Main Ground',
  'Outdoor',
  'Unknown',
  'Unauthorized',
  'Blocked by college administration for policy violations.',
  'Full details blocked.',
  ARRAY['Blocked'],
  'None',
  'N/A',
  'N/A',
  NULL,
  NULL,
  true
)
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------------------------
-- 4. Sample Moderation Action Audit Record
-- Records the private moderation reason for Blocked Verification Record B.
-- Note: action is 'block', preserving target_event_id permanently.
-- ------------------------------------------------------------------------------
INSERT INTO public.moderation_actions (
  id,
  organization_id,
  target_event_id,
  event_id,
  action,
  reason
) VALUES (
  'd0000000-0000-0000-0000-000000000001',
  'a0000000-0000-0000-0000-000000000001',
  'c0000000-0000-0000-0000-000000000099',
  'c0000000-0000-0000-0000-000000000099',
  'block',
  'Event violates campus safety guidelines for unauthorized night gatherings.'
)
ON CONFLICT (id) DO NOTHING;

COMMIT;
