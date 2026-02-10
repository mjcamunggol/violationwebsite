export const users = [
    {
        id: 'STU001',
        username: 'juan.student',
        password: 'student123',
        role: 'student',
        name: 'Juan Dela Cruz',
        grade: '10',
        section: 'Einstein'
    },
    {
        id: 'OFF001',
        username: 'maria.officer',
        password: 'officer123',
        role: 'officer',
        name: 'Maria Santos',
        position: 'Discipline Officer'
    }
];

export const violations = [
    {
        id: 'V001',
        studentId: 'STU001',
        type: 'Tardiness',
        description: 'Late to class by 15 minutes without valid excuse',
        date: '2026-02-05',
        severity: 'Minor',
        status: 'Active'
    },
    {
        id: 'V002',
        studentId: 'STU001',
        type: 'Dress Code Violation',
        description: 'Wearing improper uniform (missing ID)',
        date: '2026-02-08',
        severity: 'Minor',
        status: 'Active'
    },
    {
        id: 'V003',
        studentId: 'STU001',
        type: 'Disruptive Behavior',
        description: 'Talking during class despite multiple warnings',
        date: '2026-02-09',
        severity: 'Major',
        status: 'Active'
    }
];

export const notifications = [
    {
        id: 'N001',
        studentId: 'STU001',
        message: 'You are required to attend a disciplinary meeting on February 12, 2026 at 2:00 PM in the Discipline Office.',
        date: '2026-02-10',
        read: false
    }
];

export const appeals = [
    {
        id: 'A001',
        violationId: 'V001',
        studentId: 'STU001',
        reason: 'I was assisting a teacher with classroom setup which caused the delay.',
        status: 'Pending',
        dateSubmitted: '2026-02-10'
    }
];
