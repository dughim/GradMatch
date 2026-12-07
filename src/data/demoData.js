
// ==========================================
// STUDENT DATA
// ==========================================

export const initialPeople = [
  {
    id: 1,
    name: 'Ayham Abdallat',
    major: 'Computer Science',
    year: '4th Year',

    skills: ['React', 'Python', 'Machine Learning'],
    interests: ['AI', 'Web Applications'],

    bio: 'Computer Science student interested in building practical AI-powered applications.',

    email: 'ayham@example.edu',
    phone: '+962790000001',

    match: 98,
    reason: 'Best overall match based on skills, interests, and project preferences.',
  },

  {
    id: 2,
    name: 'Taima Talafha',
    major: 'Computer Science',
    year: '4th Year',

    skills: ['UI/UX', 'Figma', 'Data Base'],
    interests: ['Web Development', ],

    bio: 'Interested in user-centered design, research, and web application development.',

    email: 'taima@example.edu',
    phone: '+962790000002',

    match: 94,
    reason: 'Strong design and research contribution.',
  },

  {
    id: 4,
    name: 'Zain Talafha',
    major: 'Computer Science',
    year: '4th Year',

    skills: ['JavaScript', 'Mobile Development', 'Testing'],
    interests: ['Mobile Applications', 'Web Development'],

    bio: 'Enjoys application development and software testing.',

    email: 'zain@example.edu',
    phone: '+962790000004',

    match: 92,
    reason: 'Adds application development and testing experience.',
  },

  {
    id: 3,
    name: 'Ahmad Azzam',
    major: 'Computer Science',
    year: '4th Year',

    skills: ['Python', 'SQL', 'Data Science'],
    interests: ['AI', 'Data Science'],

    bio: 'Focused on data science, databases, and machine-learning projects.',

    email: 'ahmad@example.edu',
    phone: '+962790000003',

    match: 67,
    reason: 'Strong technical and data-analysis skills.',
  },

  {
    id: 5,
    name: 'Bassam Omari',
    major: 'Computer Science',
    year: '4th Year',

    // Student Skills
    skills: ['AI', 'Image Processing'],

    // Student Interests
    interests: [
      'Digital Image Processing',
      'Image Processing Applications',
    ],

    // Project Preferences
    preferences:
      'Prefers graduation projects focused on digital image processing and practical image processing applications.',

    bio: 'Interested in applying digital image processing techniques to practical applications.',

    // Contact Information
    email: 'bassam@example.edu',
    phone: '+962790000005',

    // Matching Information
    match: 42,
    reason: 'A different specialization; currently the lowest match in this sample.',
  },
];


// ==========================================
// TEAM DATA
// ==========================================

export const currentStudent = {
  id: 'current-student',
  name: 'Mohammad Al-Dughaim',
  skills: ['Python', 'React'],
};

const teamMemberProfiles = {
  ayham: {
    id: 1,
    name: 'Ayham Abdallat',
    skills: ['React', 'Python', 'Machine Learning'],
    match: 98,
  },
  taima: {
    id: 2,
    name: 'Taima Talafha',
    skills: ['UI/UX', 'Figma', 'Research'],
    match: 94,
  },
  ahmad: {
    id: 3,
    name: 'Ahmad Azzam',
    skills: ['Python', 'SQL', 'Data Science'],
    match: 67,
  },
  zain: {
    id: 4,
    name: 'Zain Talafha',
    skills: ['JavaScript', 'Mobile Development', 'Testing'],
    match: 92,
  },
  bassam: {
    id: 5,
    name: 'Bassam Omari',
    skills: ['AI', 'Image Processing'],
    match: 42,
  },
};

const teamMember = (profile, role = 'Member') => ({ ...profile, role });

export const initialTeams = [
  {
    id: 1,
    name: 'AI Healthcare Team',
    domain: 'Artificial Intelligence',
    members: [
      teamMember(teamMemberProfiles.taima, 'Team Leader'),
      teamMember(teamMemberProfiles.zain),
    ],
    size: 4,
    status: 'Recruiting Members',
    visibility: 'Public',
    tags: ['AI', 'Healthcare', 'Web'],
    description:
      'A graduation project focused on applying AI in the healthcare field.',
  },

  {
    id: 2,
    name: 'Smart Education Team',
    domain: 'Education Technology',
    members: [
      teamMember(teamMemberProfiles.bassam, 'Team Leader'),
      teamMember(teamMemberProfiles.ahmad),
    ],
    size: 3,
    status: 'Recruiting Members',
    visibility: 'Invite Only',
    tags: ['AI', 'Education', 'React'],
    description:
      'Building intelligent tools that improve personalized learning.',
  },

  {
    id: 3,
    name: 'Secure Campus Team',
    domain: 'Cybersecurity',
    members: [
      teamMember(teamMemberProfiles.taima),
      teamMember(teamMemberProfiles.zain),
      teamMember(currentStudent, 'Team Leader'),
      teamMember(teamMemberProfiles.ayham),
    ],
    size: 4,
    status: 'Full',
    visibility: 'Private',
    tags: ['Security', 'Networks', 'IoT'],
    description:
      'Exploring practical cybersecurity solutions for campus systems.',
  },
];
