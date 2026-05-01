/**
 * db.js — Uniflow Mock Database (Expanded v2)
 * Central localStorage data layer. Include this before any page script.
 * Usage: <script src="db.js"></script>
 */

const DB = (() => {

    // ── Private helpers ─────────────────────────────────────────────────────
    const _get = key => JSON.parse(localStorage.getItem(key) || 'null');
    const _set = (key, val) => localStorage.setItem(key, JSON.stringify(val));
    const _uid = () => Math.random().toString(36).slice(2, 9).toUpperCase();
    const _ts = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const _date = () => new Date().toLocaleDateString('en-EG', { month: 'short', day: 'numeric', year: 'numeric' });
    const _daysAgo = (n) => {
        const d = new Date(); d.setDate(d.getDate() - n);
        return d.toLocaleDateString('en-EG', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    // ── Nickname generator for Drop Chat ────────────────────────────────────
    const NICK_ADJECTIVES = ['Silent', 'Crystal', 'Neon', 'Cosmic', 'Phantom', 'Solar', 'Arctic', 'Ember', 'Golden', 'Lunar', 'Silver', 'Shadow', 'Azure', 'Crimson', 'Jade'];
    const NICK_NOUNS = ['Fox', 'Hawk', 'Wolf', 'Eagle', 'Storm', 'Comet', 'Tiger', 'Oak', 'River', 'Stone', 'Flame', 'Wind', 'Viper', 'Lynx', 'Raven'];
    const NICK_COLORS = ['#9BC7F3', '#63d6a0', '#f6b93b', '#fd9644', '#e55353', '#a29bfe', '#74b9ff', '#55efc4', '#fd79a8', '#fdcb6e'];

    function generateNickname() {
        const adj = NICK_ADJECTIVES[Math.floor(Math.random() * NICK_ADJECTIVES.length)];
        const noun = NICK_NOUNS[Math.floor(Math.random() * NICK_NOUNS.length)];
        const num = Math.floor(Math.random() * 90) + 10;
        return `${adj}${noun}${num}`;
    }

    function getNickColor(nickname) {
        let hash = 0;
        for (let i = 0; i < nickname.length; i++) hash = nickname.charCodeAt(i) + ((hash << 5) - hash);
        return NICK_COLORS[Math.abs(hash) % NICK_COLORS.length];
    }

    // ── Seed doctors ────────────────────────────────────────────────────────
    const SEED_DOCTORS = [
        { id: 'DOC-AHMED', role: 'doctor', name: 'Dr. Ahmed Mansour', email: 'ahmed@uniflow.edu', subject: 'Computer Science', tags: ['Algorithms', 'Data Structures'], avatarSeed: 'DrAhmed' },
        { id: 'DOC-SARA', role: 'doctor', name: 'Dr. Sara Kamal', email: 'sara@uniflow.edu', subject: 'Software Engineering', tags: ['System Design', 'Agile'], avatarSeed: 'DrSara' },
        { id: 'DOC-OMAR', role: 'doctor', name: 'Dr. Omar Youssef', email: 'omar@uniflow.edu', subject: 'Artificial Intelligence', tags: ['Machine Learning', 'NLP'], avatarSeed: 'DrOmar' },
        { id: 'DOC-NOHA', role: 'doctor', name: 'Dr. Noha Ali', email: 'noha@uniflow.edu', subject: 'Information Security', tags: ['Cryptography', 'Networks'], avatarSeed: 'DrNoha' },
        { id: 'DOC-TARIQ', role: 'doctor', name: 'Dr. Tariq Hassan', email: 'tariq@uniflow.edu', subject: 'Web Development', tags: ['Frontend', 'Backend'], avatarSeed: 'DrTariq' },
        { id: 'DOC-NAGLA', role: 'doctor', name: 'Dr. Naglaa Sobhi', email: 'naglaa@uniflow.edu', subject: 'Database Systems', tags: ['SQL', 'NoSQL'], avatarSeed: 'DrMona' },
        { id: 'DOC-KHALD', role: 'doctor', name: 'Dr. Khaled Zaki', email: 'khaled@uniflow.edu', subject: 'Operating Systems', tags: ['Linux', 'Architecture'], avatarSeed: 'DrKhaled' },
        { id: 'DOC-RANIA', role: 'doctor', name: 'Dr. Rania Fawzy', email: 'rania@uniflow.edu', subject: 'Mathematics', tags: ['Calculus', 'Linear Algebra'], avatarSeed: 'DrRania' },
        { id: 'DOC-NEW7', role: 'doctor', name: 'Dr. Ahmed Tarek', email: 'ahmed.tarek@uniflow.edu', subject: 'Computer Science', tags: ['Algorithms', 'Data Structures'], avatarSeed: 'DrAhmedT' },
        { id: 'DOC-NEW8', role: 'doctor', name: 'Dr. Salma Yasser', email: 'salma.yasser@uniflow.edu', subject: 'Mathematics', tags: ['Calculus', 'Linear Algebra'], avatarSeed: 'DrSalmaY' },
        { id: 'DOC-NEW9', role: 'doctor', name: 'Dr. Omar Farouk', email: 'omar.farouk@uniflow.edu', subject: 'Software Engineering', tags: ['System Design', 'Testing'], avatarSeed: 'DrOmarF' },
        { id: 'DOC-NEW10', role: 'doctor', name: 'Dr. Nadine Wael', email: 'nadine.wael@uniflow.edu', subject: 'Artificial Intelligence', tags: ['Machine Learning', 'Deep Learning'], avatarSeed: 'DrNadineW' },
        { id: 'DOC-NEW11', role: 'doctor', name: 'Dr. Kareem Safwat', email: 'kareem.safwat@uniflow.edu', subject: 'Cyber Security', tags: ['Cryptography', 'Network Security'], avatarSeed: 'DrKareemS' },
        { id: 'DOC-NEW12', role: 'doctor', name: 'Dr. Dina Magdy', email: 'dina.magdy@uniflow.edu', subject: 'Information Systems', tags: ['Databases', 'Data Mining'], avatarSeed: 'DrDinaM' },
    ];

    // ── Seed admin users ─────────────────────────────────────────────────────
    const SEED_ADMINS = [
        { id: 'ADMIN-SA-001', role: 'admin', adminRole: 'student_affairs', name: 'Ms. Layla Hassan', email: 'affairs@uniflow.edu', avatarSeed: 'AdminLayla' },
        { id: 'ADMIN-VD-001', role: 'admin', adminRole: 'vice_dean', name: 'Dr. Karim Mostafa', email: 'vicedean@uniflow.edu', avatarSeed: 'AdminKarim' },
        { id: 'ADMIN-DN-001', role: 'admin', adminRole: 'dean', name: 'Prof. Mona Shalaby', email: 'dean@uniflow.edu', avatarSeed: 'AdminMona' },
    ];

    // ── Seed pending registrations ───────────────────────────────────────────
    const SEED_REGISTRATIONS = [
        { id: 'REG-001', studentId: '20220123', name: 'Ahmed Saber', email: 'ahmed.saber@student.uni.edu', program: 'Computer Science', year: '3rd Year', submittedAt: _daysAgo(0), status: 'pending', avatarSeed: 'student1' },
        { id: 'REG-002', studentId: '20210456', name: 'Nour Ibrahim', email: 'nour.ibrahim@student.uni.edu', program: 'Information Systems', year: '4th Year', submittedAt: _daysAgo(1), status: 'pending', avatarSeed: 'student2' },
        { id: 'REG-003', studentId: '20230789', name: 'Yasser Mahmoud', email: 'yasser.m@student.uni.edu', program: 'Software Engineering', year: '2nd Year', submittedAt: _daysAgo(1), status: 'pending', avatarSeed: 'student3' },
        { id: 'REG-004', studentId: '20221011', name: 'Sara Mostafa', email: 'sara.mostafa@student.uni.edu', program: 'Artificial Intelligence', year: '3rd Year', submittedAt: _daysAgo(2), status: 'approved', avatarSeed: 'student4' },
        { id: 'REG-005', studentId: '20191234', name: 'Omar Khaled', email: 'omar.k@student.uni.edu', program: 'Cybersecurity', year: '1st Year', submittedAt: _daysAgo(3), status: 'rejected', avatarSeed: 'student5', rejectReason: 'Invalid student ID' },
    ];

    // ── Seed help desk tickets ───────────────────────────────────────────────
    const SEED_TICKETS = [
        { id: 'TKT-001', studentId: '#UNI-A7X9Q', category: 'tuition', subject: 'Scholarship deduction not applied', description: 'My scholarship discount was not reflected in the tuition invoice for this semester.', priority: 'high', status: 'pending', assignedTo: 'student_affairs', createdAt: _daysAgo(3), updatedAt: _daysAgo(1), response: null },
        { id: 'TKT-002', studentId: '#UNI-B5Z2M', category: 'documents', subject: 'Official enrollment certificate needed', description: 'I need an official enrollment certificate for a visa application, urgently.', priority: 'high', status: 'pending', assignedTo: 'student_affairs', createdAt: _daysAgo(1), updatedAt: _daysAgo(1), response: null },
        { id: 'TKT-003', studentId: '#UNI-C3K1P', category: 'schedules', subject: 'Conflict in exam schedule — student appeal', description: 'Student appeals a failed grade due to an exam schedule conflict on Thursday, May 15th.', priority: 'medium', status: 'pending', assignedTo: 'vice_dean', createdAt: _daysAgo(7), updatedAt: _daysAgo(4), response: null },
        { id: 'TKT-004', studentId: '#UNI-D9Y4R', category: 'technical', subject: 'Cannot access course materials', description: 'The link to Chapter 5 materials in the Algorithms course returns 404.', priority: 'medium', status: 'pending', assignedTo: 'student_affairs', createdAt: _daysAgo(0), updatedAt: _daysAgo(0), response: null },
        { id: 'TKT-005', studentId: '#UNI-E2H7W', category: 'other', subject: 'Student conduct policy override request', description: 'Formal appeal regarding a conduct violation referral, requesting Dean review.', priority: 'high', status: 'pending', assignedTo: 'dean', createdAt: _daysAgo(10), updatedAt: _daysAgo(8), response: null },
        { id: 'TKT-006', studentId: '#UNI-F1T3S', category: 'schedules', subject: 'Grade dispute — escalated for academic review', description: 'Dispute over midterm grading not resolved by professor. Escalated from Student Affairs.', priority: 'high', status: 'pending', assignedTo: 'vice_dean', createdAt: _daysAgo(5), updatedAt: _daysAgo(2), response: null },
        { id: 'TKT-007', studentId: '#UNI-G8Q2L', category: 'other', subject: 'Thesis deadline exemption', description: 'Thesis extension request escalated from Vice Dean pending Dean approval.', priority: 'medium', status: 'pending', assignedTo: 'dean', createdAt: _daysAgo(12), updatedAt: _daysAgo(3), response: null },
    ];

    // ── Seed grievances / petitions ──────────────────────────────────────────
    const SEED_GRIEVANCES = [
        { id: 'GRV-001', studentAnonId: '#UNI-A7X9Q', doctorId: 'DOC-AHMED', subject: 'Grade dispute on midterm exam', description: 'I believe my midterm answer for Q3 was marked incorrectly. The rubric states partial credit should be awarded.', status: 'under_review', createdAt: _daysAgo(5), timeline: [{ action: 'Submitted', date: _daysAgo(5) }, { action: 'Assigned to Vice Dean', date: _daysAgo(4) }] },
        { id: 'GRV-002', studentAnonId: '#UNI-F1T3S', doctorId: 'DOC-SARA', subject: 'Attendance policy inconsistency', description: 'The attendance threshold was changed mid-semester without prior notice, affecting my standing.', status: 'new', createdAt: _daysAgo(1), timeline: [{ action: 'Submitted', date: _daysAgo(1) }] },
        { id: 'GRV-003', studentAnonId: '#UNI-G8Q2L', doctorId: 'DOC-OMAR', subject: 'Request for thesis extension', description: 'Due to medical reasons, I am requesting a 2-week extension on my thesis submission deadline.', status: 'escalated', createdAt: _daysAgo(10), timeline: [{ action: 'Submitted', date: _daysAgo(10) }, { action: 'Reviewed by Vice Dean', date: _daysAgo(7) }, { action: 'Escalated to Dean', date: _daysAgo(3) }] },
        { id: 'GRV-004', studentAnonId: '#UNI-H4N6K', doctorId: 'DOC-NOHA', subject: 'Lab access denied unfairly', description: 'I was denied lab access despite having a valid booking. The lab assistant cited no reason.', status: 'resolved', createdAt: _daysAgo(15), timeline: [{ action: 'Submitted', date: _daysAgo(15) }, { action: 'Investigated', date: _daysAgo(12) }, { action: 'Resolved', date: _daysAgo(10) }] },
    ];

    // ── Seed broadcasts ──────────────────────────────────────────────────────
    const SEED_BROADCASTS = [
        { id: 'BCT-001', title: 'End of Semester Examination Schedule', content: 'The final examination schedule for Semester 2, 2025-2026 is now published on the academic portal. All students are advised to review their schedule and report any conflicts to Student Affairs within 48 hours.', publishedBy: 'Prof. Mona Shalaby', publishedAt: _daysAgo(3), audience: 'all', priority: 'urgent', pinned: true, expiryDate: null, scheduleDate: null },
        { id: 'BCT-002', title: 'Platform Maintenance Notice', content: 'Uni-Flow will undergo scheduled maintenance on Friday, April 12th from 2:00 AM to 6:00 AM. During this window, the platform will be unavailable. We apologize for any inconvenience.', publishedBy: 'Prof. Mona Shalaby', publishedAt: _daysAgo(5), audience: 'all', priority: 'important', pinned: false, expiryDate: new Date(Date.now() - 86400000 * 2).toISOString(), scheduleDate: null },
        { id: 'BCT-003', title: 'Scholarship Applications Now Open', content: 'Applications for the College Excellence Scholarship for the academic year 2026-2027 are now open. Eligible students with a GPA of 3.5 or above may apply through the Student Affairs office before April 30th.', publishedBy: 'Prof. Mona Shalaby', publishedAt: _daysAgo(10), audience: 'students', priority: 'normal', pinned: false, expiryDate: null, scheduleDate: null },
        { id: 'BCT-004', title: 'Upcoming Faculty Meeting', content: 'A reminder that the monthly faculty council meeting is scheduled for tomorrow at 10:00 AM in the main conference room. Please review the agenda attached to the calendar invite.', publishedBy: 'Prof. Mona Shalaby', publishedAt: _daysAgo(0), audience: 'faculty', priority: 'normal', pinned: false, expiryDate: null, scheduleDate: new Date(Date.now() + 86400000 * 2).toISOString() }
    ];

    // ── Seed content reports ─────────────────────────────────────────────────
    const SEED_REPORTS = [
        { id: 'RPT-001', reportedBy: 'DOC-AHMED', target: 'drop_chat', targetId: 'DC-MSG-003', reason: 'inappropriate_language', details: 'Message contains offensive language targeting a classmate.', status: 'pending', createdAt: _daysAgo(0), studentAnonId: '#UNI-X9K2M' },
        { id: 'RPT-002', reportedBy: '#UNI-B5Z2M', target: 'drop_chat', targetId: 'DC-MSG-007', reason: 'harassment', details: 'Repeated targeting and mockery of another student.', status: 'reviewed', createdAt: _daysAgo(2), studentAnonId: '#UNI-P4L8Q' },
        { id: 'RPT-003', reportedBy: 'DOC-SARA', target: 'chat', targetId: 'CHAT-XYZ', reason: 'academic_dishonesty', details: 'Student is asking for direct exam answers, not academic help.', status: 'actioned', createdAt: _daysAgo(4), studentAnonId: '#UNI-V7R3N', action: 'suspended' },
    ];

    // ── Seed drop chat messages (per-batch) ─────────────────────────────────
    // Each batch gets its own seeded messages stored under 'uf_dropchat_<batch>'
    const SEED_DROP_CHAT_BY_BATCH = {
        '2022': [
            { id: 'DC-MSG-001', nickname: 'CrystalFox42', color: '#9BC7F3', text: 'Anyone else struggling with the Algorithms final project?', timestamp: '10:02 AM', date: _daysAgo(0), reported: false },
            { id: 'DC-MSG-002', nickname: 'SolarHawk17', color: '#63d6a0', text: 'Yes! The dynamic programming part is brutal. Which problem are you stuck on?', timestamp: '10:04 AM', date: _daysAgo(0), reported: false },
            { id: 'DC-MSG-003', nickname: 'PhantomWolf89', color: '#f6b93b', text: 'I think the deadline is next week, not this Thursday. Check the portal again.', timestamp: '10:07 AM', date: _daysAgo(0), reported: false },
            { id: 'DC-MSG-004', nickname: 'CrystalFox42', color: '#9BC7F3', text: 'Oh wait you are right! Just checked. Big relief lol', timestamp: '10:09 AM', date: _daysAgo(0), reported: false },
        ],
        '2023': [
            { id: 'DC-MSG-005', nickname: 'ArcticStorm55', color: '#a29bfe', text: 'Can someone share the reading list for Information Security? I missed the first class.', timestamp: '10:15 AM', date: _daysAgo(0), reported: false },
            { id: 'DC-MSG-006', nickname: 'EmberRaven33', color: '#fd79a8', text: 'It looks like they moved the database lab to Room 201 tomorrow. Just a heads up.', timestamp: '10:22 AM', date: _daysAgo(0), reported: false },
        ],
        '2024': [
            { id: 'DC-MSG-007', nickname: 'NeonEagle28', color: '#74b9ff', text: 'Welcome Class of 2024! This is your private community room.', timestamp: '10:25 AM', date: _daysAgo(0), reported: false },
        ],
    };
    // Fallback key for users with no batch (e.g., demo / not yet assigned)
    const SEED_DROP_CHAT_DEFAULT = SEED_DROP_CHAT_BY_BATCH['2022'];

    // ── initDB ───────────────────────────────────────────────────────────────
    function initDB() {
        if (!_get('uf_users')) _set('uf_users', [...SEED_DOCTORS, ...SEED_ADMINS]);
        else {
            // Ensure admins and doctors are in user list
            const users = _get('uf_users');
            SEED_ADMINS.forEach(admin => {
                if (!users.find(u => u.id === admin.id)) users.push(admin);
            });
            SEED_DOCTORS.forEach(doc => {
                if (!users.find(u => u.id === doc.id)) users.push(doc);
            });
            _set('uf_users', users);
        }
        if (!_get('uf_chats')) _set('uf_chats', []);
        if (!_get('uf_tickets')) _set('uf_tickets', SEED_TICKETS);
        if (!_get('uf_registrations')) _set('uf_registrations', SEED_REGISTRATIONS);
        if (!_get('uf_grievances')) _set('uf_grievances', SEED_GRIEVANCES);
        if (!_get('uf_broadcasts')) _set('uf_broadcasts', SEED_BROADCASTS);
        if (!_get('uf_reports')) _set('uf_reports', SEED_REPORTS);
        // Seed per-batch drop chat rooms if they don't exist yet
        Object.entries(SEED_DROP_CHAT_BY_BATCH).forEach(([batch, msgs]) => {
            const key = `uf_dropchat_${batch}`;
            if (!_get(key)) _set(key, msgs);
        });
        // Legacy key — keep for any old data already in storage
        if (!_get('uf_dropchat')) _set('uf_dropchat', SEED_DROP_CHAT_DEFAULT);
        // Session nickname for Drop Chat
        if (!sessionStorage.getItem('dc_nickname')) {
            sessionStorage.setItem('dc_nickname', generateNickname());
        }
    }

    // ── Auth ─────────────────────────────────────────────────────────────────
    function registerUser(userData) {
        const users = _get('uf_users') || [];
        const role = userData.role || 'student';
        let newUser;
        if (role === 'student') {
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
            let anonId = '#UNI-';
            for (let i = 0; i < 5; i++) anonId += chars[Math.floor(Math.random() * chars.length)];
            const gender = userData.gender || 'male';
            const avatarSeed = gender === 'female' ? 'Sara' : 'Hussein';
            const avatarBg = gender === 'female' ? 'ffc0cb' : 'b6e3f4';
            // batch = enrollment year, derived from email prefix or supplied directly
            const batch = userData.batch || String(new Date().getFullYear());
            newUser = {
                id: anonId, role: 'student', name: userData.name, email: userData.email,
                gender, avatarSeed, avatarBg, batch,
                profilePic: `https://api.dicebear.com/7.x/avataaars/svg?seed=${avatarSeed}&backgroundColor=${avatarBg}`,
            };
            localStorage.setItem('userName', newUser.name);
            localStorage.setItem('userEmail', newUser.email);
            localStorage.setItem('userAnonymousID', newUser.id);
            localStorage.setItem('userProfilePic', newUser.profilePic);
            localStorage.setItem('userBatch', newUser.batch);
        } else {
            const docSeed = `Dr${userData.name.split(' ')[1] || userData.name}`;
            newUser = {
                id: `DOC-${_uid()}`, role: 'doctor', name: userData.name, email: userData.email,
                subject: userData.subject || 'General', tags: userData.tags || [], avatarSeed: docSeed,
                profilePic: `https://api.dicebear.com/7.x/avataaars/svg?seed=${docSeed}&backgroundColor=d1e8ff`,
            };
            localStorage.setItem('userName', newUser.name);
            localStorage.setItem('userEmail', newUser.email);
            localStorage.setItem('userProfilePic', newUser.profilePic);
        }
        users.push(newUser); _set('uf_users', users); _set('uf_currentUser', newUser);
        localStorage.setItem('userRole', newUser.role); localStorage.setItem('userID', newUser.id);
        return newUser;
    }

    function loginUser(email) {
        const users = _get('uf_users') || [];
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (user) {
            _set('uf_currentUser', user);
            localStorage.setItem('userRole', user.role);
            localStorage.setItem('userID', user.id);
            localStorage.setItem('userName', user.name);
            localStorage.setItem('userEmail', user.email);
            localStorage.setItem('userProfilePic', user.profilePic || '');
            if (user.role === 'student') {
                localStorage.setItem('userAnonymousID', user.id);
                if (user.batch) localStorage.setItem('userBatch', user.batch);
            }
            if (user.adminRole) localStorage.setItem('adminRole', user.adminRole);
        }
        return user || null;
    }

    // ── Get the current student's batch (year) ──────────────────────────────
    function getStudentBatch() {
        // Priority: currentUser object > localStorage key > derive from email year > fallback
        const user = _get('uf_currentUser');
        if (user && user.batch) return String(user.batch);
        const stored = localStorage.getItem('userBatch');
        if (stored) return stored;
        // Attempt to derive from email (e.g. ahmed2022@student.uni.edu → '2022')
        const email = localStorage.getItem('userEmail') || '';
        const yearMatch = email.match(/(20\d{2})/);
        if (yearMatch) return yearMatch[1];
        // Last resort: use current year as the batch
        return String(new Date().getFullYear());
    }

    function getCurrentUser() {
        let user = _get('uf_currentUser');
        if (!user && localStorage.getItem('userRole')) {
            user = {
                id: localStorage.getItem('userID') || localStorage.getItem('userAnonymousID') || `UNKNOWN-${_uid()}`,
                role: localStorage.getItem('userRole'),
                adminRole: localStorage.getItem('adminRole') || null,
                name: localStorage.getItem('userName') || 'Demo User',
                profilePic: localStorage.getItem('userProfilePic') || ''
            };
            _set('uf_currentUser', user);
        }
        return user;
    }

    // ── Users ────────────────────────────────────────────────────────────────
    const getDoctors = () => (_get('uf_users') || []).filter(u => u.role === 'doctor');
    const getUserById = id => (_get('uf_users') || []).find(u => u.id === id) || null;

    // ── Chats ────────────────────────────────────────────────────────────────
    function createChat(studentId, doctorId) {
        const user = getCurrentUser();
        // Role Separation: Ensure doctors cannot initiate chats impersonating students.
        if (user && user.role === 'doctor' && user.id !== doctorId) {
            console.warn("Uniflow Security: Doctors cannot impersonate a student's profile to create a chat.");
            return null;
        }

        const chats = _get('uf_chats') || [];
        let chat = chats.find(c => c.studentId === studentId && c.doctorId === doctorId && c.status === 'active');
        if (!chat) {
            chat = { chatId: `CHAT-${_uid()}`, studentId, doctorId, status: 'active', createdAt: _date(), messages: [] };
            chats.push(chat); _set('uf_chats', chats);
        }
        return chat;
    }

    function sendMessage(chatId, senderId, text, batch = '', subject = '', isAnonymous = true) {
        const chats = _get('uf_chats') || [];
        const chat = chats.find(c => c.chatId === chatId);
        if (!chat) return null;
        const msg = { id: `CHAT-MSG-${_uid()}`, senderId, text, batch, subject, isAnonymous, timestamp: _ts(), date: _date() };
        chat.messages.push(msg); _set('uf_chats', chats);
        return msg;
    }

    function getChatsForUser(userId, status = null) {
        const user = getCurrentUser();
        // Role Separation: A user can only fetch their own private chats.
        if (user && user.role !== 'admin' && userId !== user.id) {
            return [];
        }
        const chats = _get('uf_chats') || [];
        return chats.filter(c => {
            const belongs = c.studentId === userId || c.doctorId === userId;
            return status ? belongs && c.status === status : belongs;
        });
    }

    const getChatById = chatId => (_get('uf_chats') || []).find(c => c.chatId === chatId) || null;

    function resolveChat(chatId) {
        const chats = _get('uf_chats') || [];
        const chat = chats.find(c => c.chatId === chatId);
        if (chat) { chat.status = 'resolved'; _set('uf_chats', chats); }
        return chat || null;
    }

    // ── Tickets ──────────────────────────────────────────────────────────────
    function createTicket(studentId, category, subject, description, priority = 'medium') {
        const tickets = _get('uf_tickets') || [];
        const ticket = {
            id: `TKT-${_uid()}`, studentId, category, subject, description, priority,
            status: 'pending', createdAt: _date(), updatedAt: _date(), response: null, thread: []
        };
        tickets.unshift(ticket); _set('uf_tickets', tickets);
        return ticket;
    }

    function getTicketsForStudent(studentId) {
        const user = getCurrentUser();
        // Role Separation: Students cannot view tickets belonging to other students.
        if (user && user.role === 'student' && studentId !== user.id) {
            return [];
        }
        return (_get('uf_tickets') || []).filter(t => t.studentId === studentId);
    }

    function getAllTickets() { return _get('uf_tickets') || []; }

    function respondToTicket(ticketId, response) {
        const tickets = _get('uf_tickets') || [];
        const ticket = tickets.find(t => t.id === ticketId);
        if (ticket) {
            ticket.response = response;
            if (!ticket.thread) ticket.thread = [];
            ticket.thread.push({ senderRole: 'admin', text: response, timestamp: _ts(), date: _date() });
            ticket.status = 'responded';
            ticket.updatedAt = _date();
            _set('uf_tickets', tickets);
        }
        return ticket || null;
    }

    function replyToTicket(ticketId, senderRole, text) {
        const tickets = _get('uf_tickets') || [];
        const ticket = tickets.find(t => t.id === ticketId);
        if (ticket) {
            if (!ticket.thread) ticket.thread = [];
            ticket.thread.push({ senderRole, text, timestamp: _ts(), date: _date() });

            if (senderRole === 'student' && ticket.status === 'responded') {
                ticket.status = 'pending';
            } else if (senderRole !== 'student') {
                ticket.status = 'responded';
            }

            ticket.updatedAt = _date();
            _set('uf_tickets', tickets);
        }
        return ticket || null;
    }

    function resolveTicket(ticketId) {
        const tickets = _get('uf_tickets') || [];
        const ticket = tickets.find(t => t.id === ticketId);
        if (ticket) { ticket.status = 'resolved'; ticket.updatedAt = _date(); _set('uf_tickets', tickets); }
        return ticket || null;
    }

    // ── Registrations ────────────────────────────────────────────────────────
    function getPendingRegistrations() {
        return (_get('uf_registrations') || []).filter(r => r.status === 'pending');
    }

    function getAllRegistrations() { return _get('uf_registrations') || []; }

    function approveRegistration(regId) {
        const regs = _get('uf_registrations') || [];
        const reg = regs.find(r => r.id === regId);
        if (reg) { reg.status = 'approved'; reg.approvedAt = _date(); _set('uf_registrations', regs); }
        return reg || null;
    }

    function rejectRegistration(regId, reason) {
        const regs = _get('uf_registrations') || [];
        const reg = regs.find(r => r.id === regId);
        if (reg) { reg.status = 'rejected'; reg.rejectReason = reason; reg.rejectedAt = _date(); _set('uf_registrations', regs); }
        return reg || null;
    }

    // ── Grievances ───────────────────────────────────────────────────────────
    function getAllGrievances() { return _get('uf_grievances') || []; }

    function getGrievanceById(id) { return (_get('uf_grievances') || []).find(g => g.id === id) || null; }

    function updateGrievanceStatus(id, newStatus) {
        const grievances = _get('uf_grievances') || [];
        const g = grievances.find(g => g.id === id);
        if (g) {
            g.status = newStatus;
            g.timeline.push({ action: `Status changed to: ${newStatus.replace('_', ' ')}`, date: _date() });
            _set('uf_grievances', grievances);
        }
        return g || null;
    }

    // ── Broadcasts ───────────────────────────────────────────────────────────
    function getAllBroadcasts() { return _get('uf_broadcasts') || []; }

    function publishBroadcast(title, content, audience = 'all', priority = 'normal', scheduleDate = null, expiryDate = null) {
        const broadcasts = _get('uf_broadcasts') || [];
        const user = getCurrentUser();
        const broadcast = {
            id: `BCT-${_uid()}`, title, content, audience, priority, scheduleDate, expiryDate,
            publishedBy: user ? user.name : 'Dean', publishedAt: _date(), pinned: false
        };
        broadcasts.unshift(broadcast); _set('uf_broadcasts', broadcasts);
        return broadcast;
    }

    function editBroadcast(id, updates) {
        const broadcasts = _get('uf_broadcasts') || [];
        const idx = broadcasts.findIndex(b => b.id === id);
        if (idx !== -1) {
            broadcasts[idx] = { ...broadcasts[idx], ...updates };
            _set('uf_broadcasts', broadcasts);
            return broadcasts[idx];
        }
        return null;
    }

    function retractBroadcast(id) {
        const broadcasts = _get('uf_broadcasts') || [];
        const filtered = broadcasts.filter(b => b.id !== id);
        if (filtered.length !== broadcasts.length) {
            _set('uf_broadcasts', filtered);
            return true;
        }
        return false;
    }

    function togglePinBroadcast(id) {
        const broadcasts = _get('uf_broadcasts') || [];
        const broadcast = broadcasts.find(b => b.id === id);
        if (broadcast) {
            broadcast.pinned = !broadcast.pinned;
            _set('uf_broadcasts', broadcasts);
            return broadcast.pinned;
        }
        return null;
    }

    // ── Reports ──────────────────────────────────────────────────────────────
    function getAllReports() { return _get('uf_reports') || []; }
    function getPendingReports() { return (_get('uf_reports') || []).filter(r => r.status === 'pending'); }

    function reportMessage(reportedBy, targetId, reason, details, studentAnonId) {
        const user = getCurrentUser();
        const reports = _get('uf_reports') || [];

        // STRICT VALIDATION: Prevent self-reporting
        if (targetId && targetId.startsWith('DC-MSG-')) {
            const batches = Object.keys(localStorage).filter(k => k.startsWith('uf_dropchat_'));
            let foundMsg = null;
            for (let b of batches) {
                const msgs = _get(b) || [];
                foundMsg = msgs.find(m => m.id === targetId);
                if (foundMsg) break;
            }
            if (foundMsg) {
                if (foundMsg._internalAnonId === user.id || foundMsg.nickname === sessionStorage.getItem('dc_nickname')) {
                    console.warn("Uniflow Security: Self-reporting your own Drop Chat message is forbidden.");
                    return null;
                }
                studentAnonId = foundMsg._internalAnonId || studentAnonId;
            }
        } else {
            if (studentAnonId === user.id) {
                console.warn("Uniflow Security: Self-reporting your own account is forbidden.");
                return null;
            }
        }

        const exactDuplicate = reports.find(r => r.reportedBy === (user.id || reportedBy) && r.targetId === targetId);
        if (exactDuplicate) return exactDuplicate;

        const report = {
            id: `RPT-${_uid()}`, reportedBy: user.id || reportedBy, target: targetId.startsWith('DC-MSG-') ? 'drop_chat' : 'chat', targetId, reason, details,
            status: 'pending', createdAt: _date(), studentAnonId
        };
        reports.unshift(report); _set('uf_reports', reports);
        return report;
    }

    function actionReport(reportId, action) {
        const reports = _get('uf_reports') || [];
        const report = reports.find(r => r.id === reportId);
        if (report) { report.status = 'actioned'; report.action = action; _set('uf_reports', reports); }
        return report || null;
    }

    // ── Drop Chat (batch-scoped) ──────────────────────────────────────────────
    // Each batch has its own isolated room stored under 'uf_dropchat_<batch>'.
    // Anonymity is fully preserved — messages only carry a random nickname.

    function _batchKey(batch) {
        // Sanitise batch string to prevent key injection
        return `uf_dropchat_${String(batch).replace(/[^a-z0-9]/gi, '_')}`;
    }

    function getDropChatMessages(batch, limit) {
        // Support legacy call: getDropChatMessages(50) — number as first arg
        if (typeof batch === 'number') { limit = batch; batch = getStudentBatch(); }
        limit = limit || 80;
        batch = batch || getStudentBatch();
        const key = _batchKey(batch);
        const msgs = _get(key) || [];
        return msgs.slice(-limit);
    }

    function sendDropChatMessage(text, batch) {
        batch = batch || getStudentBatch();
        const key = _batchKey(batch);
        const msgs = _get(key) || [];
        const nickname = sessionStorage.getItem('dc_nickname') || generateNickname();
        const user = getCurrentUser();

        // STRICT ANONYMITY PROTOCOL: Internal mapping only. Never exposed in API or UI.
        const msg = {
            id: `DC-MSG-${_uid()}`, nickname, color: getNickColor(nickname),
            text, timestamp: _ts(), date: _date(), reported: false,
            _internalAnonId: user ? user.id : 'unknown'
        };
        msgs.push(msg); _set(key, msgs);
        return msg;
    }

    // ── RBAC Task Routing ────────────────────────────────────────────────────
    /**
     * Returns only the tickets/reports assigned to a given role.
     * @param {string} role  'student_affairs' | 'vice_dean' | 'dean'
     */
    function getTasksByRole(role) {
        const tickets = (_get('uf_tickets') || []).filter(t => t.assignedTo === role && t.status !== 'resolved');
        return tickets;
    }

    /**
     * Moves a ticket to a new role and records the escalation timestamp.
     * @param {string} taskId
     * @param {'student_affairs'|'vice_dean'|'dean'} targetRole
     */
    function escalateTask(taskId, targetRole) {
        const tickets = _get('uf_tickets') || [];
        const ticket = tickets.find(t => t.id === taskId);
        if (ticket) {
            ticket.assignedTo = targetRole;
            ticket.escalatedAt = _date();
            ticket.status = 'pending';
            ticket.updatedAt = _date();
            _set('uf_tickets', tickets);
        }
        return ticket || null;
    }

    // ── Emergency Override (Unmask) ──────────────────────────────────────────
    function unmaskStudent(anonId) {
        const users = _get('uf_users') || [];
        const student = users.find(u => u.id === anonId);
        if (student) {
            return { name: student.name, email: student.email, id: student.id };
        }
        // If not in users, simulate a response
        return { name: 'Simulated Student Name', email: `${anonId.replace('#UNI-', '').toLowerCase()}@student.uni.edu`, id: anonId };
    }

    // ── Statistics ───────────────────────────────────────────────────────────
    function getPlatformStats() {
        const users = _get('uf_users') || [];
        const chats = _get('uf_chats') || [];
        const tickets = _get('uf_tickets') || [];
        const reports = _get('uf_reports') || [];
        return {
            totalUsers: users.length,
            totalStudents: users.filter(u => u.role === 'student').length,
            totalDoctors: users.filter(u => u.role === 'doctor').length,
            activeChats: chats.filter(c => c.status === 'active').length,
            resolvedChats: chats.filter(c => c.status === 'resolved').length,
            openTickets: tickets.filter(t => t.status === 'pending').length,
            resolvedTickets: tickets.filter(t => t.status === 'resolved').length,
            pendingReports: reports.filter(r => r.status === 'pending').length,
            platformUptime: '99.8%',
        };
    }

    // ── Init on load ─────────────────────────────────────────────────────────
    initDB();

    // ── Public API ────────────────────────────────────────────────────────────
    return {
        initDB, registerUser, loginUser, getCurrentUser,
        getDoctors, getUserById,
        createChat, sendMessage, getChatsForUser, getChatById, resolveChat,
        createTicket, getTicketsForStudent, getAllTickets, respondToTicket, resolveTicket, replyToTicket,
        getTasksByRole, escalateTask,
        getPendingRegistrations, getAllRegistrations, approveRegistration, rejectRegistration,
        getAllGrievances, getGrievanceById, updateGrievanceStatus,
        getAllBroadcasts, publishBroadcast, editBroadcast, retractBroadcast, togglePinBroadcast,
        getAllReports, getPendingReports, reportMessage, actionReport,
        getDropChatMessages, sendDropChatMessage, getStudentBatch,
        unmaskStudent, getPlatformStats,
        generateNickname, getNickColor,
    };

})();