// Sample data
let students = [
    { id: 1, name: "Mr. A", parent: "Parent A", status: "present", time: "06:21 น.", arrived: true, lat: 13.7563, lng: 100.5018 },
    { id: 2, name: "Mr. B", parent: "Parent B", status: "absent", time: "- - -", arrived: false, lat: 13.7563, lng: 100.5018 },
    { id: 3, name: "Mr. C", parent: "Parent C", status: "absent", time: "ลา", arrived: false, lat: 13.7563, lng: 100.5018 },
    { id: 4, name: "Mr. D", parent: "Parent D", status: "present", time: "06:01 น.", arrived: true, lat: 13.7563, lng: 100.5018 },
    { id: 5, name: "Mr. E", parent: "Parent E", status: "late", time: "07:15 น.", arrived: false, lat: 13.7563, lng: 100.5018 },
    { id: 6, name: "Mr. F", parent: "Parent F", status: "present", time: "05:00 น.", arrived: true, lat: 13.7563, lng: 100.5018 },
    { id: 7, name: "Mr. G", parent: "Parent G", status: "absent", time: "- - -", arrived: false, lat: 13.7563, lng: 100.5018 },
    { id: 8, name: "Mr. H", parent: "Parent H", status: "present", time: "06:30 น.", arrived: false, lat: 13.7563, lng: 100.5018 },
    { id: 9, name: "Mr. I", parent: "Parent I", status: "absent", time: "ลา", arrived: false, lat: 13.7563, lng: 100.5018 },
    { id: 10, name: "Mr. J", parent: "Parent J", status: "present", time: "05:30 น.", arrived: true, lat: 13.7563, lng: 100.5018 }
];

const weeklyData = {
    "Mr. A": [
        { day: "จันทร์", status: "present", time: "06:21 น.", arrived: true },
        { day: "อังคาร", status: "absent", time: "ลา", arrived: false },
        { day: "พุธ", status: "absent", time: "ลา", arrived: false },
        { day: "พฤหัสบดี", status: "present", time: "06:15 น.", arrived: true },
        { day: "ศุกร์", status: "present", time: "06:30 น.", arrived: true }
    ],
    "Mr. B": [
        { day: "จันทร์", status: "present", time: "06:05 น.", arrived: true },
        { day: "อังคาร", status: "present", time: "06:10 น.", arrived: true },
        { day: "พุธ", status: "absent", time: "ลา", arrived: false },
        { day: "พฤหัสบดี", status: "present", time: "06:20 น.", arrived: true },
        { day: "ศุกร์", status: "late", time: "07:05 น.", arrived: true }
    ]
};

// Current user data
let currentUser = {
    role: "",
    name: "",
    childName: "Mr. A" // For parent role demo
};

// Van location data
let vanLocation = {
    lat: 13.7563,
    lng: 100.5018,
    moving: false
};

// DOM Elements
const loginScreen = document.getElementById('login-screen');
const mainApp = document.getElementById('main-app');
const dashboard = document.getElementById('dashboard');
const currentRoleDisplay = document.getElementById('current-role');
const weeklyReportModal = document.getElementById('weeklyReportModal');
const weeklyReportContent = document.getElementById('weekly-report-content');
const updateStatusModal = document.getElementById('updateStatusModal');
let currentStudentUpdating = null;
let vanMap = null;
let vanMarker = null;

// Initialize the app
function initApp() {
    loadDashboard();
    
    // Start simulating van movement if driver
    if (currentUser.role === 'driver') {
        simulateVanMovement();
    }
}

// Login function
function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const role = document.getElementById('role').value;
    
    if (username && password) {
        // Set current user
        currentUser.role = role;
        currentUser.name = username;
        
        // Update UI
        loginScreen.style.display = 'none';
        mainApp.style.display = 'block';
        
        // Set role display
        let roleName = "";
        if (role === "teacher") roleName = "คุณครู";
        else if (role === "parent") roleName = "ผู้ปกครอง";
        else if (role === "driver") roleName = "คนขับรถ";
        
        currentRoleDisplay.textContent = roleName;
        
        // Initialize the dashboard
        initApp();
    } else {
        alert('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน');
    }
}

// Logout function
function logout() {
    mainApp.style.display = 'none';
    loginScreen.style.display = 'block';
    
    // Clear form
    document.getElementById('username').value = "";
    document.getElementById('password').value = "";
}

// Load dashboard based on role
function loadDashboard() {
    if (currentUser.role === "teacher") {
        loadTeacherDashboard();
    } else if (currentUser.role === "parent") {
        loadParentDashboard();
    } else if (currentUser.role === "driver") {
        loadDriverDashboard();
    }
}

// Teacher Dashboard
function loadTeacherDashboard() {
    dashboard.innerHTML = `
        <div class="card">
            <h3 class="card-title">สถานะนักเรียนทั้งหมด</h3>
            <table class="status-table">
                <thead>
                    <tr>
                        <th>ชื่อนักเรียน</th>
                        <th>สถานะ</th>
                        <th>เวลาขึ้นรถ</th>
                        <th>ถึงโรงเรียน</th>
                        <th>รายสัปดาห์</th>
                    </tr>
                </thead>
                <tbody id="teacher-status-table">
                    <!-- Filled by JavaScript -->
                </tbody>
            </table>
        </div>
    `;
    
    const tableBody = document.getElementById('teacher-status-table');
    tableBody.innerHTML = '';
    
    students.forEach(student => {
        const row = document.createElement('tr');
        
        // Status badge
        let statusBadge = '';
        if (student.status === 'present') {
            statusBadge = '<span class="status-badge badge-present">มา</span>';
        } else if (student.status === 'absent') {
            statusBadge = '<span class="status-badge badge-absent">ลา</span>';
        } else if (student.status === 'late') {
            statusBadge = '<span class="status-badge badge-late">สาย</span>';
        }
        
        // Arrived status
        let arrivedStatus = '';
        if (student.arrived) {
            arrivedStatus = '<span class="status-badge badge-arrived">ถึงแล้ว</span>';
        } else if (student.status === 'present' || student.status === 'late') {
            arrivedStatus = '<span style="color: var(--absent-color)">ยังไม่ถึง</span>';
        } else {
            arrivedStatus = '-';
        }
        
        row.innerHTML = `
            <td>${student.name}</td>
            <td>${statusBadge}</td>
            <td>${student.time}</td>
            <td>${arrivedStatus}</td>
            <td><button onclick="showWeeklyReport('${student.name}')" style="color: var(--primary-color); background: none; border: none; cursor: pointer;">ดูรายงาน</button></td>
        `;
        
        tableBody.appendChild(row);
    });
}

// Parent Dashboard
function loadParentDashboard() {
    dashboard.innerHTML = `
        <div class="card">
            <h3 class="card-title">สถานะนักเรียนของคุณ</h3>
            <table class="status-table">
                <thead>
                    <tr>
                        <th>ชื่อนักเรียน</th>
                        <th>สถานะ</th>
                        <th>เวลาขึ้นรถ</th>
                        <th>ถึงโรงเรียน</th>
                        <th>รายสัปดาห์</th>
                    </tr>
                </thead>
                <tbody id="parent-status-table">
                    <!-- Filled by JavaScript -->
                </tbody>
            </table>
        </div>
        <div class="card">
            <h3 class="card-title">ตำแหน่งรถโรงเรียน</h3>
            <div id="van-map"></div>
        </div>
    `;
    
    // Initialize map
    initMap();
    
    const tableBody = document.getElementById('parent-status-table');
    tableBody.innerHTML = '';
    
    // For demo, show only the parent's child
    const child = students.find(s => s.name === currentUser.childName);
    if (child) {
        const row = document.createElement('tr');
        
        // Status badge
        let statusBadge = '';
        if (child.status === 'present') {
            statusBadge = '<span class="status-badge badge-present">มา</span>';
        } else if (child.status === 'absent') {
            statusBadge = '<span class="status-badge badge-absent">ลา</span>';
        } else if (child.status === 'late') {
            statusBadge = '<span class="status-badge badge-late">สาย</span>';
        }
        
        // Arrived status
        let arrivedStatus = '';
        if (child.arrived) {
            arrivedStatus = '<span class="status-badge badge-arrived">ถึงแล้ว</span>';
        } else if (child.status === 'present' || child.status === 'late') {
            arrivedStatus = '<span style="color: var(--absent-color)">ยังไม่ถึง</span>';
        } else {
            arrivedStatus = '-';
        }
        
        row.innerHTML = `
            <td>${child.name}</td>
            <td>${statusBadge}</td>
            <td>${child.time}</td>
            <td>${arrivedStatus}</td>
            <td><button onclick="showWeeklyReport('${child.name}')" style="color: var(--primary-color); background: none; border: none; cursor: pointer;">ดูรายงาน</button></td>
        `;
        
        tableBody.appendChild(row);
    }
}

// Initialize Google Map
function initMap() {
    if (document.getElementById('van-map')) {
        vanMap = new google.maps.Map(document.getElementById('van-map'), {
            center: { lat: vanLocation.lat, lng: vanLocation.lng },
            zoom: 15
        });
        
        vanMarker = new google.maps.Marker({
            position: { lat: vanLocation.lat, lng: vanLocation.lng },
            map: vanMap,
            title: "รถโรงเรียน",
            icon: {
                url: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png"
            }
        });
        
        // Add markers for students
        students.forEach(student => {
            if (student.status === 'present' || student.status === 'late') {
                new google.maps.Marker({
                    position: { lat: student.lat, lng: student.lng },
                    map: vanMap,
                    title: student.name,
                    icon: {
                        url: "https://maps.google.com/mapfiles/ms/icons/green-dot.png"
                    }
                });
            }
        });
    }
}

// Driver Dashboard
function loadDriverDashboard() {
    dashboard.innerHTML = `
        <div class="card">
            <h3 class="card-title">สถานะนักเรียนทั้งหมด <button class="refresh-btn" onclick="loadDriverDashboard()">รีเฟรช</button></h3>
            <table class="status-table">
                <thead>
                    <tr>
                        <th>ชื่อนักเรียน</th>
                        <th>สถานะ</th>
                        <th>เวลาขึ้นรถ</th>
                        <th>ถึงโรงเรียน</th>
                        <th>การดำเนินการ</th>
                    </tr>
                </thead>
                <tbody id="driver-status-table">
                    <!-- Filled by JavaScript -->
                </tbody>
            </table>
        </div>
    `;
    
    const tableBody = document.getElementById('driver-status-table');
    tableBody.innerHTML = '';
    
    students.forEach(student => {
        const row = document.createElement('tr');
        
        // Status badge
        let statusBadge = '';
        if (student.status === 'present') {
            statusBadge = '<span class="status-badge badge-present">มา</span>';
        } else if (student.status === 'absent') {
            statusBadge = '<span class="status-badge badge-absent">ลา</span>';
        } else if (student.status === 'late') {
            statusBadge = '<span class="status-badge badge-late">สาย</span>';
        }
        
        // Arrived status
        let arrivedStatus = '';
        if (student.arrived) {
            arrivedStatus = '<span class="status-badge badge-arrived">ถึงแล้ว</span>';
        } else if (student.status === 'present' || student.status === 'late') {
            arrivedStatus = '<span style="color: var(--absent-color)">ยังไม่ถึง</span>';
        } else {
            arrivedStatus = '-';
        }
        
        row.innerHTML = `
            <td>${student.name}</td>
            <td>${statusBadge}</td>
            <td>${student.time}</td>
            <td>${arrivedStatus}</td>
            <td><button onclick="openUpdateModal(${student.id})" class="update-btn">อัปเดต</button></td>
        `;
        
        tableBody.appendChild(row);
    });
}

// Open update modal for driver
function openUpdateModal(studentId) {
    const student = students.find(s => s.id === studentId);
    if (student) {
        currentStudentUpdating = studentId;
        
        // Set current values in modal
        document.getElementById('update-status-select').value = student.status;
        document.getElementById('update-arrived-checkbox').checked = student.arrived;
        
        updateStatusModal.style.display = 'flex';
    }
}

// Close update modal
function closeUpdateModal() {
    updateStatusModal.style.display = 'none';
    currentStudentUpdating = null;
}

// Confirm status update
function confirmStatusUpdate() {
    if (currentStudentUpdating) {
        const status = document.getElementById('update-status-select').value;
        const arrived = document.getElementById('update-arrived-checkbox').checked;
        
        const student = students.find(s => s.id === currentStudentUpdating);
        if (student) {
            student.status = status;
            student.arrived = arrived;
            
            // Update time
            const now = new Date();
            const hours = now.getHours().toString().padStart(2, '0');
            const minutes = now.getMinutes().toString().padStart(2, '0');
            
            if (status === 'present' || status === 'late') {
                student.time = `${hours}:${minutes} น.`;
                if (status === 'late') {
                    student.time += ' (สาย)';
                }
            } else {
                student.time = 'ลา';
                student.arrived = false;
            }
            
            // Close modal and reload dashboard
            closeUpdateModal();
            loadDashboard();
            
            // In a real app, send this update to the server
            // and broadcast to other connected clients
            broadcastUpdate(student);
        }
    }
}

// Broadcast update to other clients (simulated)
function broadcastUpdate(updatedStudent) {
    console.log(`Broadcasting update for ${updatedStudent.name}`);
    // In a real app, this would use WebSockets or similar technology
    // to notify other connected clients about the status change
}

// Show weekly report modal
function showWeeklyReport(studentName) {
    const studentData = weeklyData[studentName] || [];
    
    let html = `
        <h4>${studentName}</h4>
        <table class="weekly-table">
            <thead>
                <tr>
                    <th>วัน</th>
                    <th>สถานะ</th>
                    <th>เวลา</th>
                    <th>ถึงโรงเรียน</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    studentData.forEach(day => {
        let statusClass = '';
        if (day.status === 'present') statusClass = 'day-present';
        else if (day.status === 'absent') statusClass = 'day-absent';
        else if (day.status === 'late') statusClass = 'day-late';
        
        let statusText = '';
        if (day.status === 'present') statusText = 'มา';
        else if (day.status === 'absent') statusText = 'ลา';
        else if (day.status === 'late') statusText = 'สาย';
        
        let arrivedText = day.arrived ? 'ถึงแล้ว' : 'ยังไม่ถึง';
        let arrivedClass = day.arrived ? 'badge-arrived' : '';
        
        html += `
            <tr>
                <td>${day.day}</td>
                <td class="${statusClass}">${statusText}</td>
                <td>${day.time}</td>
                <td><span class="status-badge ${arrivedClass}">${arrivedText}</span></td>
            </tr>
        `;
    });
    
    html += `
            </tbody>
        </table>
    `;
    
    weeklyReportContent.innerHTML = html;
    weeklyReportModal.style.display = 'flex';
}

// Close modal
function closeModal() {
    weeklyReportModal.style.display = 'none';
}

// Simulate van movement (for demo purposes)
function simulateVanMovement() {
    if (currentUser.role === 'driver' || currentUser.role === 'parent') {
        vanLocation.moving = true;
        
        const moveVan = () => {
            if (vanLocation.moving) {
                // Move van slightly
                vanLocation.lat += (Math.random() - 0.5) * 0.001;
                vanLocation.lng += (Math.random() - 0.5) * 0.001;
                
                // Update map if exists
                if (vanMarker) {
                    vanMarker.setPosition({ lat: vanLocation.lat, lng: vanLocation.lng });
                    if (vanMap) {
                        vanMap.panTo({ lat: vanLocation.lat, lng: vanLocation.lng });
                    }
                }
                
                // Update students' locations who are present
                students.forEach(student => {
                    if (student.status === 'present' && !student.arrived) {
                        student.lat = vanLocation.lat + (Math.random() - 0.5) * 0.0005;
                        student.lng = vanLocation.lng + (Math.random() - 0.5) * 0.0005;
                    }
                });
                
                setTimeout(moveVan, 3000);
            }
        };
        
        moveVan();
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    if (event.target === weeklyReportModal) {
        closeModal();
    }
    if (event.target === updateStatusModal) {
        closeUpdateModal();
    }
};