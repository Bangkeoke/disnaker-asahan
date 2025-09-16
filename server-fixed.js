const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(express.static(path.join(__dirname)));

// In-memory database for testing
let users = [
    {
        id: 1,
        username: 'prabowo',
        password: 'password123',
        fullName: 'Prabowo Subianto',
        email: 'prabowo@disnaker.asahan.go.id',
        role: 'Kepala Dinas',
        department: 'Kepala Dinas'
    },
    {
        id: 2,
        username: 'admin',
        password: 'password123',
        fullName: 'Administrator',
        email: 'admin@disnaker.asahan.go.id',
        role: 'Administrator',
        department: 'IT Support'
    },
    {
        id: 3,
        username: 'sekretaris',
        password: 'sekretaris123',
        fullName: 'Siti Nurhaliza',
        email: 'sekretaris@disnaker.asahan.go.id',
        role: 'Sekretaris',
        department: 'Sekretariat'
    },
    {
        id: 4,
        username: 'staff',
        password: 'staff123',
        fullName: 'Ahmad Rizki',
        email: 'staff@disnaker.asahan.go.id',
        role: 'Staff',
        department: 'Bidang Penempatan dan Perluasan Kerja'
    }
];

let letters = [
    {
        id: 1,
        type: 'outgoing',
        subject: 'Undangan Rapat Koordinasi Lintas Bidang',
        sender: 'Dinas Ketenagakerjaan Kabupaten Asahan',
        recipient: 'Seluruh Kepala Bidang',
        letterNumber: 'UND/001/2024',
        priority: 'sedang',
        status: 'draft',
        content: 'Dengan hormat, kami mengundang Bapak/Ibu untuk menghadiri rapat koordinasi lintas bidang yang akan dilaksanakan pada tanggal 15 September 2025. Agenda rapat meliputi evaluasi kinerja, koordinasi program kerja antar bidang, dan perencanaan strategis tahun 2026.',
        createdAt: new Date().toISOString(),
        createdBy: 1,
        dispositions: []
    },
    {
        id: 2,
        type: 'incoming',
        subject: 'Permohonan Data Ketenagakerjaan Tahun 2025',
        sender: 'Badan Pusat Statistik Kabupaten Asahan',
        recipient: 'Dinas Ketenagakerjaan Kabupaten Asahan',
        letterNumber: 'PMH/002/2024',
        priority: 'tinggi',
        status: 'diterima',
        content: 'Dengan hormat, dalam rangka penyusunan data statistik ketenagakerjaan tahun 2025, kami memohon bantuan untuk menyediakan data terkini mengenai angka pengangguran, tenaga kerja yang terserap, dan program-program ketenagakerjaan yang telah dilaksanakan.',
        createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
        createdBy: 1,
        dispositions: []
    },
    {
        id: 3,
        type: 'incoming',
        subject: 'Undangan Rapat Koordinasi Daerah Bidang Ketenagakerjaan',
        sender: 'Dinas Ketenagakerjaan Provinsi Sumatera Utara',
        recipient: 'Kepala Dinas Ketenagakerjaan Kabupaten Asahan',
        letterNumber: 'UD-003/DISNAKER-SUMUT/2025',
        priority: 'tinggi',
        status: 'disetujui',
        content: 'Mengundang Bapak/Ibu untuk menghadiri Rapat Koordinasi Daerah Bidang Ketenagakerjaan yang akan dilaksanakan pada tanggal 20 September 2025 di Kantor Gubernur Sumatera Utara.',
        createdAt: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
        createdBy: 1,
        dispositions: [
            {
                id: 1,
                to: 'Bidang Penempatan dan Perluasan Kerja',
                instructions: 'Mohon siapkan data dan laporan terkait program penempatan kerja untuk dibawa dalam rapat koordinasi.',
                deadline: '2025-09-19',
                createdAt: new Date().toISOString(),
                createdBy: 1
            }
        ]
    },
    {
        id: 4,
        type: 'outgoing',
        subject: 'Laporan Pelaksanaan Job Fair Kabupaten Asahan',
        sender: 'Dinas Ketenagakerjaan Kabupaten Asahan',
        recipient: 'Bupati Kabupaten Asahan',
        letterNumber: 'LPR-004/DISNAKER/2025',
        priority: 'sedang',
        status: 'dikirim',
        content: 'Melaporkan hasil pelaksanaan Job Fair Kabupaten Asahan yang telah dilaksanakan pada tanggal 1-3 September 2025. Total peserta yang hadir sebanyak 1.250 orang dengan 45 perusahaan yang berpartisipasi.',
        createdAt: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
        createdBy: 2,
        dispositions: []
    },
    {
        id: 5,
        type: 'incoming',
        subject: 'Pengajuan Izin Operasional Lembaga Pelatihan Kerja',
        sender: 'LPK Mandiri Skill Center',
        recipient: 'Bidang Pelatihan dan Produktivitas Tenaga Kerja',
        letterNumber: 'PRM-005/MSC/2025',
        priority: 'sedang',
        status: 'disposisi',
        content: 'Dengan hormat, kami mengajukan permohonan izin operasional untuk Lembaga Pelatihan Kerja (LPK) Mandiri Skill Center yang berlokasi di Jl. Merdeka No. 123 Kisaran.',
        createdAt: new Date(Date.now() - 345600000).toISOString(), // 4 days ago
        createdBy: 1,
        dispositions: [
            {
                id: 2,
                to: 'Bidang Pelatihan dan Produktivitas Tenaga Kerja',
                instructions: 'Mohon lakukan verifikasi dan evaluasi kelengkapan dokumen permohonan izin operasional LPK.',
                deadline: '2025-09-25',
                createdAt: new Date().toISOString(),
                createdBy: 1
            }
        ]
    }
];

let archivedLetters = [
    {
        id: 100,
        type: 'outgoing',
        subject: 'Laporan Tahunan Ketenagakerjaan 2024',
        sender: 'Dinas Ketenagakerjaan Kabupaten Asahan',
        recipient: 'Bupati Kabupaten Asahan',
        letterNumber: 'LT-100/DISNAKER/2024',
        priority: 'tinggi',
        status: 'archived',
        content: 'Dengan hormat, kami sampaikan laporan tahunan ketenagakerjaan Kabupaten Asahan tahun 2024 yang mencakup data statistik, program yang telah dilaksanakan, dan pencapaian target.',
        createdAt: '2024-12-28T10:00:00Z',
        createdBy: 1,
        archivedAt: '2025-01-15T14:30:00Z',
        archivedBy: 1
    }
];

let currentUserId = null;

// Session management
const sessions = new Map();

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Authentication middleware
function requireAuth(req, res, next) {
    const token = req.headers.authorization?.replace('Bearer ', '') || req.query.token;
    if (!token || !sessions.has(token)) {
        return res.status(401).json({ error: 'Authentication required' });
    }
    req.userId = sessions.get(token);
    next();
}

// Login API
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    console.log('Login attempt:', { username, password });
    
    const user = users.find(u => u.username === username && u.password === password);
    
    if (user) {
        const token = 'token-' + user.id + '-' + Date.now();
        sessions.set(token, user.id);
        currentUserId = user.id;
        
        const { password: _, ...userResponse } = user;
        console.log('Login successful for:', username);
        
        res.json({
            success: true,
            user: userResponse,
            token: token
        });
    } else {
        console.log('Login failed for:', username);
        res.status(401).json({ 
            success: false,
            message: 'Username atau password salah' 
        });
    }
});

// Register API
app.post('/api/register', (req, res) => {
    const { fullName, username, email, department, role, password } = req.body;
    
    // Check if username already exists
    if (users.find(u => u.username === username)) {
        return res.status(400).json({
            success: false,
            message: 'Username sudah digunakan'
        });
    }
    
    // Check if email already exists
    if (users.find(u => u.email === email)) {
        return res.status(400).json({
            success: false,
            message: 'Email sudah digunakan'
        });
    }
    
    const newUser = {
        id: Math.max(...users.map(u => u.id), 0) + 1,
        username,
        password,
        fullName,
        email,
        department,
        role,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    
    const { password: _, ...userResponse } = newUser;
    res.json({
        success: true,
        user: userResponse,
        message: 'Registrasi berhasil'
    });
});

// Logout API
app.post('/api/logout', (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (token) {
        sessions.delete(token);
    }
    currentUserId = null;
    res.json({ success: true, message: 'Logout berhasil' });
});

// Get current user
app.get('/api/me', (req, res) => {
    if (!currentUserId) {
        return res.status(401).json({ error: 'Not authenticated' });
    }
    
    const user = users.find(u => u.id === currentUserId);
    if (user) {
        const { password: _, ...userResponse } = user;
        res.json(userResponse);
    } else {
        res.status(404).json({ error: 'User not found' });
    }
});

// Letters API
app.get('/api/letters', (req, res) => {
    const { type, status, priority, search } = req.query;
    
    let filteredLetters = [...letters];
    
    if (type) filteredLetters = filteredLetters.filter(l => l.type === type);
    if (status) filteredLetters = filteredLetters.filter(l => l.status === status);
    if (priority) filteredLetters = filteredLetters.filter(l => l.priority === priority);
    
    if (search) {
        const searchLower = search.toLowerCase();
        filteredLetters = filteredLetters.filter(l => 
            l.subject.toLowerCase().includes(searchLower) ||
            l.sender.toLowerCase().includes(searchLower) ||
            l.recipient.toLowerCase().includes(searchLower) ||
            l.content.toLowerCase().includes(searchLower) ||
            (l.letterNumber && l.letterNumber.toLowerCase().includes(searchLower))
        );
    }
    
    // Sort by creation date (newest first)
    filteredLetters.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json(filteredLetters);
});

app.get('/api/letters/:id', (req, res) => {
    const letter = letters.find(l => l.id === parseInt(req.params.id));
    if (letter) {
        res.json(letter);
    } else {
        res.status(404).json({ error: 'Letter not found' });
    }
});

app.post('/api/letters', (req, res) => {
    const newLetter = {
        id: Math.max(...letters.map(l => l.id), 0) + 1,
        ...req.body,
        createdAt: new Date().toISOString(),
        createdBy: currentUserId || 1,
        dispositions: []
    };
    
    letters.push(newLetter);
    console.log('Letter created:', newLetter);
    res.status(201).json(newLetter);
});

app.put('/api/letters/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const letterIndex = letters.findIndex(l => l.id === id);
    
    if (letterIndex !== -1) {
        letters[letterIndex] = { ...letters[letterIndex], ...req.body };
        res.json(letters[letterIndex]);
    } else {
        res.status(404).json({ error: 'Letter not found' });
    }
});

app.delete('/api/letters/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const letterIndex = letters.findIndex(l => l.id === id);
    
    if (letterIndex !== -1) {
        letters.splice(letterIndex, 1);
        res.json({ message: 'Letter deleted successfully' });
    } else {
        res.status(404).json({ error: 'Letter not found' });
    }
});

// Archive API
app.get('/api/archived-letters', (req, res) => {
    const { search, type, year } = req.query;
    
    let filteredLetters = [...archivedLetters];
    
    if (type) filteredLetters = filteredLetters.filter(l => l.type === type);
    
    if (year) {
        filteredLetters = filteredLetters.filter(l => {
            const letterYear = new Date(l.createdAt).getFullYear();
            return letterYear.toString() === year;
        });
    }
    
    if (search) {
        const searchLower = search.toLowerCase();
        filteredLetters = filteredLetters.filter(l => 
            l.subject.toLowerCase().includes(searchLower) ||
            l.sender.toLowerCase().includes(searchLower) ||
            l.recipient.toLowerCase().includes(searchLower) ||
            l.content.toLowerCase().includes(searchLower) ||
            (l.letterNumber && l.letterNumber.toLowerCase().includes(searchLower))
        );
    }
    
    // Sort by archived date (newest first)
    filteredLetters.sort((a, b) => new Date(b.archivedAt) - new Date(a.archivedAt));
    
    res.json(filteredLetters);
});

app.post('/api/letters/:id/archive', (req, res) => {
    const id = parseInt(req.params.id);
    const letterIndex = letters.findIndex(l => l.id === id);
    
    if (letterIndex !== -1) {
        const letter = letters[letterIndex];
        archivedLetters.push({
            ...letter,
            status: 'archived',
            archivedAt: new Date().toISOString(),
            archivedBy: currentUserId || 1
        });
        letters.splice(letterIndex, 1);
        res.json({ message: 'Letter archived successfully' });
    } else {
        res.status(404).json({ error: 'Letter not found' });
    }
});

app.post('/api/archived-letters/:id/restore', (req, res) => {
    const id = parseInt(req.params.id);
    const letterIndex = archivedLetters.findIndex(l => l.id === id);
    
    if (letterIndex !== -1) {
        const letter = archivedLetters[letterIndex];
        const restoredLetter = { ...letter };
        delete restoredLetter.archivedAt;
        delete restoredLetter.archivedBy;
        restoredLetter.status = letter.dispositions && letter.dispositions.length > 0 ? 'disposisi' : 'disetujui';
        
        letters.push(restoredLetter);
        archivedLetters.splice(letterIndex, 1);
        res.json({ message: 'Letter restored successfully' });
    } else {
        res.status(404).json({ error: 'Archived letter not found' });
    }
});

// Users API
app.get('/api/users', (req, res) => {
    const { search } = req.query;
    
    let filteredUsers = users.map(({ password, ...user }) => user);
    
    if (search) {
        const searchLower = search.toLowerCase();
        filteredUsers = filteredUsers.filter(u => 
            u.fullName.toLowerCase().includes(searchLower) ||
            u.username.toLowerCase().includes(searchLower) ||
            u.email.toLowerCase().includes(searchLower) ||
            u.role.toLowerCase().includes(searchLower) ||
            u.department.toLowerCase().includes(searchLower)
        );
    }
    
    res.json(filteredUsers);
});

app.get('/api/users/:id', (req, res) => {
    const user = users.find(u => u.id === parseInt(req.params.id));
    if (user) {
        const { password, ...userResponse } = user;
        res.json(userResponse);
    } else {
        res.status(404).json({ error: 'User not found' });
    }
});

app.post('/api/users', (req, res) => {
    const { fullName, username, email, department, role, password } = req.body;
    
    // Check if username already exists
    if (users.find(u => u.username === username)) {
        return res.status(400).json({ error: 'Username already exists' });
    }
    
    const newUser = {
        id: Math.max(...users.map(u => u.id), 0) + 1,
        fullName,
        username,
        email,
        department,
        role,
        password,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    
    const { password: _, ...userResponse } = newUser;
    res.status(201).json(userResponse);
});

app.put('/api/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const userIndex = users.findIndex(u => u.id === id);
    
    if (userIndex !== -1) {
        users[userIndex] = { ...users[userIndex], ...req.body };
        const { password, ...userResponse } = users[userIndex];
        res.json(userResponse);
    } else {
        res.status(404).json({ error: 'User not found' });
    }
});

app.delete('/api/users/:id', (req, res) => {
    const id = parseInt(req.params.id);
    
    // Prevent deleting current user
    if (id === currentUserId) {
        return res.status(400).json({ error: 'Cannot delete current user' });
    }
    
    const userIndex = users.findIndex(u => u.id === id);
    
    if (userIndex !== -1) {
        users.splice(userIndex, 1);
        res.json({ message: 'User deleted successfully' });
    } else {
        res.status(404).json({ error: 'User not found' });
    }
});

// Statistics API
app.get('/api/statistics', (req, res) => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const thisMonthLetters = letters.filter(letter => {
        const letterDate = new Date(letter.createdAt);
        return letterDate.getMonth() === currentMonth && letterDate.getFullYear() === currentYear;
    });
    
    const stats = {
        totalLetters: letters.length,
        totalIncoming: letters.filter(l => l.type === 'incoming').length,
        totalOutgoing: letters.filter(l => l.type === 'outgoing').length,
        pendingLetters: letters.filter(l => ['draft', 'diterima', 'menunggu_persetujuan'].includes(l.status)).length,
        archivedLetters: archivedLetters.length,
        thisMonthIncoming: thisMonthLetters.filter(l => l.type === 'incoming').length,
        thisMonthOutgoing: thisMonthLetters.filter(l => l.type === 'outgoing').length,
        thisMonthTotal: thisMonthLetters.length,
        completedLetters: letters.filter(l => ['disetujui', 'dikirim', 'disposisi'].includes(l.status)).length
    };
    
    res.json(stats);
});

// Dispositions API
app.get('/api/letters/:id/dispositions', (req, res) => {
    const letter = letters.find(l => l.id === parseInt(req.params.id));
    if (letter) {
        res.json(letter.dispositions || []);
    } else {
        res.status(404).json({ error: 'Letter not found' });
    }
});

app.post('/api/letters/:id/dispositions', (req, res) => {
    const id = parseInt(req.params.id);
    const letter = letters.find(l => l.id === id);
    
    if (letter) {
        const disposition = {
            id: Date.now(),
            ...req.body,
            createdAt: new Date().toISOString(),
            createdBy: currentUserId || 1
        };
        
        if (!letter.dispositions) {
            letter.dispositions = [];
        }
        
        letter.dispositions.push(disposition);
        letter.status = 'disposisi';
        
        res.status(201).json({ 
            message: 'Disposition created successfully',
            disposition: disposition
        });
    } else {
        res.status(404).json({ error: 'Letter not found' });
    }
});

// Reports API
app.get('/api/reports/generate', (req, res) => {
    const { period, type, startDate, endDate } = req.query;
    
    let filteredLetters = [...letters];
    
    // Filter by type
    if (type && type !== 'all') {
        filteredLetters = filteredLetters.filter(l => l.type === type);
    }
    
    // Filter by period
    const now = new Date();
    if (period) {
        switch (period) {
            case 'today':
                filteredLetters = filteredLetters.filter(l => {
                    const letterDate = new Date(l.createdAt);
                    return letterDate.toDateString() === now.toDateString();
                });
                break;
            case 'week':
                const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
                filteredLetters = filteredLetters.filter(l => new Date(l.createdAt) >= weekStart);
                break;
            case 'month':
                filteredLetters = filteredLetters.filter(l => {
                    const letterDate = new Date(l.createdAt);
                    return letterDate.getMonth() === now.getMonth() && letterDate.getFullYear() === now.getFullYear();
                });
                break;
            case 'quarter':
                const quarterStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
                filteredLetters = filteredLetters.filter(l => new Date(l.createdAt) >= quarterStart);
                break;
            case 'year':
                filteredLetters = filteredLetters.filter(l => {
                    const letterDate = new Date(l.createdAt);
                    return letterDate.getFullYear() === now.getFullYear();
                });
                break;
            case 'custom':
                if (startDate && endDate) {
                    const start = new Date(startDate);
                    const end = new Date(endDate);
                    filteredLetters = filteredLetters.filter(l => {
                        const letterDate = new Date(l.createdAt);
                        return letterDate >= start && letterDate <= end;
                    });
                }
                break;
        }
    }
    
    const report = {
        period: period || 'all',
        type: type || 'all',
        totalLetters: filteredLetters.length,
        incomingLetters: filteredLetters.filter(l => l.type === 'incoming').length,
        outgoingLetters: filteredLetters.filter(l => l.type === 'outgoing').length,
        pendingLetters: filteredLetters.filter(l => ['draft', 'diterima'].includes(l.status)).length,
        completedLetters: filteredLetters.filter(l => ['disetujui', 'dikirim', 'disposisi'].includes(l.status)).length,
        byStatus: {
            draft: filteredLetters.filter(l => l.status === 'draft').length,
            diterima: filteredLetters.filter(l => l.status === 'diterima').length,
            disetujui: filteredLetters.filter(l => l.status === 'disetujui').length,
            dikirim: filteredLetters.filter(l => l.status === 'dikirim').length,
            disposisi: filteredLetters.filter(l => l.status === 'disposisi').length
        },
        byPriority: {
            tinggi: filteredLetters.filter(l => l.priority === 'tinggi').length,
            sedang: filteredLetters.filter(l => l.priority === 'sedang').length,
            rendah: filteredLetters.filter(l => l.priority === 'rendah').length
        },
        generatedAt: new Date().toISOString()
    };
    
    res.json(report);
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        features: {
            login: 'Working',
            letters: 'Working',
            archive: 'Working',
            users: 'Working',
            statistics: 'Working',
            dispositions: 'Working',
            reports: 'Working',
            search: 'Working'
        },
        data: {
            totalUsers: users.length,
            totalLetters: letters.length,
            totalArchived: archivedLetters.length,
            activeSessions: sessions.size
        }
    });
});

// Error handling
app.use((error, req, res, next) => {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use((req, res) => {
    if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API endpoint not found' });
    } else {
        res.status(404).sendFile(path.join(__dirname, 'login.html'));
    }
});

// Start server on available port
const ports = [3000, 3001, 3002, 8000, 8080];

async function startServer() {
    for (const port of ports) {
        try {
            await new Promise((resolve, reject) => {
                const server = app.listen(port, () => {
                    console.log(`🚀 Server running on http://localhost:${port}`);
                    console.log(`📱 Demo Accounts:`);
                    console.log(`   - prabowo / password123 (Kepala Dinas)`);
                    console.log(`   - admin / password123 (Administrator)`);
                    console.log(`   - sekretaris / sekretaris123 (Sekretaris)`);
                    console.log(`   - staff / staff123 (Staff)`);
                    console.log(`🔧 All features are working!`);
                    console.log(`📊 Data: ${users.length} users, ${letters.length} letters, ${archivedLetters.length} archived`);
                    resolve(server);
                }).on('error', reject);
            });
            break;
        } catch (error) {
            if (error.code !== 'EADDRINUSE') throw error;
            console.log(`Port ${port} busy, trying next...`);
        }
    }
}

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🔄 Shutting down server...');
    process.exit(0);
});

startServer().catch(console.error);