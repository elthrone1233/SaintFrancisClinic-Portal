/**
 * Saint Francis Clinic Types
 */

export interface User {
  id: string;
  fullName: string;
  email: string;
  password?: string;
  position: 'ADMIN' | 'HR' | 'IT' | 'LEADER' | 'CO-LEADER';
  address: string;
  groupAssigned: string | null; // Group ID or name
  status: 'Pending Approval' | 'Approved' | 'Disabled';
  createdAt: string;
  updatedAt?: string;
}

export interface Barangay {
  id: string;
  name: string;
  puroksCount: number;
  yakapWillingCount: number;
  householdProgressBar: number; // Percentage
  membersProgressBar: number; // Percentage
  pmrfProgressBar: number; // Percentage
}

export interface Purok {
  id: string;
  name: string;
  barangay: string; // Barangay Name
  householdCount: number;
  memberCount: number;
  pmrfCount: number;
  yakapWillingCount: number;
}

export interface Household {
  id: string;
  householdNumber: string;
  householdHead: string;
  contactNumber: string;
  completeAddress: string;
  barangay: string;
  purok: string;
  latitude: number;
  longitude: number;
  pmrfStatus: 'Willing' | 'Not Willing' | 'Pending';
  yakapWillingStatus: 'Willing' | 'Not Willing' | 'Pending';
  approvalStatus: 'Pending' | 'Approved' | 'Disapproved';
  attachments: string[]; // URLs or base64
  remarks?: string;
  pmrfDetails?: any; // Stores full PMRF Form values (PIN, Personal details, Mother's Maiden, Spouse, citizenship, Contributor types, income etc.)
  
  createdBy: string; // User Name/Email
  updatedBy?: string;
  createdAt: string;
  updatedAt?: string;
  deletedBy?: string; // For Soft Delete
  deletedAt?: string; // For Soft Delete
}

export interface HouseholdMember {
  id: string;
  householdId: string;
  firstName: string;
  middleName: string;
  lastName: string;
  gender: 'Male' | 'Female' | 'Other';
  birthdate: string;
  age: number;
  civilStatus: 'Single' | 'Married' | 'Widowed' | 'Divorced';
  occupation: string;
  relationship: 'Head' | 'Spouse' | 'Child' | 'Parent' | 'Sibling' | 'Relative' | 'Other';
}

export interface Dependent {
  id: string;
  householdId: string;
  fullName: string;
  gender: 'Male' | 'Female' | 'Other';
  age: number;
  relationship: string;
}

export interface Group {
  id: string;
  name: string;
  leader: string; // Leader user name
  coLeaders: string[]; // Co-Leaders user names
  assignedBarangays: string[]; // Barangay Names
  ratePerPerson: number; // Peso rate
}

export interface Payroll {
  groupId: string;
  groupName: string;
  leaderName: string;
  coLeaders: string[];
  populationCount: number;
  ratePerPerson: number;
  totalPayout: number;
  status?: string;
}

export interface PaidPayroll {
  id: string;
  groupName: string;
  dateRange: string;
  populationCount: number;
  ratePerPerson: number;
  totalAmountPaid: number;
  paidDate: string;
  settledBy: string;
  remarks?: string;
}

export interface HealthRecord {
  id: string;
  patientName: string;
  householdId: string;
  householdHead: string;
  barangay: string;
  diagnosis: string;
  treatment: string;
  medications: string;
  notes?: string;
  date: string;
}

export interface ActivityLog {
  id: string;
  user: string; // Email or name
  action: string;
  module: string;
  date: string;
  time: string;
}

export interface SiteSettings {
  faviconLogo: string;
  faviconTitle: string;
  websiteTitle: string;
  websiteLogo: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'DANGER';
  read: boolean;
  createdAt: string;
}
