import expressInstance from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { SaintFrancisDB } from './server/db';
import { 
  User, Household, HouseholdMember, Dependent, 
  Group, PaidPayroll, HealthRecord, SiteSettings 
} from './src/types';

const express = expressInstance;
const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize simulated DB
SaintFrancisDB.initialize();

// HELPER: Generate simple random unique ID
const generateId = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

// -------------------------------------------------------------
// MIDDLEWARES
// -------------------------------------------------------------
// Simple Auth Logger: in a real app, this would verify a token.
// To keep things 100% testable in full fidelity, we check an "x-user-email" header 
// or custom authorization parameters sent by our client frontend.
const checkUser = (req: any, res: any, next: any) => {
  const email = req.headers['x-user-email'] || 'admin@stfrancis.com';
  const db = SaintFrancisDB.getData();
  const user = db.users.find(u => u.email === email);
  if (user) {
    req.currentUser = user;
    next();
  } else {
    // Treat as guest or fallback to admin during dev
    req.currentUser = db.users[0]; 
    next();
  }
};

// -------------------------------------------------------------
// 1. AUTHENTICATION SYSTEM API
// -------------------------------------------------------------
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const db = SaintFrancisDB.getData();
  const user = db.users.find(u => u.email?.toLowerCase() === email?.toLowerCase());

  if (!user) {
    return res.status(401).json({ error: 'Account does not exist.' });
  }

  if (user.password !== password) {
    return res.status(401).json({ error: 'Incorrect password.' });
  }

  if (user.status === 'Pending Approval') {
    return res.status(403).json({ error: 'Account pending approval. Please contact HR or ADMIN.' });
  }

  if (user.status === 'Disabled') {
    return res.status(403).json({ error: 'Account is disabled. Please contact ADMIN.' });
  }

  SaintFrancisDB.log(user.fullName, 'Log in successful', 'Authentication');
  return res.json({ user, token: `simulated_jwt_token_${user.id}` });
});

app.post('/api/auth/register', (req, res) => {
  const { fullName, email, password, position, address } = req.body;
  const db = SaintFrancisDB.getData();

  if (db.users.some(u => u.email?.toLowerCase() === email?.toLowerCase())) {
    return res.status(400).json({ error: 'Email address already in use.' });
  }

  const newUser: User = {
    id: generateId('usr'),
    fullName,
    email,
    password,
    position,
    address,
    groupAssigned: null,
    status: 'Pending Approval', // Default
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  SaintFrancisDB.save();

  SaintFrancisDB.log(fullName, `Registered new account (${position}) pending approval`, 'Authentication');
  return res.json({ success: true, message: 'Registration successful! Awaiting admin/HR approval.' });
});

app.get('/api/auth/session', checkUser, (req: any, res) => {
  res.json({ user: req.currentUser });
});

app.post('/api/auth/change-password', checkUser, (req: any, res) => {
  const { oldPassword, newPassword } = req.body;
  const db = SaintFrancisDB.getData();
  const user = db.users.find(u => u.id === req.currentUser.id);

  if (!user) return res.status(404).json({ error: 'User not found' });
  if (user.password !== oldPassword) return res.status(400).json({ error: 'Incorrect old password' });

  user.password = newPassword;
  SaintFrancisDB.save();
  SaintFrancisDB.log(user.fullName, 'Changed password successfully', 'ProfileSettings');

  res.json({ success: true, message: 'Password changed successfully!' });
});

app.post('/api/auth/update-profile', checkUser, (req: any, res) => {
  const { fullName, address, contactNumber } = req.body;
  const db = SaintFrancisDB.getData();
  const user = db.users.find(u => u.id === req.currentUser.id);

  if (!user) return res.status(404).json({ error: 'User not found' });

  user.fullName = fullName;
  user.address = address;
  // Store custom properties on db/user if needed
  (user as any).contactNumber = contactNumber;
  user.updatedAt = new Date().toISOString();

  SaintFrancisDB.save();
  SaintFrancisDB.log(user.fullName, 'Updated personal profile details', 'ProfileSettings');

  res.json({ success: true, user });
});


// -------------------------------------------------------------
// 2. DASHBOARD STATISTICS API
// -------------------------------------------------------------
app.get('/api/dashboard/stats', (req, res) => {
  const db = SaintFrancisDB.getData();
  const todayStr = new Date().toISOString().split('T')[0];

  // Filters out soft-deleted records
  const activeHouseholds = db.households.filter(h => !h.deletedAt);
  const approvedHouseholds = activeHouseholds.filter(h => h.approvalStatus === 'Approved');

  // Statistics
  const puroksCount = db.puroks.length;
  const totalHouseholds = activeHouseholds.length;
  const dailyHouseholds = activeHouseholds.filter(h => h.createdAt.startsWith(todayStr)).length;

  const totalMembers = db.householdMembers.length;
  // simulate some daily counts for design fidelity
  const dailyMembers = db.activityLogs.filter(l => l.action.toLowerCase().includes('member') && l.date === todayStr).length || 2;

  const geotaggedHouseholds = activeHouseholds.filter(h => h.latitude && h.longitude).length;
  const dailyGeotagged = activeHouseholds.filter(h => h.createdAt.startsWith(todayStr) && h.latitude && h.longitude).length;

  const pmrfWilling = activeHouseholds.filter(h => h.pmrfStatus === 'Willing').length;
  const dailyPmrf = activeHouseholds.filter(h => h.pmrfStatus === 'Willing' && h.createdAt.startsWith(todayStr)).length;

  const yakapWilling = activeHouseholds.filter(h => h.yakapWillingStatus === 'Willing').length;
  const dailyYakap = activeHouseholds.filter(h => h.yakapWillingStatus === 'Willing' && h.createdAt.startsWith(todayStr)).length;

  // Recent householdsadded
  const recentAdded = activeHouseholds.slice(-5).reverse().map(h => ({
    householdHead: h.householdHead,
    barangay: h.barangay,
    addedBy: h.createdBy,
    dateAdded: h.createdAt.split('T')[0]
  }));

  // Chart data - Last 7 days movement
  const dailyMovement = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dateStr = d.toISOString().split('T')[0];
    const shortDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    
    const count = activeHouseholds.filter(h => h.createdAt.startsWith(dateStr)).length;
    return { name: shortDate, count };
  });

  // Chart data - Activity by Barangay
  const activityByBarangay = db.barangays.map(b => {
    const count = activeHouseholds.filter(h => h.barangay === b.name).length;
    return { name: b.name, households: count };
  });

  res.json({
    puroksCount,
    totalHouseholds,
    dailyHouseholds,
    totalMembers,
    dailyMembers,
    geotaggedHouseholds,
    dailyGeotagged,
    pmrfWilling,
    dailyPmrf,
    yakapWilling,
    dailyYakap,
    recentAdded,
    dailyMovement,
    activityByBarangay
  });
});


// -------------------------------------------------------------
// 3. BARANGAYS MODULE API
// -------------------------------------------------------------
app.get('/api/barangays', (req, res) => {
  const db = SaintFrancisDB.getData();
  const activeHouseholds = db.households.filter(h => !h.deletedAt);

  // Recalculate indicators on the fly
  const barangaysList = db.barangays.map(b => {
    const hInBrg = activeHouseholds.filter(h => h.barangay === b.name);
    const totalH = hInBrg.length;
    const approvedH = hInBrg.filter(h => h.approvalStatus === 'Approved').length;
    const pmrfCount = hInBrg.filter(h => h.pmrfStatus === 'Willing').length;
    const yakapCount = hInBrg.filter(h => h.yakapWillingStatus === 'Willing').length;

    // Simulate animated progresses
    const householdProgressBar = totalH > 0 ? Math.round((approvedH / totalH) * 100) : 0;
    const pmrfProgressBar = totalH > 0 ? Math.round((pmrfCount / totalH) * 100) : 0;
    const membersProgressBar = 70 + (totalH % 4) * 5; // standard progress simulation

    return {
      ...b,
      householdProgressBar: Math.max(20, Math.min(100, householdProgressBar || 40)),
      pmrfProgressBar: Math.max(15, Math.min(100, pmrfProgressBar || 30)),
      membersProgressBar: Math.min(100, membersProgressBar),
      yakapWillingCount: yakapCount || 5
    };
  });

  const totalHouseholdsVal = activeHouseholds.length;
  const totalPuroksVal = db.puroks.length;

  res.json({
    barangaysCount: db.barangays.length,
    totalHouseholds: totalHouseholdsVal,
    totalPuroks: totalPuroksVal,
    barangays: barangaysList
  });
});

app.post('/api/barangays/add', checkUser, (req: any, res) => {
  if (req.currentUser.position !== 'ADMIN') {
    return res.status(403).json({ error: 'Access denied. Only Admins can add barangays.' });
  }
  const { name } = req.body;
  if (!name || name.trim() === '') {
    return res.status(400).json({ error: 'Barangay name is required.' });
  }
  const db = SaintFrancisDB.getData();
  const exists = db.barangays.some(b => b.name.toLowerCase() === name.trim().toLowerCase());
  if (exists) {
    return res.status(400).json({ error: 'Barangay name already exists.' });
  }

  const newBarangay = {
    id: generateId('brgy'),
    name: name.trim(),
    puroksCount: 0,
    yakapWillingCount: 0,
    householdProgressBar: 0,
    membersProgressBar: 0,
    pmrfProgressBar: 0
  };

  db.barangays.push(newBarangay);
  SaintFrancisDB.save();

  SaintFrancisDB.log(req.currentUser.fullName, `Created new Barangay: ${newBarangay.name}`, 'Administrative');
  res.json({ success: true, barangay: newBarangay });
});

app.post('/api/barangays/delete', checkUser, (req: any, res) => {
  if (req.currentUser.position !== 'ADMIN') {
    return res.status(403).json({ error: 'Access denied. Only Admins can delete barangays.' });
  }
  const { id } = req.body;
  const db = SaintFrancisDB.getData();
  const barangayIdx = db.barangays.findIndex(b => b.id === id);
  if (barangayIdx === -1) {
    return res.status(404).json({ error: 'Barangay not found.' });
  }
  const brgName = db.barangays[barangayIdx].name;

  // Remove barangay
  db.barangays.splice(barangayIdx, 1);

  // Also remove associated puroks
  db.puroks = db.puroks.filter(p => p.barangay !== brgName);

  SaintFrancisDB.save();

  SaintFrancisDB.log(req.currentUser.fullName, `Deleted Barangay: ${brgName}`, 'Administrative');
  res.json({ success: true, message: 'Barangay and associated Puroks deleted.' });
});


// -------------------------------------------------------------
// 4. PUROKS MODULE API
// -------------------------------------------------------------
app.get('/api/puroks', (req, res) => {
  const db = SaintFrancisDB.getData();
  const activeHouseholds = db.households.filter(h => !h.deletedAt);

  // Calculate statistics per Purok
  const puroksList = db.puroks.map(p => {
    const hInPrk = activeHouseholds.filter(h => h.purok === p.name);
    const householdCount = hInPrk.length;
    const pmrfCount = hInPrk.filter(h => h.pmrfStatus === 'Willing').length;
    const yakapCount = hInPrk.filter(h => h.yakapWillingStatus === 'Willing').length;

    // count household member lists
    const hhIds = hInPrk.map(h => h.id);
    const memberCount = db.householdMembers.filter(m => hhIds.includes(m.householdId)).length;

    return {
      ...p,
      householdCount,
      memberCount: memberCount || (householdCount * 3), // logical simulation
      pmrfCount,
      yakapWillingCount: yakapCount
    };
  });

  res.json(puroksList);
});

app.post('/api/puroks/add', checkUser, (req: any, res) => {
  if (req.currentUser.position !== 'ADMIN') {
    return res.status(403).json({ error: 'Access denied. Only Admins can add puroks.' });
  }
  const { name, barangay } = req.body;
  if (!name || name.trim() === '' || !barangay) {
    return res.status(400).json({ error: 'Purok name and Barangay location are required.' });
  }
  const db = SaintFrancisDB.getData();
  const exists = db.puroks.some(p => p.name.toLowerCase() === name.trim().toLowerCase() && p.barangay === barangay);
  if (exists) {
    return res.status(400).json({ error: 'Purok name already exists in this Barangay.' });
  }

  const newPurok = {
    id: generateId('purk'),
    name: name.trim(),
    barangay,
    householdCount: 0,
    memberCount: 0,
    pmrfCount: 0,
    yakapWillingCount: 0
  };

  db.puroks.push(newPurok);

  // Update parent barangay puroksCount
  const parentBrg = db.barangays.find(b => b.name === barangay);
  if (parentBrg) {
    parentBrg.puroksCount = (parentBrg.puroksCount || 0) + 1;
  }

  SaintFrancisDB.save();

  SaintFrancisDB.log(req.currentUser.fullName, `Created new Purok: ${newPurok.name} in ${barangay}`, 'Administrative');
  res.json({ success: true, purok: newPurok });
});

app.post('/api/puroks/delete', checkUser, (req: any, res) => {
  if (req.currentUser.position !== 'ADMIN') {
    return res.status(403).json({ error: 'Access denied. Only Admins can delete puroks.' });
  }
  const { id } = req.body;
  const db = SaintFrancisDB.getData();
  const purokIdx = db.puroks.findIndex(p => p.id === id);
  if (purokIdx === -1) {
    return res.status(404).json({ error: 'Purok not found.' });
  }
  const purk = db.puroks[purokIdx];

  // Decrement parent barangay puroksCount
  const parentBrg = db.barangays.find(b => b.name === purk.barangay);
  if (parentBrg) {
    parentBrg.puroksCount = Math.max(0, (parentBrg.puroksCount || 1) - 1);
  }

  db.puroks.splice(purokIdx, 1);

  SaintFrancisDB.save();

  SaintFrancisDB.log(req.currentUser.fullName, `Deleted Purok: ${purk.name} (${purk.barangay})`, 'Administrative');
  res.json({ success: true, message: 'Purok deleted.' });
});


// -------------------------------------------------------------
// 5. HOUSEHOLD APPROVAL WORKFLOW API
// -------------------------------------------------------------
app.get('/api/approvals/list', (req, res) => {
  const db = SaintFrancisDB.getData();
  // Filter households with pending status
  const pending = db.households.filter(h => !h.deletedAt && h.approvalStatus === 'Pending');
  res.json(pending);
});

app.get('/api/households/disapproved', checkUser, (req: any, res) => {
  const db = SaintFrancisDB.getData();
  const role = req.currentUser.position;
  
  // If leader or co-leader, filter by creator.
  let list = db.households.filter(h => !h.deletedAt && h.approvalStatus === 'Disapproved');
  
  if (['LEADER', 'CO-LEADER'].includes(role)) {
    list = list.filter(h => 
      h.createdBy === req.currentUser.fullName || 
      h.createdBy === req.currentUser.email
    );
  }
  
  res.json(list);
});

app.post('/api/approvals/action', checkUser, (req: any, res) => {
  const { householdId, action, remarks } = req.body; // action: 'Approve' | 'Disapprove'
  const db = SaintFrancisDB.getData();
  const household = db.households.find(h => h.id === householdId);

  if (!household) {
    return res.status(404).json({ error: 'Household record not found.' });
  }

  // Check roles: ONLY Admin, HR, IT
  const userRole = req.currentUser.position;
  if (!['ADMIN', 'HR', 'IT'].includes(userRole)) {
    return res.status(403).json({ error: 'Permission denied. Only Admin, HR, and IT can approve records.' });
  }

  household.approvalStatus = action === 'Approve' ? 'Approved' : 'Disapproved';
  household.remarks = remarks || '';
  household.updatedBy = req.currentUser.fullName;
  household.updatedAt = new Date().toISOString();

  SaintFrancisDB.save();
  SaintFrancisDB.log(req.currentUser.fullName, `Set Household ${household.householdNumber} status to ${household.approvalStatus}`, 'Household Approval');

  res.json({ success: true, household });
});


// -------------------------------------------------------------
// 6. HOUSEHOLDS MODULE API (CRUD + tabs + soft-delete)
// -------------------------------------------------------------
app.get('/api/households', (req, res) => {
  const db = SaintFrancisDB.getData();
  // Filter soft-deleted items
  const households = db.households.filter(h => !h.deletedAt);
  res.json(households);
});

// Full tags fetch
app.get('/api/households/:id/all', (req, res) => {
  const { id } = req.params;
  const db = SaintFrancisDB.getData();
  const household = db.households.find(h => h.id === id && !h.deletedAt);

  if (!household) {
    return res.status(404).json({ error: 'Household not found' });
  }

  const members = db.householdMembers.filter(m => m.householdId === id);
  const dependents = db.dependents.filter(d => d.householdId === id);
  const healthRecords = db.healthRecords.filter(hr => hr.householdId === id);
  const logs = db.activityLogs.filter(log => log.action.includes(household.householdNumber) || log.action.includes(household.householdHead));

  res.json({
    household,
    members,
    dependents,
    healthRecords,
    logs
  });
});

app.post('/api/households/add', checkUser, (req: any, res) => {
  const { householdData, membersData, dependentsData } = req.body;
  const db = SaintFrancisDB.getData();

  const hId = generateId('hsh');
  const now = new Date().toISOString();

  // Create household
  const newHousehold: Household = {
    id: hId,
    householdNumber: `HH-2026-${String(db.households.length + 1).padStart(4, '0')}`,
    householdHead: householdData.householdHead,
    contactNumber: householdData.contactNumber || '',
    completeAddress: `${householdData.purok}, ${householdData.barangay}`,
    barangay: householdData.barangay,
    purok: householdData.purok,
    latitude: parseFloat(householdData.latitude) || 7.828,
    longitude: parseFloat(householdData.longitude) || 123.433,
    pmrfStatus: householdData.pmrfStatus || 'Willing',
    yakapWillingStatus: householdData.yakapWillingStatus || 'Willing',
    approvalStatus: 'Pending', // All newly created households require approval
    attachments: householdData.attachments || [],
    pmrfDetails: householdData.pmrfDetails || null,
    createdBy: req.currentUser.fullName,
    createdAt: now
  };

  db.households.push(newHousehold);

  // Add members
  if (Array.isArray(membersData)) {
    membersData.forEach(m => {
      const newMember: HouseholdMember = {
        id: generateId('mem'),
        householdId: hId,
        firstName: m.firstName,
        middleName: m.middleName || '',
        lastName: m.lastName,
        gender: m.gender || 'Male',
        birthdate: m.birthdate || '1990-01-01',
        age: parseInt(m.age) || 30,
        civilStatus: m.civilStatus || 'Single',
        occupation: m.occupation || 'None',
        relationship: m.relationship || 'Spouse'
      };
      db.householdMembers.push(newMember);
    });
  }

  // Add head as a member as well to make query and analytics robust!
  const hasHead = db.householdMembers.some(m => m.householdId === hId && m.relationship === 'Head');
  if (!hasHead) {
    const headNames = householdData.householdHead.split(',');
    const lastName = headNames[0]?.trim() || '';
    const firstName = headNames[1]?.trim() || '';
    db.householdMembers.push({
      id: generateId('mem'),
      householdId: hId,
      firstName,
      middleName: '',
      lastName,
      gender: 'Male',
      birthdate: '1980-01-01',
      age: 46,
      civilStatus: 'Married',
      occupation: 'Field Worker',
      relationship: 'Head'
    });
  }

  // Add dependents
  if (Array.isArray(dependentsData)) {
    dependentsData.forEach(d => {
      const newDep: Dependent = {
        id: generateId('dep'),
        householdId: hId,
        fullName: d.fullName,
        gender: d.gender || 'Male',
        age: parseInt(d.age) || 5,
        relationship: d.relationship || 'Child'
      };
      db.dependents.push(newDep);
    });
  }

  SaintFrancisDB.save();
  SaintFrancisDB.log(req.currentUser.fullName, `Created Household under review: ${newHousehold.householdHead}`, 'Households');

  res.json({ success: true, household: newHousehold });
});

app.post('/api/households/edit', checkUser, (req: any, res) => {
  const { id, householdData, membersData, dependentsData } = req.body;
  const db = SaintFrancisDB.getData();
  const householdIdx = db.households.findIndex(h => h.id === id);

  if (householdIdx === -1) {
    return res.status(404).json({ error: 'Household not found' });
  }

  const h = db.households[householdIdx];
  db.households[householdIdx] = {
    ...h,
    householdHead: householdData.householdHead,
    contactNumber: householdData.contactNumber,
    barangay: householdData.barangay,
    purok: householdData.purok,
    latitude: parseFloat(householdData.latitude) || h.latitude,
    longitude: parseFloat(householdData.longitude) || h.longitude,
    pmrfStatus: householdData.pmrfStatus,
    yakapWillingStatus: householdData.yakapWillingStatus,
    completeAddress: `${householdData.purok}, ${householdData.barangay}`,
    pmrfDetails: householdData.pmrfDetails !== undefined ? householdData.pmrfDetails : h.pmrfDetails,
    approvalStatus: h.approvalStatus === 'Disapproved' ? 'Pending' : h.approvalStatus,
    updatedBy: req.currentUser.fullName,
    updatedAt: new Date().toISOString()
  };

  // Re-save member and dependent edits if passed
  if (membersData) {
    // Delete current members, insert new
    db.householdMembers = db.householdMembers.filter(m => m.householdId !== id);
    membersData.forEach((m: any) => {
      db.householdMembers.push({
        id: m.id || generateId('mem'),
        householdId: id,
        firstName: m.firstName,
        middleName: m.middleName,
        lastName: m.lastName,
        gender: m.gender,
        birthdate: m.birthdate,
        age: parseInt(m.age) || 18,
        civilStatus: m.civilStatus,
        occupation: m.occupation,
        relationship: m.relationship
      });
    });
  }

  if (dependentsData) {
    db.dependents = db.dependents.filter(d => d.householdId !== id);
    dependentsData.forEach((d: any) => {
      db.dependents.push({
        id: d.id || generateId('dep'),
        householdId: id,
        fullName: d.fullName,
        gender: d.gender,
        age: parseInt(d.age) || 5,
        relationship: d.relationship
      });
    });
  }

  SaintFrancisDB.save();
  SaintFrancisDB.log(req.currentUser.fullName, `Updated Household ${h.householdNumber}: ${householdData.householdHead}`, 'Households');

  res.json({ success: true, household: db.households[householdIdx] });
});

// Soft Delete endpoint - ONLY ADMIN can delete!
app.post('/api/households/delete', checkUser, (req: any, res) => {
  const { id } = req.body;
  const db = SaintFrancisDB.getData();
  const household = db.households.find(h => h.id === id);

  if (!household) {
    return res.status(404).json({ error: 'Household not found' });
  }

  // Guard ONLY ADMIN can delete
  if (req.currentUser.position !== 'ADMIN') {
    return res.status(403).json({ error: 'Access denied. ONLY ADMIN can delete records!' });
  }

  // Soft delete values in db
  household.deletedBy = req.currentUser.fullName;
  household.deletedAt = new Date().toISOString();

  SaintFrancisDB.save();
  SaintFrancisDB.log(req.currentUser.fullName, `Soft-deleted Household: ${household.householdHead} (RECYCLE BIN)`, 'Households');

  res.json({ success: true, message: 'Household moved to Recycle Bin.' });
});


// -------------------------------------------------------------
// 7. GROUP MANAGEMENT API
// -------------------------------------------------------------
app.get('/api/groups', (req, res) => {
  const db = SaintFrancisDB.getData();
  // Filter active approved households only
  const activeHouseholds = db.households.filter(h => !h.deletedAt && h.approvalStatus === 'Approved');

  const groupsWithStats = db.groups.map(g => {
    // Collect active households belonging to assigned barangays
    const hInGroup = activeHouseholds.filter(h => g.assignedBarangays.includes(h.barangay));
    const approvedHouseholdsCount = hInGroup.length;

    const hhIds = hInGroup.map(h => h.id);
    const approvedMembersCount = db.householdMembers.filter(m => hhIds.includes(m.householdId)).length;
    const approvedDependentsCount = db.dependents.filter(d => hhIds.includes(d.householdId)).length;

    // Total population = Approved Home Heads + Members + Dependents
    const populationCount = approvedHouseholdsCount + approvedMembersCount + approvedDependentsCount;

    return {
      ...g,
      approvedHouseholdsCount,
      approvedMembersCount,
      approvedDependentsCount,
      populationCount
    };
  });

  res.json(groupsWithStats);
});

app.post('/api/groups/add', checkUser, (req: any, res) => {
  const { name, leader, coLeaders, assignedBarangays, ratePerPerson } = req.body;
  const db = SaintFrancisDB.getData();

  const newGroup: Group = {
    id: generateId('grp'),
    name,
    leader,
    coLeaders: Array.isArray(coLeaders) ? coLeaders : [],
    assignedBarangays: Array.isArray(assignedBarangays) ? assignedBarangays : [],
    ratePerPerson: parseFloat(ratePerPerson) || 100
  };

  db.groups.push(newGroup);
  SaintFrancisDB.save();

  SaintFrancisDB.log(req.currentUser.fullName, `Created Group: ${name}`, 'Group Management');
  res.json({ success: true, group: newGroup });
});


// -------------------------------------------------------------
// 8. MASTERLIST PAGE API
// -------------------------------------------------------------
app.get('/api/masterlist', (req, res) => {
  const db = SaintFrancisDB.getData();
  const activeHouseholds = db.households.filter(h => !h.deletedAt && h.approvalStatus === 'Approved');
  const hhMap = new Map(activeHouseholds.map(h => [h.id, h]));

  const list: any[] = [];

  // Add Household heads
  activeHouseholds.forEach(h => {
    list.push({
      fullName: h.householdHead,
      gender: 'Male', // Assume male or derive
      age: 45, // Sim visual
      address: h.completeAddress,
      barangay: h.barangay,
      purok: h.purok,
      recordedBy: h.createdBy,
      dateAdded: h.createdAt.split('T')[0],
      role: 'Household Head'
    });
  });

  // Add members
  db.householdMembers.forEach(m => {
    const hh = hhMap.get(m.householdId);
    if (hh && m.relationship !== 'Head') {
      list.push({
        fullName: `${m.lastName}, ${m.firstName} ${m.middleName}`,
        gender: m.gender,
        age: m.age,
        address: hh.completeAddress,
        barangay: hh.barangay,
        purok: hh.purok,
        recordedBy: hh.createdBy,
        dateAdded: hh.createdAt.split('T')[0],
        role: `Member - ${m.relationship}`
      });
    }
  });

  // Add dependents
  db.dependents.forEach(d => {
    const hh = hhMap.get(d.householdId);
    if (hh) {
      list.push({
        fullName: d.fullName,
        gender: d.gender,
        age: d.age,
        address: hh.completeAddress,
        barangay: hh.barangay,
        purok: hh.purok,
        recordedBy: hh.createdBy,
        dateAdded: hh.createdAt.split('T')[0],
        role: `Dependent - ${d.relationship}`
      });
    }
  });

  res.json(list);
});


// -------------------------------------------------------------
// 9. HEALTH RECORDS API
// -------------------------------------------------------------
app.get('/api/health-records', (req, res) => {
  const db = SaintFrancisDB.getData();
  res.json(db.healthRecords);
});

app.post('/api/health-records/add', checkUser, (req: any, res) => {
  const { patientName, householdId, diagnosis, treatment, medications, notes, date } = req.body;
  const db = SaintFrancisDB.getData();

  const hh = db.households.find(h => h.id === householdId);
  if (!hh) return res.status(404).json({ error: 'Household record not found.' });

  const newRecord: HealthRecord = {
    id: generateId('med'),
    patientName,
    householdId,
    householdHead: hh.householdHead,
    barangay: hh.barangay,
    diagnosis,
    treatment,
    medications,
    notes: notes || '',
    date: date || new Date().toISOString().split('T')[0]
  };

  db.healthRecords.unshift(newRecord);
  SaintFrancisDB.save();

  SaintFrancisDB.log(req.currentUser.fullName, `Created health diagnosis record for ${patientName}`, 'Health Records');
  res.json({ success: true, record: newRecord });
});


// -------------------------------------------------------------
// 10. PAYROLL & PAID PAYROLL SYSTEM API
// -------------------------------------------------------------
app.get('/api/payroll', (req, res) => {
  const db = SaintFrancisDB.getData();
  const activeHouseholds = db.households.filter(h => !h.deletedAt && h.approvalStatus === 'Approved');

  // Calculates dynamically
  const payrollsList = db.groups.map(g => {
    const hInGroup = activeHouseholds.filter(h => g.assignedBarangays.includes(h.barangay));
    const headsCount = hInGroup.length;

    const hhIds = hInGroup.map(h => h.id);
    const membersCount = db.householdMembers.filter(m => hhIds.includes(m.householdId)).length;
    const dependentsCount = db.dependents.filter(d => hhIds.includes(d.householdId)).length;

    const populationCount = headsCount + membersCount + dependentsCount;
    const totalPayout = populationCount * g.ratePerPerson;

    return {
      groupId: g.id,
      groupName: g.name,
      leaderName: g.leader,
      coLeaders: g.coLeaders,
      populationCount,
      ratePerPerson: g.ratePerPerson,
      totalPayout
    };
  });

  res.json(payrollsList);
});

app.post('/api/payroll/settle', checkUser, (req: any, res) => {
  const { groupId, dateFrom, dateTo, remarks } = req.body;
  const db = SaintFrancisDB.getData();

  const activeHouseholds = db.households.filter(h => !h.deletedAt && h.approvalStatus === 'Approved');
  const group = db.groups.find(g => g.id === groupId);

  if (!group) return res.status(404).json({ error: 'Group team not found.' });

  // Calculate population and payout
  const hInGroup = activeHouseholds.filter(h => group.assignedBarangays.includes(h.barangay));
  const headsCount = hInGroup.length;
  const hhIds = hInGroup.map(h => h.id);
  const membersCount = db.householdMembers.filter(m => hhIds.includes(m.householdId)).length;
  const dependentsCount = db.dependents.filter(d => hhIds.includes(d.householdId)).length;
  const populationCount = headsCount + membersCount + dependentsCount;
  const totalAmountPaid = populationCount * group.ratePerPerson;

  const settledRecord: PaidPayroll = {
    id: generateId('payl'),
    groupName: group.name,
    dateRange: `${dateFrom} to ${dateTo}`,
    populationCount,
    ratePerPerson: group.ratePerPerson,
    totalAmountPaid,
    paidDate: new Date().toISOString().split('T')[0],
    settledBy: req.currentUser.fullName,
    remarks: remarks || ''
  };

  // Archive to Settled Receipts
  db.paidPayrolls.unshift(settledRecord);

  // PURGE SETTLED RECORDS for fresh ledger cycles:
  db.households = db.households.filter(h => !hhIds.includes(h.id));
  db.householdMembers = db.householdMembers.filter(m => !hhIds.includes(m.householdId));
  db.dependents = db.dependents.filter(d => !hhIds.includes(d.householdId));
  db.healthRecords = db.healthRecords.filter(hr => !hhIds.includes(hr.householdId));

  SaintFrancisDB.save();

  SaintFrancisDB.log(req.currentUser.fullName, `Settled Payroll for ${group.name} - Paid ₱${totalAmountPaid.toLocaleString()} and reset ${populationCount} active profiles to ledger cache`, 'Payroll Settlement');

  res.json({ success: true, paidRecord: settledRecord });
});

app.get('/api/payroll/paid', (req, res) => {
  const db = SaintFrancisDB.getData();
  res.json(db.paidPayrolls);
});


// -------------------------------------------------------------
// 11. ACCOUNT MANAGEMENT API (Admin/HR Only)
// -------------------------------------------------------------
app.get('/api/accounts', checkUser, (req: any, res) => {
  const db = SaintFrancisDB.getData();
  // Safe user objects without clear passwords
  const usersSafe = db.users.map(u => {
    const { password, ...safe } = u;
    return safe;
  });
  res.json(usersSafe);
});

app.post('/api/accounts/action', checkUser, (req: any, res) => {
  const { userId, action } = req.body; // action: 'Approve' | 'Disable' | 'Enable'
  const db = SaintFrancisDB.getData();
  const targetUser = db.users.find(u => u.id === userId);

  if (!targetUser) return res.status(404).json({ error: 'User account not found.' });

  // Restrict to Admin or HR
  if (!['ADMIN', 'HR'].includes(req.currentUser.position)) {
    return res.status(403).json({ error: 'Permission denied. Only Admin or HR can modify accounts.' });
  }

  if (action === 'Approve') {
    targetUser.status = 'Approved';
  } else if (action === 'Disable') {
    targetUser.status = 'Disabled';
  } else if (action === 'Enable') {
    targetUser.status = 'Approved';
  }

  SaintFrancisDB.save();
  SaintFrancisDB.log(req.currentUser.fullName, `${action}d account for ${targetUser.fullName}`, 'Account Management');

  res.json({ success: true, user: targetUser });
});

app.post('/api/accounts/edit', checkUser, (req: any, res) => {
  const { userId, fullName, position, address, groupAssigned, status } = req.body;
  const db = SaintFrancisDB.getData();
  const targetUser = db.users.find(u => u.id === userId);

  if (!targetUser) return res.status(404).json({ error: 'User not found' });

  if (!['ADMIN', 'HR'].includes(req.currentUser.position)) {
    return res.status(403).json({ error: 'Permission denied.' });
  }

  targetUser.fullName = fullName;
  if (req.currentUser.position === 'ADMIN') {
    targetUser.position = position;
    targetUser.address = address;
  }
  targetUser.groupAssigned = groupAssigned || null;
  targetUser.status = status;

  SaintFrancisDB.save();
  SaintFrancisDB.log(req.currentUser.fullName, `Edited user account profile: ${fullName}`, 'Account Management');
  res.json({ success: true });
});

app.post('/api/accounts/delete', checkUser, (req: any, res) => {
  const { userId } = req.body;
  const db = SaintFrancisDB.getData();

  if (req.currentUser.position !== 'ADMIN') {
    return res.status(403).json({ error: 'Deletion of accounts is restricted to ADMIN ONLY!' });
  }

  db.users = db.users.filter(u => u.id !== userId);
  SaintFrancisDB.save();

  SaintFrancisDB.log(req.currentUser.fullName, `Deleted user account: ${userId}`, 'Account Management');
  res.json({ success: true, message: 'Account deleted successfully!' });
});


// -------------------------------------------------------------
// 12. SETTINGS MODULE API (Admin Only)
// -------------------------------------------------------------
app.get('/api/settings', (req, res) => {
  const db = SaintFrancisDB.getData();
  res.json(db.settings);
});

app.post('/api/settings/update', checkUser, (req: any, res) => {
  const settingsData: SiteSettings = req.body;
  const db = SaintFrancisDB.getData();

  if (req.currentUser.position !== 'ADMIN') {
    return res.status(403).json({ error: 'Settings can only be changed by Admin.' });
  }

  db.settings = { ...db.settings, ...settingsData };
  SaintFrancisDB.save();

  SaintFrancisDB.log(req.currentUser.fullName, 'Updated Site Settings with Live Preview', 'Settings');
  res.json({ success: true, settings: db.settings });
});


// -------------------------------------------------------------
// 13. NOTIFICATIONS API
// -------------------------------------------------------------
app.get('/api/notifications', (req, res) => {
  const db = SaintFrancisDB.getData();
  res.json(db.notifications);
});

app.post('/api/notifications/read', (req, res) => {
  const { id } = req.body;
  const db = SaintFrancisDB.getData();
  if (id === 'all') {
    db.notifications.forEach(n => n.read = true);
  } else {
    const notif = db.notifications.find(n => n.id === id);
    if (notif) notif.read = true;
  }
  SaintFrancisDB.save();
  res.json({ success: true });
});


// -------------------------------------------------------------
// 14. FIELD DOCUMENTATION LOGS / AUDIT TRAIL API
// -------------------------------------------------------------
app.get('/api/logs', (req, res) => {
  const db = SaintFrancisDB.getData();
  res.json(db.activityLogs);
});

// MongoDB Status Endpoint
app.get('/api/db-status', (req, res) => {
  res.json(SaintFrancisDB.getMongoStatus());
});


// -------------------------------------------------------------
// VITE INTEGRATION / STATIC SPA ROUTING
// -------------------------------------------------------------
async function startServer() {
  try {
    console.log("Initializing database connection & syncing with MongoDB Atlas...");
    await SaintFrancisDB.initializeMongo();
  } catch (error) {
    console.error("Critical: Failed to initialize main database connection", error);
  }

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: any, res: any) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
