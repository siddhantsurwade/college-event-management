/**
 * Fictional Demo Events Data for Campus Events Portal
 * 
 * All events listed below are fictional demonstration records created
 * for project demonstration. All dates are future dates relative to October 2026.
 * Registration links are marked unavailable ("Registration link coming soon")
 * to avoid directing students to unrelated forms.
 */

export const DEMO_EVENTS = [
  {
    id: 'ai-ml-workshop-2026',
    title: 'Hands-on Workshop: Practical Machine Learning with Python',
    category: 'Workshops',
    organizer: 'Campus Coding Society',
    organizerSubtitle: 'Student Chapter • Dept. of Computer Science & Engineering',
    facultyCoordinator: 'Dr. V. Ramanathan (CSE Dept.)',
    studentLead: 'Aarav Sharma (3rd Year CSE)',
    date: 'Saturday, October 24, 2026',
    time: '10:00 AM – 1:30 PM IST',
    isoDate: '2026-10-24T10:00:00',
    location: 'Advanced Computing Lab 3, 2nd Floor, IT Block',
    venueType: 'Computer Lab (Air Conditioned)',
    capacity: '60 Students (First-come basis)',
    eligibility: 'Open to 2nd, 3rd, and 4th Year Engineering students',
    shortDescription:
      'A practical crash course on tabular data analysis using pandas, feature preprocessing, and training basic classification models using scikit-learn.',
    description:
      'This student-led interactive workshop guides participants through the practical workflow of machine learning. Rather than focusing solely on mathematics, attendees will write Python code to clean datasets, engineer features, evaluate classification models, and visualize metrics. Bring your laptop with Anaconda or VS Code pre-installed.',
    highlights: [
      'Data preparation & handling missing values with pandas',
      'Training Decision Trees and Random Forests on sample dataset',
      'Model performance evaluation: Precision, Recall, and ROC curves',
      'Digital certificate of participation issued by Coding Society',
    ],
    prerequisites: 'Basic knowledge of Python programming (loops, functions, and lists).',
    registrationUrl: null, // Fictional demo: link marked unavailable to prevent redirection to unrelated forms
    registrationLabel: null,
    isExternal: false,
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
    themeGradient: 'from-blue-600 to-indigo-700',
  },
  {
    id: 'nss-blood-donation-2026',
    title: 'Annual Campus Blood Donation Camp & Health Screening',
    category: 'NSS Volunteering',
    organizer: 'National Service Scheme (NSS Unit #3)',
    organizerSubtitle: 'In collaboration with District Red Cross Society',
    facultyCoordinator: 'Prof. Anjali Deshmukh (NSS Program Officer)',
    studentLead: 'Pooja Verma (Final Year ECE)',
    date: 'Wednesday, October 28, 2026',
    time: '9:00 AM – 4:30 PM IST',
    isoDate: '2026-10-28T09:00:00',
    location: 'Auditorium Foyer & Health Center, Ground Floor, Main Block',
    venueType: 'Indoor Campus Auditorium',
    capacity: 'Unlimited Donors • 40 Student Volunteer slots',
    eligibility: 'Donors must be 18+ years, weight >= 50kg, and medically fit',
    shortDescription:
      'Join the campus NSS unit in organizing the annual voluntary blood donation drive. Student volunteers assist in registration, refreshments, and donor care.',
    description:
      'Every year, our campus NSS unit partners with certified medical practitioners from the government blood bank to collect vital blood units for local emergency hospitals. Student volunteers will manage registration desks, oversee hydration stations, guide donors through medical check-ups, and distribute donor cards and refreshers.',
    highlights: [
      'Comprehensive donor health screening (HB test, BP, BMI check)',
      'Certified donor certificate & official donor card issued',
      'Juice, energy snacks, and resting lounge provided for all donors',
      'NSS activity hours logged for registered student volunteers',
    ],
    prerequisites: 'Good health. Have a hearty breakfast at least 1 hour before donating.',
    registrationUrl: null, // Fictional demo: link marked unavailable to prevent redirection to unrelated forms
    registrationLabel: null,
    isExternal: false,
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
    themeGradient: 'from-rose-600 to-red-700',
  },
  {
    id: 'inter-dept-badminton-2026',
    title: 'Inter-Department Badminton Championship (Men & Women)',
    category: 'Sports',
    organizer: 'Department of Physical Education & Sports Board',
    organizerSubtitle: 'Campus Annual Sports League 2026',
    facultyCoordinator: 'Coach Rajesh Patil (Sports Director)',
    studentLead: 'Kunal Patil (Sports Secretary)',
    date: 'Friday, November 06, 2026',
    time: '8:30 AM – 5:30 PM IST',
    isoDate: '2026-11-06T08:30:00',
    location: 'Indoor Sports Complex, Court 1 & 2',
    venueType: 'Synthetic Wooden Badminton Courts',
    capacity: '16 Teams per branch category',
    eligibility: 'Current enrolled students with valid College ID Card',
    shortDescription:
      'Annual knockout badminton tournament covering Men’s Singles, Women’s Singles, and Mixed Doubles across all engineering branches.',
    description:
      'The Department of Physical Education invites all departmental teams to compete in the 2026 Badminton Championship. Matches will be conducted according to standard Badminton World Federation (BWF) rally point rules in a best-of-3 format (15 points in preliminary rounds, 21 points for semifinals & finals). Medals and the Rolling Trophy will be presented during the evening valedictory.',
    highlights: [
      'Categories: Men Singles, Women Singles, Mixed Doubles',
      'Standard Yonex Mavis 350 shuttles provided by the sports department',
      'Official referees and electronic scoreboards',
      'Trophies for Winners & Runners-up; certificates for all participants',
    ],
    prerequisites: 'Non-marking badminton shoes are strictly mandatory on the synthetic courts.',
    registrationUrl: null, // Fictional demo: link marked unavailable
    registrationLabel: null,
    isExternal: false,
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    themeGradient: 'from-emerald-600 to-teal-700',
  },
  {
    id: 'embedded-robotics-bootcamp-2026',
    title: 'ESP32 & IoT Robotics 2-Day Weekend Bootcamp',
    category: 'Workshops',
    organizer: 'Robotics & Automation Society (RAS)',
    organizerSubtitle: 'Technical Club • Dept. of Electrical & Electronics',
    facultyCoordinator: 'Prof. S. Kulkarni (EEE Dept.)',
    studentLead: 'Meera Nair (3rd Year ECE)',
    date: 'Saturday & Sunday, Nov 14–15, 2026',
    time: '9:30 AM – 4:30 PM IST (Both days)',
    isoDate: '2026-11-14T09:30:00',
    location: 'Mechatronics Lab 102, Engineering Workshop Block',
    venueType: 'Hardware Embedded Systems Lab',
    capacity: '40 Participants (Working in pairs of 2)',
    eligibility: 'Open to all branches. Beginners welcome.',
    shortDescription:
      'Learn how to interface sensors, Wi-Fi modules, and motor drivers with the ESP32 microcontroller to build an IoT-enabled mobile rover.',
    description:
      'A complete hands-on weekend bootcamp covering circuit prototyping, GPIO configuration, Wi-Fi telemetry over MQTT, and motor control. Participants will be provided with an ESP32 development board, ultrasonic sensors, motor shields, and chassis kit to assemble during the session. By Sunday evening, you will control your rover through a local web dashboard.',
    highlights: [
      'Takeaway project code templates & hardware breadboard diagrams',
      'ESP32 Wi-Fi web-server creation for wireless telemetry',
      'Mini obstacle-avoidance track competition at the end of Day 2',
      'Certificate from Robotics & Automation Society',
    ],
    prerequisites: 'Laptop with Arduino IDE 2.0 installed. Micro-USB programming cable.',
    registrationUrl: null, // Fictional demo: link marked unavailable to prevent redirection to unrelated forms
    registrationLabel: null,
    isExternal: false,
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    themeGradient: 'from-amber-600 to-orange-700',
  },
  {
    id: 'nss-green-campus-drive-2026',
    title: 'Green Campus Initiative: Native Tree Plantation Drive',
    category: 'NSS Volunteering',
    organizer: 'NSS Unit in collaboration with Campus Eco Club',
    organizerSubtitle: 'Student Welfare & Campus Sustainability Cell',
    facultyCoordinator: 'Dr. Ramesh Gupta (Dean Student Affairs)',
    studentLead: 'Devika Menon (3rd Year Civil)',
    date: 'Saturday, November 21, 2026',
    time: '7:30 AM – 11:30 AM IST',
    isoDate: '2026-11-21T07:30:00',
    location: 'North Perimeter Boundary & Botanical Garden, Campus',
    venueType: 'Outdoor Campus Grounds',
    capacity: '60 Volunteers needed',
    eligibility: 'Open to all students, faculty members, and campus residents',
    shortDescription:
      'Contribute to our campus ecosystem by planting 150 native tree saplings and installing drip-watering collars along the perimeter fence.',
    description:
      'Join student volunteers in making our college greener! We will plant indigenous trees (Neem, Peepal, Gulmohar, and Jamun) suited for our local soil. Volunteers will prepare planting beds, stake saplings, mulching, and affix QR tags with tree species information for our digital botanical catalog. Light breakfast and energy drinks will be served.',
    highlights: [
      'Hands-on guidance on native plant conservation & composting',
      'Volunteering hours credit for NSS enrolled students',
      'Morning breakfast & refreshment pack provided to all volunteers',
      'Adoption badge: you can name and care for your planted sapling',
    ],
    prerequisites: 'Comfortable clothing suitable for outdoor gardening and covered shoes.',
    registrationUrl: null, // Fictional demo: link marked unavailable
    registrationLabel: null,
    isExternal: false,
    badgeColor: 'bg-lime-100 text-lime-800 border-lime-200',
    themeGradient: 'from-emerald-700 to-green-800',
  },
  {
    id: 'hacknova-hackathon-2026',
    title: 'HackNova 2026: 24-Hour Inter-College Innovation Hackathon',
    category: 'Technical Fest',
    organizer: 'Student Innovation & Entrepreneurship Cell',
    organizerSubtitle: 'Supported by Alumni Innovation Fund',
    facultyCoordinator: 'Dr. Priya Sundaram (Incubation Center In-Charge)',
    studentLead: 'Siddharth Rao (President, Innovation Cell)',
    date: 'Friday–Saturday, Nov 27–28, 2026',
    time: '10:00 AM Friday onwards (24 Hours non-stop)',
    isoDate: '2026-11-27T10:00:00',
    location: 'Central Auditorium & Incubation Hub, 4th Floor',
    venueType: 'Auditorium & Incubation Coworking Hall',
    capacity: '40 Teams (2 to 4 members per team)',
    eligibility: 'Undergraduate students from any recognized college/university',
    shortDescription:
      'Form a team and build prototype solutions for Smart Campus, Healthcare Access, and Sustainable Energy in an exhilarating 24-hour sprint.',
    description:
      'HackNova brings together coders, designers, hardware hackers, and domain thinkers for a 24-hour continuous sprint. Mentors from leading tech firms will conduct checkpoint reviews. High-speed Wi-Fi, midnight pizza, caffeine stations, and quiet resting zones are arranged inside the innovation center. Cash prizes and incubation grants for the top 3 teams.',
    highlights: [
      'Three Problem Tracks: Smart Campus, Healthcare, and Sustainable Tech',
      'Mid-sprint code mentoring sessions with alumni tech leads',
      'Full meals, midnight pizza, beverages, and bean-bag rest pods provided',
      'Exciting cash prizes and incubation pilot opportunities',
    ],
    prerequisites: 'Teams must bring their own laptops, chargers, and hardware components.',
    registrationUrl: null, // Fictional demo: link marked unavailable to prevent redirection to unrelated forms
    registrationLabel: null,
    isExternal: false,
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
    themeGradient: 'from-purple-600 to-violet-800',
  },
]

export const CATEGORIES = [
  'All',
  'Workshops',
  'Sports',
  'NSS Volunteering',
  'Technical Fest',
]
