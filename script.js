import { users, violations, notifications, appeals } from "./data.js";
        
        // Current logged in user
        let currentUser = null;
        
        // ========================================
        // AUTHENTICATION
        // ========================================
        
        document.getElementById('loginForm').addEventListener('submit', function(e) {
            e.preventDefault();
            login();
        });
        
        function login() {
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            const user = users.find(u => u.username === username && u.password === password);
            
            if (user) {
                currentUser = user;
                hideLoginError();
                document.getElementById('loginPage').style.display = 'none';
                
                if (user.role === 'student') {
                    showStudentDashboard();
                } else if (user.role === 'officer') {
                    showOfficerDashboard();
                }
                
                // Clear form
                document.getElementById('loginForm').reset();
            } else {
                showLoginError('Invalid username or password');
            }
        }
        
        function logout() {
            currentUser = null;
            document.getElementById('studentDashboard').classList.remove('active');
            document.getElementById('officerDashboard').classList.remove('active');
            document.getElementById('loginPage').style.display = 'flex';
            document.getElementById('loginForm').reset();
        }
        
        function showLoginError(message) {
            const alert = document.getElementById('loginAlert');
            alert.textContent = message;
            alert.classList.remove('hidden');
        }
        
        function hideLoginError() {
            const alert = document.getElementById('loginAlert');
            alert.classList.add('hidden');
        }
        
        // ========================================
        // STUDENT DASHBOARD
        // ========================================
        
        function showStudentDashboard() {
            document.getElementById('studentDashboard').classList.add('active');
            document.getElementById('studentName').textContent = currentUser.name;
            
            updateStudentStats();
            loadStudentViolations();
            loadStudentAppeals();
            loadStudentNotifications();
            populateAppealViolationSelect();
        }
        
        function updateStudentStats() {
            const studentViolations = violations.filter(v => v.studentId === currentUser.id);
            const majorViolations = studentViolations.filter(v => v.severity === 'Major');
            const studentAppeals = appeals.filter(a => a.studentId === currentUser.id && a.status === 'Pending');
            
            document.getElementById('studentTotalViolations').textContent = studentViolations.length;
            document.getElementById('studentMajorViolations').textContent = majorViolations.length;
            document.getElementById('studentPendingAppeals').textContent = studentAppeals.length;
        }
        
        function loadStudentViolations() {
            const tbody = document.getElementById('studentViolationsBody');
            const studentViolations = violations.filter(v => v.studentId === currentUser.id);
            
            if (studentViolations.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center">No violations found</td></tr>';
                return;
            }
            
            tbody.innerHTML = studentViolations.map(v => `
                <tr>
                    <td>${formatDate(v.date)}</td>
                    <td><strong>${v.type}</strong></td>
                    <td>${v.description}</td>
                    <td><span class="badge badge-${v.severity.toLowerCase()}">${v.severity}</span></td>
                    <td><span class="badge badge-${v.status.toLowerCase()}">${v.status}</span></td>
                    <td>
                        <button class="btn btn-primary btn-sm" onclick="viewViolationDetails('${v.id}')">View</button>
                    </td>
                </tr>
            `).join('');
        }
        
        function loadStudentAppeals() {
            const tbody = document.getElementById('studentAppealsBody');
            const studentAppeals = appeals.filter(a => a.studentId === currentUser.id);
            
            if (studentAppeals.length === 0) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center">No appeals submitted</td></tr>';
                return;
            }
            
            tbody.innerHTML = studentAppeals.map(a => {
                const violation = violations.find(v => v.id === a.violationId);
                return `
                    <tr>
                        <td>${formatDate(a.dateSubmitted)}</td>
                        <td>${violation ? violation.type : 'N/A'}</td>
                        <td>${a.reason}</td>
                        <td><span class="badge badge-${a.status.toLowerCase()}">${a.status}</span></td>
                    </tr>
                `;
            }).join('');
        }
        
        function loadStudentNotifications() {
            const studentNotifications = notifications.filter(n => n.studentId === currentUser.id);
            
            if (studentNotifications.length === 0) {
                document.getElementById('studentNotifications').classList.add('hidden');
                return;
            }
            
            document.getElementById('studentNotifications').classList.remove('hidden');
            document.getElementById('notificationList').innerHTML = studentNotifications.map(n => `
                <div class="notification-item">
                    <div class="notification-date">${formatDate(n.date)}</div>
                    <div class="notification-message">${n.message}</div>
                </div>
            `).join('');
        }
        
        // ========================================
        // OFFICER DASHBOARD
        // ========================================
        
        function showOfficerDashboard() {
            document.getElementById('officerDashboard').classList.add('active');
            document.getElementById('officerName').textContent = currentUser.name;
            
            updateOfficerStats();
            loadOfficerViolations();
            loadOfficerAppeals();
        }
        
        function updateOfficerStats() {
            const majorViolations = violations.filter(v => v.severity === 'Major');
            const pendingAppeals = appeals.filter(a => a.status === 'Pending');
            const activeStudents = new Set(violations.map(v => v.studentId)).size;
            
            document.getElementById('officerTotalViolations').textContent = violations.length;
            document.getElementById('officerMajorViolations').textContent = majorViolations.length;
            document.getElementById('officerPendingAppeals').textContent = pendingAppeals.length;
            document.getElementById('activeStudents').textContent = activeStudents;
        }
        
        function loadOfficerViolations() {
            const tbody = document.getElementById('officerViolationsBody');
            
            if (violations.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7" class="text-center">No violations found</td></tr>';
                return;
            }
            
            tbody.innerHTML = violations.map(v => {
                const student = users.find(u => u.id === v.studentId);
                return `
                    <tr>
                        <td><code>${v.id}</code></td>
                        <td>${student ? student.name : 'Unknown'}</td>
                        <td>${formatDate(v.date)}</td>
                        <td><strong>${v.type}</strong></td>
                        <td><span class="badge badge-${v.severity.toLowerCase()}">${v.severity}</span></td>
                        <td><span class="badge badge-${v.status.toLowerCase()}">${v.status}</span></td>
                        <td>
                            <button class="btn btn-primary btn-sm" onclick="openEditViolationModal('${v.id}')">Edit</button>
                        </td>
                    </tr>
                `;
            }).join('');
        }
        
        function loadOfficerAppeals() {
            const tbody = document.getElementById('officerAppealsBody');
            
            if (appeals.length === 0) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center">No appeals found</td></tr>';
                return;
            }
            
            tbody.innerHTML = appeals.map(a => {
                const student = users.find(u => u.id === a.studentId);
                const violation = violations.find(v => v.id === a.violationId);
                return `
                    <tr>
                        <td>${student ? student.name : 'Unknown'}</td>
                        <td>${violation ? violation.type : 'N/A'}</td>
                        <td>${formatDate(a.dateSubmitted)}</td>
                        <td>${a.reason}</td>
                        <td><span class="badge badge-${a.status.toLowerCase()}">${a.status}</span></td>
                        <td>
                            ${a.status === 'Pending' ? `
                                <button class="btn btn-success btn-sm" onclick="updateAppealStatus('${a.id}', 'Approved')">Approve</button>
                                <button class="btn btn-danger btn-sm" onclick="updateAppealStatus('${a.id}', 'Denied')">Deny</button>
                            ` : '-'}
                        </td>
                    </tr>
                `;
            }).join('');
        }
        
        // ========================================
        // VIOLATIONS MANAGEMENT
        // ========================================
        
        function openAddViolationModal() {
            document.getElementById('addViolationModal').classList.add('active');
        }
        
        function closeAddViolationModal() {
            document.getElementById('addViolationModal').classList.remove('active');
            document.getElementById('addViolationForm').reset();
        }
        
        function addViolation() {
            const studentId = document.getElementById('newViolationStudentId').value;
            const type = document.getElementById('newViolationType').value;
            const severity = document.getElementById('newViolationSeverity').value;
            const description = document.getElementById('newViolationDescription').value;
            
            if (!studentId || !type || !description) {
                alert('Please fill in all required fields');
                return;
            }
            
            const newViolation = {
                id: 'V' + String(violations.length + 1).padStart(3, '0'),
                studentId: studentId,
                type: type,
                description: description,
                date: new Date().toISOString().split('T')[0],
                severity: severity,
                status: 'Active'
            };
            
            violations.push(newViolation);
            closeAddViolationModal();
            updateOfficerStats();
            loadOfficerViolations();
            alert('Violation added successfully!');
        }
        
        function openEditViolationModal(violationId) {
            const violation = violations.find(v => v.id === violationId);
            if (!violation) return;
            
            document.getElementById('editViolationId').value = violation.id;
            document.getElementById('editViolationType').value = violation.type;
            document.getElementById('editViolationSeverity').value = violation.severity;
            document.getElementById('editViolationDescription').value = violation.description;
            document.getElementById('editViolationStatus').value = violation.status;
            
            document.getElementById('editViolationModal').classList.add('active');
        }
        
        function closeEditViolationModal() {
            document.getElementById('editViolationModal').classList.remove('active');
            document.getElementById('editViolationForm').reset();
        }
        
        function updateViolation() {
            const id = document.getElementById('editViolationId').value;
            const type = document.getElementById('editViolationType').value;
            const severity = document.getElementById('editViolationSeverity').value;
            const description = document.getElementById('editViolationDescription').value;
            const status = document.getElementById('editViolationStatus').value;
            
            const violation = violations.find(v => v.id === id);
            if (violation) {
                violation.type = type;
                violation.severity = severity;
                violation.description = description;
                violation.status = status;
                
                closeEditViolationModal();
                updateOfficerStats();
                loadOfficerViolations();
                alert('Violation updated successfully!');
            }
        }
        
        function viewViolationDetails(violationId) {
            const violation = violations.find(v => v.id === violationId);
            if (violation) {
                alert(`Violation Details:\n\nType: ${violation.type}\nDate: ${formatDate(violation.date)}\nSeverity: ${violation.severity}\nStatus: ${violation.status}\n\nDescription:\n${violation.description}`);
            }
        }
        
        // ========================================
        // APPEALS MANAGEMENT
        // ========================================
        
        function openAppealModal() {
            document.getElementById('appealModal').classList.add('active');
        }
        
        function closeAppealModal() {
            document.getElementById('appealModal').classList.remove('active');
            document.getElementById('appealForm').reset();
        }
        
        function populateAppealViolationSelect() {
            const select = document.getElementById('appealViolationId');
            const studentViolations = violations.filter(v => v.studentId === currentUser.id && v.status === 'Active');
            
            select.innerHTML = '<option value="">Choose a violation...</option>' + 
                studentViolations.map(v => `
                    <option value="${v.id}">${v.type} - ${formatDate(v.date)}</option>
                `).join('');
        }
        
        function submitAppeal() {
            const violationId = document.getElementById('appealViolationId').value;
            const reason = document.getElementById('appealReason').value;
            
            if (!violationId || !reason) {
                alert('Please fill in all required fields');
                return;
            }
            
            // Check if appeal already exists
            const existingAppeal = appeals.find(a => a.violationId === violationId && a.studentId === currentUser.id);
            if (existingAppeal) {
                alert('You have already submitted an appeal for this violation');
                return;
            }
            
            const newAppeal = {
                id: 'A' + String(appeals.length + 1).padStart(3, '0'),
                violationId: violationId,
                studentId: currentUser.id,
                reason: reason,
                status: 'Pending',
                dateSubmitted: new Date().toISOString().split('T')[0]
            };
            
            appeals.push(newAppeal);
            closeAppealModal();
            updateStudentStats();
            loadStudentAppeals();
            alert('Appeal submitted successfully!');
        }
        
        function updateAppealStatus(appealId, status) {
            const appeal = appeals.find(a => a.id === appealId);
            if (appeal) {
                appeal.status = status;
                updateOfficerStats();
                loadOfficerAppeals();
                alert(`Appeal ${status.toLowerCase()} successfully!`);
            }
        }
        
        // ========================================
        // NOTIFICATIONS
        // ========================================
        
        function openNotificationModal() {
            document.getElementById('notificationModal').classList.add('active');
        }
        
        function closeNotificationModal() {
            document.getElementById('notificationModal').classList.remove('active');
            document.getElementById('notificationForm').reset();
        }
        
        function sendNotification() {
            const studentId = document.getElementById('notificationStudentId').value;
            const message = document.getElementById('notificationMessage').value;
            
            if (!studentId || !message) {
                alert('Please fill in all required fields');
                return;
            }
            
            const newNotification = {
                id: 'N' + String(notifications.length + 1).padStart(3, '0'),
                studentId: studentId,
                message: message,
                date: new Date().toISOString().split('T')[0],
                read: false
            };
            
            notifications.push(newNotification);
            closeNotificationModal();
            alert('Notification sent successfully!');
        }
        
        // ========================================
        // FILTERING
        // ========================================
        
        function filterViolations() {
            const searchTerm = document.getElementById('searchStudent').value.toLowerCase();
            const severityFilter = document.getElementById('filterSeverity').value;
            const statusFilter = document.getElementById('filterStatus').value;
            
            const tbody = document.getElementById('officerViolationsBody');
            const filteredViolations = violations.filter(v => {
                const student = users.find(u => u.id === v.studentId);
                const studentName = student ? student.name.toLowerCase() : '';
                
                const matchesSearch = studentName.includes(searchTerm) || v.studentId.toLowerCase().includes(searchTerm);
                const matchesSeverity = !severityFilter || v.severity === severityFilter;
                const matchesStatus = !statusFilter || v.status === statusFilter;
                
                return matchesSearch && matchesSeverity && matchesStatus;
            });
            
            if (filteredViolations.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7" class="text-center">No violations found matching the filters</td></tr>';
                return;
            }
            
            tbody.innerHTML = filteredViolations.map(v => {
                const student = users.find(u => u.id === v.studentId);
                return `
                    <tr>
                        <td><code>${v.id}</code></td>
                        <td>${student ? student.name : 'Unknown'}</td>
                        <td>${formatDate(v.date)}</td>
                        <td><strong>${v.type}</strong></td>
                        <td><span class="badge badge-${v.severity.toLowerCase()}">${v.severity}</span></td>
                        <td><span class="badge badge-${v.status.toLowerCase()}">${v.status}</span></td>
                        <td>
                            <button class="btn btn-primary btn-sm" onclick="openEditViolationModal('${v.id}')">Edit</button>
                        </td>
                    </tr>
                `;
            }).join('');
        }
        
        // ========================================
        // UTILITY FUNCTIONS
        // ========================================
        
        function formatDate(dateString) {
            const date = new Date(dateString);
            const options = { year: 'numeric', month: 'short', day: 'numeric' };
            return date.toLocaleDateString('en-US', options);
        }
        
        // Close modals when clicking outside
        window.addEventListener('click', function(event) {
            if (event.target.classList.contains('modal')) {
                event.target.classList.remove('active');
            }
        });