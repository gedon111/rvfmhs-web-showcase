// Mock API Interceptor for Showcase Mode
// Intercepts window.fetch and simulates a database using localStorage.

const STORAGE_KEY = 'rvfmhs_showcase_db';

const initialDB = {
  sections: [
    { id: 'g7-sampaguita',  grade: 7,  name: 'Sampaguita',  strand: '—', adviser: 'Ma. Clara Santos' },
    { id: 'g7-ilang-ilang', grade: 7,  name: 'Ilang-Ilang', strand: '—', adviser: 'Jose Reyes' },
    { id: 'g8-narra',       grade: 8,  name: 'Narra',       strand: '—', adviser: 'Ana Dela Cruz' },
    { id: 'g8-molave',      grade: 8,  name: 'Molave',      strand: '—', adviser: 'Ben Torres' },
    { id: 'g9-acacia',      grade: 9,  name: 'Acacia',      strand: '—', adviser: 'Carmen Flores' },
    { id: 'g9-banaba',      grade: 9,  name: 'Banaba',      strand: '—', adviser: 'Diego Ramos' },
    { id: 'g10-mahogany',   grade: 10, name: 'Mahogany',    strand: '—', adviser: 'Elena Cruz' },
    { id: 'g10-yakal',      grade: 10, name: 'Yakal',       strand: '—', adviser: 'Felix Mendoza' }
  ],
  students: [
    // G7 Sampaguita
    { id: 10001, name: 'DELA CRUZ, FAITH JANNY BIANCA', lrn: '101010101010', grade_level: 'GRADE 7', section_name: 'Sampaguita', adviser_name: 'Ma. Clara Santos', section_id: 'g7-sampaguita' },
    { id: 10002, name: 'SANTOS, JUAN CARLOS A.', lrn: '101010101011', grade_level: 'GRADE 7', section_name: 'Sampaguita', adviser_name: 'Ma. Clara Santos', section_id: 'g7-sampaguita' },
    { id: 10003, name: 'REYES, BENJAMIN P.', lrn: '101010101012', grade_level: 'GRADE 7', section_name: 'Sampaguita', adviser_name: 'Ma. Clara Santos', section_id: 'g7-sampaguita' },
    
    // G7 Ilang-Ilang
    { id: 10004, name: 'GONZALES, MARIA CLARA S.', lrn: '101010101013', grade_level: 'GRADE 7', section_name: 'Ilang-Ilang', adviser_name: 'Jose Reyes', section_id: 'g7-ilang-ilang' },
    { id: 10005, name: 'FLORES, CRISTIAN B.', lrn: '101010101014', grade_level: 'GRADE 7', section_name: 'Ilang-Ilang', adviser_name: 'Jose Reyes', section_id: 'g7-ilang-ilang' },
    
    // G8 Narra
    { id: 10006, name: 'ALCANTARA, SOPHIA M.', lrn: '101010101015', grade_level: 'GRADE 8', section_name: 'Narra', adviser_name: 'Ana Dela Cruz', section_id: 'g8-narra' },
    { id: 10007, name: 'BALTAZAR, ETHAN J.', lrn: '101010101016', grade_level: 'GRADE 8', section_name: 'Narra', adviser_name: 'Ana Dela Cruz', section_id: 'g8-narra' },
    
    // G9 Acacia
    { id: 10008, name: 'CASTRO, CHLOE D.', lrn: '101010101017', grade_level: 'GRADE 9', section_name: 'Acacia', adviser_name: 'Carmen Flores', section_id: 'g9-acacia' },
    { id: 10009, name: 'DOMINGO, MARKUS L.', lrn: '101010101018', grade_level: 'GRADE 9', section_name: 'Acacia', adviser_name: 'Carmen Flores', section_id: 'g9-acacia' },
    
    // G10 Mahogany
    { id: 10010, name: 'ESTRADA, HANNAH G.', lrn: '101010101019', grade_level: 'GRADE 10', section_name: 'Mahogany', adviser_name: 'Elena Cruz', section_id: 'g10-mahogany' }
  ],
  posts: [
    {
      id: 1,
      title: 'PTA GENERAL ASSEMBLY MEETING',
      content: 'We invite all parents and guardians to join our first General PTA Meeting this Friday at 9:00 AM at the School Gymnasium. Important matters regarding terminal examinations, new school wall policies, and academic calendars will be discussed. Attendance is highly encouraged.',
      author_email: 'principal@rvfmhs.edu.ph',
      author_role: 'super_admin',
      is_pinned: true,
      is_retained: true,
      wall_type: 'school',
      is_anonymous: false,
      media_type: null,
      created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
      topic_slug: null,
      likes_count: 42,
      upvotes_count: 0,
      downvotes_count: 0,
      user_like: false,
      user_vote: 0
    },
    {
      id: 2,
      title: 'FIRST QUARTER EXAMINATIONS SCHEDULE',
      content: 'Please be guided that the First Quarter Examination week is scheduled from July 6 to July 10, 2026. Ensure you have cleared your permits and prepared your writing materials. The exam periods are 7:30 AM to 12:30 NN. Study hard, Victors!',
      author_email: 'principal@rvfmhs.edu.ph',
      author_role: 'super_admin',
      is_pinned: true,
      is_retained: false,
      wall_type: 'school',
      is_anonymous: false,
      media_type: null,
      created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
      topic_slug: null,
      likes_count: 31,
      upvotes_count: 0,
      downvotes_count: 0,
      user_like: false,
      user_vote: 0
    },
    {
      id: 3,
      title: null,
      content: 'To the person who found my lost scientific calculator in Room 302 and returned it to the guard house: Thank you so much! May God bless your kind heart! I really needed it for our math quiz.',
      author_email: 'Anonymous',
      author_role: 'user',
      is_pinned: false,
      is_retained: false,
      wall_type: 'freedom',
      is_anonymous: true,
      media_type: null,
      created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
      topic_slug: null,
      likes_count: 15,
      upvotes_count: 0,
      downvotes_count: 0,
      user_like: false,
      user_vote: 0
    },
    {
      id: 4,
      title: null,
      content: 'Does anyone have a copy of the reviewer for Grade 9 Science (Chemistry)? Our quiz next week seems super hard. Please drop the link or comment below!',
      author_email: 'student@rvfmhs.edu.ph',
      author_role: 'user',
      is_pinned: false,
      is_retained: false,
      wall_type: 'community',
      is_anonymous: false,
      media_type: null,
      created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
      topic_slug: 'academics',
      likes_count: 8,
      upvotes_count: 12,
      downvotes_count: 1,
      user_like: false,
      user_vote: 0
    }
  ],
  comments: {
    '4': [
      { id: 1, author_email: 'teacher@rvfmhs.edu.ph', author_role: 'admin', content: 'I uploaded the reviewer notes in our Google Classroom code "scig9". Please check the announcements tab.', created_at: new Date(Date.now() - 3600000 * 1.5).toISOString(), parent_id: null, reply_to_name: null, upvotes_count: 5, downvotes_count: 0, user_vote: 0 }
    ]
  },
  topics: [
    { id: 'academics', name: 'Academics & Study Guides', is_approved: true },
    { id: 'lost-found', name: 'Lost & Found', is_approved: true },
    { id: 'sports', name: 'Sports & Clubs', is_approved: true },
    { id: 'general', name: 'General Discussions', is_approved: true }
  ],
  users: [
    { id: 1, email: 'demo@rvfmhs.edu.ph', role: 'super_admin', is_verified: true },
    { id: 2, email: 'principal@rvfmhs.edu.ph', role: 'super_admin', is_verified: true },
    { id: 3, email: 'teacher@rvfmhs.edu.ph', role: 'admin', is_verified: true },
    { id: 4, email: 'student@rvfmhs.edu.ph', role: 'user', is_verified: true }
  ],
  adminRequests: [
    { id: 1, email: 'adviser.cruz@rvfmhs.edu.ph', full_name: 'CRUZ, MARIA L.', designation: 'Grade 9 Adviser', justification: 'Need admin access to register and manage student rosters for G9 Acacia section.', status: 'pending', created_at: new Date(Date.now() - 3600000 * 48).toISOString() }
  ],
  billboardImages: [],
  syncFolderId: '1jJK8e0JvodBw2L2h5IEQUsTkaekYfJWs',
  logs: [
    '[SYSTEM] RVFMHS Virtual Showcase Portal loaded.',
    '[SYSTEM] Local DB hydrated successfully from storage.',
    '[ADMIN] Security authentication module initialized.',
    '[INFO] Database connection status: OK (In-Memory Showcase Mode).'
  ]
};

// Hydrate DB from localStorage or initialize
let db = initialDB;
try {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    db = JSON.parse(data);
  } else {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  }
} catch (e) {
  console.warn('Failed to load showcase DB from localStorage', e);
}

function saveDB() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch (e) {
    console.error('Failed to write showcase DB to localStorage', e);
  }
}

// Log builder helper
function addLog(message) {
  const timestamp = new Date().toLocaleTimeString();
  db.logs.push(`[${timestamp}] ${message}`);
  if (db.logs.length > 150) db.logs.shift();
  saveDB();
}

// Define helper to simulate headers and request bodies
const mockResponse = (body, status = 200, statusText = 'OK') => {
  return new Response(JSON.stringify(body), {
    status,
    statusText,
    headers: { 'Content-Type': 'application/json' }
  });
};

// Intercept window.fetch
const originalFetch = window.fetch;
window.fetch = async function (input, init) {
  const urlStr = typeof input === 'string' ? input : input.url;
  
  // Only intercept '/api/' requests
  if (!urlStr.includes('/api/')) {
    return originalFetch.apply(this, arguments);
  }

  // Parse URL path and query parameters
  const urlObj = new URL(urlStr, window.location.origin);
  const path = urlObj.pathname;
  const method = (init && init.method ? init.method.toUpperCase() : 'GET');
  const params = urlObj.searchParams;

  // Retrieve current user headers for auth simulation
  const adminEmailHeader = init && init.headers ? (init.headers['x-admin-email'] || '') : '';

  try {
    // ----------------------------------------
    // HEALTH CHECK
    // ----------------------------------------
    if (path === '/api/health') {
      return mockResponse({ status: 'healthy', service: 'rvfmhs-portal-showcase' });
    }

    // ----------------------------------------
    // AUTH ENDPOINTS
    // ----------------------------------------
    if (path === '/api/auth/login' && method === 'POST') {
      const { email, password } = JSON.parse(init.body);
      const user = db.users.find(u => u.email === email);
      if (user && (password === 'demo1234' || password === 'admin1234')) {
        addLog(`User Login: Success for ${email}`);
        return mockResponse({
          success: true,
          token: `mock-token-${user.id}`,
          email: user.email,
          role: user.role,
          message: 'Logged in successfully!'
        });
      }
      addLog(`User Login: Failed attempt for ${email}`);
      return mockResponse({ detail: 'Invalid email or password.' }, 400);
    }

    if (path === '/api/auth/register' && method === 'POST') {
      const { email, password } = JSON.parse(init.body);
      if (!email.includes('@') || !email.includes('.')) {
        return mockResponse({ detail: 'Please enter a valid email address.' }, 400);
      }
      // Add or update register request
      let user = db.users.find(u => u.email === email);
      if (user) {
        return mockResponse({ detail: 'An account with this email already exists.' }, 400);
      }
      
      addLog(`Registration request for: ${email}. Code 123456 printed to console.`);
      console.log(`\n=======================================================\n` +
                  `  SHOWCASE MODE VERIFICATION CODE FOR ${email.toUpperCase()}\n` +
                  `  --> 6-DIGIT OTP VERIFICATION CODE: 123456\n` +
                  `=======================================================\n`);
                  
      return mockResponse({
        success: true,
        token: '',
        email,
        role: 'user',
        message: 'One-Time Passcode generated! Please enter verification code 123456.'
      });
    }

    if (path === '/api/auth/verify' && method === 'POST') {
      const { email, otp } = JSON.parse(init.body);
      if (otp !== '123456') {
        return mockResponse({ detail: 'Invalid verification passcode.' }, 400);
      }
      
      let user = db.users.find(u => u.email === email);
      if (!user) {
        // Register new showcase user
        user = {
          id: db.users.length + 1,
          email,
          role: 'user',
          is_verified: true
        };
        db.users.push(user);
        saveDB();
      }
      
      addLog(`User verified: ${email}`);
      return mockResponse({
        success: true,
        token: `mock-token-${user.id}`,
        email: user.email,
        role: user.role,
        message: 'Account verified and signed in successfully!'
      });
    }

    // ----------------------------------------
    // SECTIONS ENDPOINTS
    // ----------------------------------------
    if (path === '/api/sections' && method === 'GET') {
      return mockResponse(db.sections);
    }

    if (path.startsWith('/api/sections/') && method === 'GET') {
      // Fetch specific section or section students
      const parts = path.split('/');
      const sectionId = parts[3];
      
      if (parts[4] === 'students') {
        const roster = db.students.filter(s => s.section_id === sectionId);
        return mockResponse(roster);
      } else {
        const section = db.sections.find(s => s.id === sectionId);
        if (!section) return mockResponse({ detail: 'Section not found.' }, 404);
        return mockResponse(section);
      }
    }

    if (path === '/api/sections' && method === 'POST') {
      // Create new section card (Super Admin only)
      const data = JSON.parse(init.body);
      const existingIdx = db.sections.findIndex(s => s.id === data.id);
      if (existingIdx !== -1) {
        db.sections[existingIdx] = { ...db.sections[existingIdx], ...data };
        addLog(`Updated Section: ${data.name}`);
      } else {
        db.sections.push(data);
        addLog(`Created Section: ${data.name}`);
      }
      saveDB();
      return mockResponse(data);
    }

    if (path.startsWith('/api/sections/') && method === 'PUT') {
      const sectionId = path.split('/')[3];
      const data = JSON.parse(init.body);
      const idx = db.sections.findIndex(s => s.id === sectionId);
      if (idx === -1) return mockResponse({ detail: 'Section not found.' }, 404);

      const oldId = db.sections[idx].id;
      db.sections[idx] = { ...data, id: data.id };

      // Cascade update students
      if (oldId !== data.id) {
        db.students.forEach(s => {
          if (s.section_id === oldId) {
            s.section_id = data.id;
            s.section_name = data.name;
            s.adviser_name = data.adviser;
          }
        });
      }

      saveDB();
      addLog(`Modified Section ID: ${oldId} -> ${data.id}`);
      return mockResponse(db.sections[idx]);
    }

    if (path.startsWith('/api/sections/') && method === 'DELETE') {
      const sectionId = path.split('/')[3];
      db.sections = db.sections.filter(s => s.id !== sectionId);
      db.students = db.students.filter(s => s.section_id !== sectionId);
      saveDB();
      addLog(`Deleted Section & cascading students: ${sectionId}`);
      return mockResponse({ success: true, message: `Section deleted successfully.` });
    }

    // ----------------------------------------
    // STUDENTS ENDPOINTS
    // ----------------------------------------
    if (path === '/api/students/search' && method === 'GET') {
      const query = (params.get('query') || '').trim().toLowerCase().replace(/,/g, '');
      const gradeLevel = params.get('grade_level') || '';
      
      let matches = db.students;
      if (query) {
        matches = matches.filter(s => {
          const normalizedName = s.name.replace(/,/g, '').toLowerCase();
          
          let firstNamePart = '';
          const commaIdx = s.name.indexOf(',');
          const spaceIdx = s.name.indexOf(' ');
          if (commaIdx !== -1) {
            firstNamePart = s.name.slice(commaIdx + 1).replace(/,/g, '').trim().toLowerCase();
          } else if (spaceIdx !== -1) {
            firstNamePart = s.name.slice(spaceIdx + 1).replace(/,/g, '').trim().toLowerCase();
          } else {
            firstNamePart = normalizedName;
          }

          return (
            normalizedName.startsWith(query) ||
            firstNamePart.startsWith(query) ||
            s.lrn.includes(query)
          );
        });
      }
      if (gradeLevel) {
        matches = matches.filter(s => s.grade_level.toLowerCase() === gradeLevel.toLowerCase());
      }
      return mockResponse(matches);
    }

    if (path === '/api/students' && method === 'POST') {
      const data = JSON.parse(init.body);
      const existingIdx = db.students.findIndex(s => s.lrn === data.lrn);
      if (existingIdx !== -1) {
        db.students[existingIdx] = { ...db.students[existingIdx], ...data };
        addLog(`Updated student info: ${data.name}`);
        saveDB();
        return mockResponse(db.students[existingIdx]);
      } else {
        const newStudent = {
          ...data,
          id: Date.now()
        };
        db.students.push(newStudent);
        addLog(`Added new student: ${data.name}`);
        saveDB();
        return mockResponse(newStudent);
      }
    }

    if (path.startsWith('/api/students/') && method === 'DELETE') {
      const studentId = parseInt(path.split('/')[3]);
      db.students = db.students.filter(s => s.id !== studentId);
      saveDB();
      addLog(`Deleted student record: ID ${studentId}`);
      return mockResponse({ success: true, message: 'Student record deleted.' });
    }

    // ----------------------------------------
    // SCHOOL WALL POSTS ENDPOINTS
    // ----------------------------------------
    if (path === '/api/posts' && method === 'GET') {
      const wallType = params.get('wall_type');
      const topicSlug = params.get('topic_slug');
      
      let postsList = db.posts;
      if (wallType) {
        postsList = postsList.filter(p => p.wall_type === wallType);
      }
      if (topicSlug && topicSlug !== 'All') {
        postsList = postsList.filter(p => p.topic_slug === topicSlug);
      }

      // Sort by pinned, then created_at desc
      postsList.sort((a, b) => {
        if (a.is_pinned && !b.is_pinned) return -1;
        if (!a.is_pinned && b.is_pinned) return 1;
        return new Date(b.created_at) - new Date(a.created_at);
      });

      return mockResponse(postsList);
    }

    if (path === '/api/posts' && method === 'POST') {
      const data = JSON.parse(init.body);
      const user = db.users.find(u => u.email === adminEmailHeader) || { role: 'user', email: 'Anonymous' };
      
      const newPost = {
        id: Date.now(),
        title: data.title || null,
        content: data.content,
        author_email: data.is_anonymous ? 'Anonymous' : user.email,
        author_role: data.is_anonymous ? 'user' : user.role,
        is_pinned: (data.wall_type === 'school' && user.role !== 'user'),
        is_retained: false,
        wall_type: data.wall_type,
        is_anonymous: !!data.is_anonymous,
        media_type: data.image_data ? 'image' : (data.video_data ? 'video' : null),
        image_data: data.image_data || null,
        video_data: data.video_data || null,
        created_at: new Date().toISOString(),
        topic_slug: data.topic_slug || null,
        likes_count: 0,
        upvotes_count: 0,
        downvotes_count: 0,
        user_like: false,
        user_vote: 0
      };
      
      db.posts.push(newPost);
      addLog(`Created Wall Post [${data.wall_type}]: by ${newPost.author_email}`);
      saveDB();
      return mockResponse(newPost);
    }

    if (path.startsWith('/api/posts/') && method === 'DELETE') {
      const postId = parseInt(path.split('/')[3]);
      db.posts = db.posts.filter(p => p.id !== postId);
      saveDB();
      addLog(`Deleted Post ID: ${postId}`);
      return mockResponse({ success: true, message: 'Post deleted successfully.' });
    }

    if (path.endsWith('/like') && method === 'POST') {
      const postId = parseInt(path.split('/')[3]);
      const idx = db.posts.findIndex(p => p.id === postId);
      if (idx !== -1) {
        const post = db.posts[idx];
        post.user_like = !post.user_like;
        post.likes_count += post.user_like ? 1 : -1;
        saveDB();
        return mockResponse(post);
      }
    }

    if (path.endsWith('/vote') && method === 'POST') {
      const postId = parseInt(path.split('/')[3]);
      const { vote_type } = JSON.parse(init.body);
      const idx = db.posts.findIndex(p => p.id === postId);
      if (idx !== -1) {
        const post = db.posts[idx];
        if (post.user_vote === vote_type) {
          // undo vote
          if (vote_type === 1) post.upvotes_count--;
          if (vote_type === -1) post.downvotes_count--;
          post.user_vote = 0;
        } else {
          // change vote
          if (post.user_vote === 1) post.upvotes_count--;
          if (post.user_vote === -1) post.downvotes_count--;
          
          if (vote_type === 1) post.upvotes_count++;
          if (vote_type === -1) post.downvotes_count++;
          post.user_vote = vote_type;
        }
        saveDB();
        return mockResponse(post);
      }
    }

    // ----------------------------------------
    // COMMENTS ENDPOINTS
    // ----------------------------------------
    if (path.endsWith('/comments') && method === 'GET') {
      const postId = path.split('/')[3];
      const comms = db.comments[postId] || [];
      return mockResponse(comms);
    }

    if (path.endsWith('/comments') && method === 'POST') {
      const postId = path.split('/')[3];
      const data = JSON.parse(init.body);
      const user = db.users.find(u => u.email === adminEmailHeader) || { role: 'user', email: 'Anonymous' };
      
      const newComment = {
        id: Date.now(),
        author_email: user.email,
        author_role: user.role,
        content: data.content,
        created_at: new Date().toISOString(),
        parent_id: data.parent_id || null,
        reply_to_name: data.reply_to_name || null,
        upvotes_count: 0,
        downvotes_count: 0,
        user_vote: 0
      };

      if (!db.comments[postId]) {
        db.comments[postId] = [];
      }
      db.comments[postId].push(newComment);
      saveDB();
      return mockResponse(newComment);
    }

    if (path.startsWith('/api/comments/') && path.endsWith('/vote') && method === 'POST') {
      const commentId = parseInt(path.split('/')[3]);
      const { vote_type } = JSON.parse(init.body);
      
      // Find comment in all lists
      for (const postId in db.comments) {
        const idx = db.comments[postId].findIndex(c => c.id === commentId);
        if (idx !== -1) {
          const comm = db.comments[postId][idx];
          if (comm.user_vote === vote_type) {
            if (vote_type === 1) comm.upvotes_count--;
            if (vote_type === -1) comm.downvotes_count--;
            comm.user_vote = 0;
          } else {
            if (comm.user_vote === 1) comm.upvotes_count--;
            if (comm.user_vote === -1) comm.downvotes_count--;
            if (vote_type === 1) comm.upvotes_count++;
            if (vote_type === -1) comm.downvotes_count++;
            comm.user_vote = vote_type;
          }
          saveDB();
          return mockResponse(comm);
        }
      }
    }

    // ----------------------------------------
    // TOPICS ENDPOINTS
    // ----------------------------------------
    if (path === '/api/topics' && method === 'GET') {
      return mockResponse(db.topics);
    }

    if (path === '/api/topics' && method === 'POST') {
      const data = JSON.parse(init.body);
      const newTopic = {
        id: data.id,
        name: data.name,
        is_approved: false
      };
      db.topics.push(newTopic);
      addLog(`Proposed Community Topic: ${data.name}`);
      saveDB();
      return mockResponse(newTopic);
    }

    if (path.startsWith('/api/topics/') && path.endsWith('/approve') && method === 'PUT') {
      const topicId = path.split('/')[3];
      const topic = db.topics.find(t => t.id === topicId);
      if (topic) {
        topic.is_approved = true;
        addLog(`Approved Community Topic: ${topic.name}`);
        saveDB();
        return mockResponse(topic);
      }
    }

    // ----------------------------------------
    // SUPER ADMIN AUDIT
    // ----------------------------------------
    if (path.startsWith('/api/superadmin/posts/') && path.endsWith('/audit') && method === 'GET') {
      const postId = parseInt(path.split('/')[4]);
      return mockResponse({
        id: postId,
        ip_address: '192.168.1.144 (Showcase Loopback)',
        device_info: navigator.userAgent + ' (SHOWCASE_BROWSER)'
      });
    }

    // ----------------------------------------
    // USER MANAGEMENT ENDPOINTS
    // ----------------------------------------
    if (path === '/api/users' && method === 'GET') {
      return mockResponse(db.users);
    }

    if (path === '/api/users' && method === 'POST') {
      const data = JSON.parse(init.body);
      const newUser = {
        id: Date.now(),
        email: data.email,
        role: data.role || 'admin',
        is_verified: !!data.is_verified
      };
      db.users.push(newUser);
      addLog(`Created verified staff account: ${data.email}`);
      saveDB();
      return mockResponse(newUser);
    }

    if (path.startsWith('/api/users/') && path.endsWith('/role') && method === 'PUT') {
      const userId = parseInt(path.split('/')[3]);
      const { role } = JSON.parse(init.body);
      const user = db.users.find(u => u.id === userId);
      if (user) {
        user.role = role;
        addLog(`Promoted account: ${user.email} -> ${role}`);
        saveDB();
        return mockResponse(user);
      }
    }

    if (path.startsWith('/api/users/') && path.endsWith('/verify') && method === 'PUT') {
      const userId = parseInt(path.split('/')[3]);
      const { is_verified } = JSON.parse(init.body);
      const user = db.users.find(u => u.id === userId);
      if (user) {
        user.is_verified = is_verified;
        addLog(`Account Verification changed: ${user.email} -> ${is_verified}`);
        saveDB();
        return mockResponse(user);
      }
    }

    if (path.startsWith('/api/users/') && method === 'DELETE') {
      const userId = parseInt(path.split('/')[3]);
      db.users = db.users.filter(u => u.id !== userId);
      saveDB();
      addLog(`Deleted account: ID ${userId}`);
      return mockResponse({ success: true, message: 'User deleted.' });
    }

    // ----------------------------------------
    // ADMIN APPLICATIONS / REQUESTS
    // ----------------------------------------
    if (path === '/api/admin-requests' && method === 'GET') {
      return mockResponse(db.adminRequests);
    }

    if (path === '/api/admin-requests' && method === 'POST') {
      const data = JSON.parse(init.body);
      const newReq = {
        id: Date.now(),
        email: adminEmailHeader,
        full_name: data.full_name,
        designation: data.designation,
        justification: data.justification,
        status: 'pending',
        created_at: new Date().toISOString()
      };
      db.adminRequests.push(newReq);
      addLog(`Staff Admin Application submitted: by ${adminEmailHeader}`);
      saveDB();
      return mockResponse(newReq);
    }

    if (path.startsWith('/api/admin-requests/') && method === 'PUT') {
      const reqId = parseInt(path.split('/')[3]);
      const { status } = JSON.parse(init.body);
      const req = db.adminRequests.find(r => r.id === reqId);
      if (req) {
        req.status = status;
        if (status === 'approved') {
          // Promote requestor to admin
          const u = db.users.find(usr => usr.email === req.email);
          if (u) {
            u.role = 'admin';
            u.is_verified = true;
          } else {
            db.users.push({
              id: Date.now(),
              email: req.email,
              role: 'admin',
              is_verified: true
            });
          }
          addLog(`Approved staff promotion request: ${req.email}`);
        } else {
          addLog(`Rejected promotion request: ${req.email}`);
        }
        saveDB();
        return mockResponse(req);
      }
    }

    if (path === '/api/admin-requests/my-status' && method === 'GET') {
      const myReq = db.adminRequests.find(r => r.email === adminEmailHeader) || null;
      return mockResponse(myReq);
    }

    // ----------------------------------------
    // LOGS STREAMING
    // ----------------------------------------
    if (path === '/api/logs/backend' && method === 'GET') {
      return mockResponse({ logs: db.logs });
    }

    if (path === '/api/logs/frontend' && method === 'GET') {
      return mockResponse({
        logs: [
          `[vite] hot module replacement enabled`,
          `[vite] dev server running at: http://localhost:3000/`,
          `--> Local mock routing layer is active and hijacking /api/*`
        ],
        active: true
      });
    }

    // ----------------------------------------
    // GOOGLE DRIVE SYNC & CONFIG
    // ----------------------------------------
    if (path === '/api/sync/config' && method === 'GET') {
      return mockResponse({ folder_id: db.syncFolderId });
    }

    if (path === '/api/sync/config' && method === 'PUT') {
      const { folder_id } = JSON.parse(init.body);
      db.syncFolderId = folder_id;
      addLog(`Updated Google Folder ID Configuration: ${folder_id}`);
      saveDB();
      return mockResponse({ folder_id });
    }

    if (path === '/api/sync/drive' && method === 'POST') {
      // Simulate spreadsheet sync delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      addLog(`Triggered spreadsheet roster synchronization for folder ${db.syncFolderId}`);
      return mockResponse({
        total_sections: db.sections.length,
        total_students: db.students.length,
        details: db.sections.map(s => ({
          section_id: s.id,
          students_count: db.students.filter(stud => stud.section_id === s.id).length,
          adviser: s.adviser
        }))
      });
    }

    // ----------------------------------------
    // BILLBOARD IMAGES MANAGEMENT
    // ----------------------------------------
    if (path === '/api/billboard-images' && method === 'GET') {
      return mockResponse(db.billboardImages);
    }

    if (path === '/api/billboard-images/upload' && method === 'POST') {
      const { filename, image_data } = JSON.parse(init.body);
      // We don't save raw large base64 image strings to localStorage directly to avoid quota limits
      // Instead, we just save the name to show it works, using a generic colored svg mockup
      db.billboardImages.push(filename);
      addLog(`Uploaded Billboard Slide: ${filename}`);
      saveDB();
      return mockResponse({ success: true });
    }

    if (path.startsWith('/api/billboard-images/') && method === 'DELETE') {
      const filename = path.split('/')[3];
      db.billboardImages = db.billboardImages.filter(f => f !== filename);
      addLog(`Deleted Billboard slide image: ${filename}`);
      saveDB();
      return mockResponse({ success: true });
    }

    return mockResponse({ detail: 'Endpoint mock definition not matching' }, 404);
  } catch (error) {
    console.error('Showcase Interceptor Error:', error);
    return mockResponse({ detail: 'Showcase mock internal error: ' + error.message }, 500);
  }
};
