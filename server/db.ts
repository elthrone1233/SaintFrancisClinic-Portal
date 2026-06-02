import fs from 'fs';
import path from 'path';
import { MongoClient, ServerApiVersion } from 'mongodb';
import { 
  User, Barangay, Purok, Household, HouseholdMember, Dependent, 
  Group, PaidPayroll, HealthRecord, ActivityLog, SiteSettings, Notification 
} from '../src/types';

const DB_FILE = path.join(process.cwd(), 'data', 'db.json');

// Ensure data folder exists
const ensureDataFolder = () => {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

interface DBState {
  users: User[];
  barangays: Barangay[];
  puroks: Purok[];
  households: Household[];
  householdMembers: HouseholdMember[];
  dependents: Dependent[];
  groups: Group[];
  paidPayrolls: PaidPayroll[];
  healthRecords: HealthRecord[];
  activityLogs: ActivityLog[];
  settings: SiteSettings;
  notifications: Notification[];
}

const defaultSettings: SiteSettings = {
  faviconLogo: 'https://cdn-icons-png.flaticon.com/512/809/809957.png',
  faviconTitle: 'Saint Francis Clinic',
  websiteTitle: 'SAINT FRANCIS CLINIC',
  websiteLogo: '🏥',
  seoTitle: 'Saint Francis Clinic Management System',
  seoDescription: 'Enterprise-grade clinic information and field operation mapping system',
  seoKeywords: 'health, clinic, management, Pagadian, barangay, geotagging, HR, payroll'
};

const getSeedData = (): DBState => {
  const now = new Date().toISOString();
  
  const seedUsers: User[] = [
    {
      id: 'usr_admin',
      fullName: 'Dr. Jane Smith',
      email: 'admin@stfrancis.com',
      password: 'admin', // In production, hash it, but let's keep it simple or hashed. We allow clear-text comparison for easier user testing!
      position: 'ADMIN',
      address: 'San Francisco',
      groupAssigned: null,
      status: 'Approved',
      createdAt: now
    },
    {
      id: 'usr_it',
      fullName: 'John IT Developer',
      email: 'it@stfrancis.com',
      password: 'it',
      position: 'IT',
      address: 'Santa Lucia',
      groupAssigned: null,
      status: 'Approved',
      createdAt: now
    },
    {
      id: 'usr_hr',
      fullName: 'Sarah HR Professional',
      email: 'hr@stfrancis.com',
      password: 'hr',
      position: 'HR',
      address: 'Tuburan',
      groupAssigned: null,
      status: 'Approved',
      createdAt: now
    },
    {
      id: 'usr_leader',
      fullName: 'Marc Rubio',
      email: 'leader@stfrancis.com',
      password: 'leader',
      position: 'LEADER',
      address: 'Lumbia',
      groupAssigned: 'grp_team_alpha',
      status: 'Approved',
      createdAt: now
    },
    {
      id: 'usr_coleader',
      fullName: 'Elisa Lopez',
      email: 'coleader@stfrancis.com',
      password: 'coleader',
      position: 'CO-LEADER',
      address: 'Balangasan',
      groupAssigned: 'grp_team_alpha',
      status: 'Approved',
      createdAt: now
    },
    {
      id: 'usr_pending',
      fullName: 'Peter Parker',
      email: 'pete@stfrancis.com',
      password: 'pete',
      position: 'LEADER',
      address: 'Tuburan',
      groupAssigned: null,
      status: 'Pending Approval',
      createdAt: now
    }
  ];

  const seedBarangays: Barangay[] = [
    { id: 'brg_1', name: 'San Francisco', puroksCount: 3, yakapWillingCount: 15, householdProgressBar: 75, membersProgressBar: 80, pmrfProgressBar: 70 },
    { id: 'brg_2', name: 'Santa Lucia', puroksCount: 4, yakapWillingCount: 12, householdProgressBar: 60, membersProgressBar: 50, pmrfProgressBar: 55 },
    { id: 'brg_3', name: 'Tuburan', puroksCount: 3, yakapWillingCount: 9, householdProgressBar: 45, membersProgressBar: 40, pmrfProgressBar: 35 },
    { id: 'brg_4', name: 'Lumbia', puroksCount: 5, yakapWillingCount: 20, householdProgressBar: 90, membersProgressBar: 85, pmrfProgressBar: 88 },
    { id: 'brg_5', name: 'Balangasan', puroksCount: 3, yakapWillingCount: 14, householdProgressBar: 80, membersProgressBar: 75, pmrfProgressBar: 70 }
  ];

  const seedPuroks: Purok[] = [
    { id: 'prk_1', name: 'Purok Avocado', barangay: 'San Francisco', householdCount: 20, memberCount: 65, pmrfCount: 15, yakapWillingCount: 10 },
    { id: 'prk_2', name: 'Purok Durian', barangay: 'San Francisco', householdCount: 15, memberCount: 45, pmrfCount: 10, yakapWillingCount: 5 },
    { id: 'prk_3', name: 'Purok Santol', barangay: 'San Francisco', householdCount: 12, memberCount: 34, pmrfCount: 8, yakapWillingCount: 0 },
    { id: 'prk_4', name: 'Purok Sampaguita', barangay: 'Santa Lucia', householdCount: 25, memberCount: 80, pmrfCount: 20, yakapWillingCount: 12 },
    { id: 'prk_5', name: 'Purok Rosal', barangay: 'Santa Lucia', householdCount: 18, memberCount: 55, pmrfCount: 12, yakapWillingCount: 0 },
    { id: 'prk_6', name: 'Purok Bougainvillea', barangay: 'Tuburan', householdCount: 30, memberCount: 110, pmrfCount: 25, yakapWillingCount: 9 },
    { id: 'prk_7', name: 'Purok Mahogany', barangay: 'Lumbia', householdCount: 22, memberCount: 74, pmrfCount: 18, yakapWillingCount: 14 },
    { id: 'prk_8', name: 'Purok Narra', barangay: 'Lumbia', householdCount: 18, memberCount: 52, pmrfCount: 15, yakapWillingCount: 6 }
  ];

  const seedHouseholds: Household[] = [
    {
      id: 'hsh_1',
      householdNumber: 'HH-2026-0001',
      householdHead: 'Delos Reyes, Juan',
      contactNumber: '09171234567',
      completeAddress: 'Purok Avocado, Barangay San Francisco',
      barangay: 'San Francisco',
      purok: 'Purok Avocado',
      latitude: 7.8284,
      longitude: 123.4332,
      pmrfStatus: 'Willing',
      yakapWillingStatus: 'Willing',
      approvalStatus: 'Approved',
      attachments: [],
      createdBy: 'Marc Rubio',
      createdAt: now
    },
    {
      id: 'hsh_2',
      householdNumber: 'HH-2026-0002',
      householdHead: 'Cruz, Maria',
      contactNumber: '09087654321',
      completeAddress: 'Purok Sampaguita, Barangay Santa Lucia',
      barangay: 'Santa Lucia',
      purok: 'Purok Sampaguita',
      latitude: 7.8211,
      longitude: 123.4285,
      pmrfStatus: 'Willing',
      yakapWillingStatus: 'Willing',
      approvalStatus: 'Approved',
      attachments: [],
      createdBy: 'Marc Rubio',
      createdAt: now
    },
    {
      id: 'hsh_3',
      householdNumber: 'HH-2026-0003',
      householdHead: 'Santos, Rodrigo',
      contactNumber: '09228889999',
      completeAddress: 'Purok Mahogany, Barangay Lumbia',
      barangay: 'Lumbia',
      purok: 'Purok Mahogany',
      latitude: 7.8154,
      longitude: 123.4391,
      pmrfStatus: 'Pending',
      yakapWillingStatus: 'Willing',
      approvalStatus: 'Pending',
      attachments: ['https://images.unsplash.com/photo-1543269865-cbf427effbad?w=500'],
      remarks: 'Submitted health documentation attachment',
      createdBy: 'Elisa Lopez',
      createdAt: now
    },
    {
      id: 'hsh_4',
      householdNumber: 'HH-2026-0004',
      householdHead: 'Alvarez, Fernando',
      contactNumber: '09351111222',
      completeAddress: 'Purok Narra, Barangay Lumbia',
      barangay: 'Lumbia',
      purok: 'Purok Narra',
      latitude: 7.8341,
      longitude: 123.4194,
      pmrfStatus: 'Willing',
      yakapWillingStatus: 'Willing',
      approvalStatus: 'Approved',
      attachments: [],
      createdBy: 'Marc Rubio',
      createdAt: now
    }
  ];

  const seedMembers: HouseholdMember[] = [
    {
      id: 'mem_1',
      householdId: 'hsh_1',
      firstName: 'Juan',
      middleName: 'Gomez',
      lastName: 'Delos Reyes',
      gender: 'Male',
      birthdate: '1980-05-15',
      age: 46,
      civilStatus: 'Married',
      occupation: 'Barangay Health Worker',
      relationship: 'Head'
    },
    {
      id: 'mem_2',
      householdId: 'hsh_1',
      firstName: 'Juana',
      middleName: 'Santos',
      lastName: 'Delos Reyes',
      gender: 'Female',
      birthdate: '1982-08-20',
      age: 43,
      civilStatus: 'Married',
      occupation: 'Teacher',
      relationship: 'Spouse'
    },
    {
      id: 'mem_3',
      householdId: 'hsh_1',
      firstName: 'Juanito',
      middleName: 'Santos',
      lastName: 'Delos Reyes',
      gender: 'Male',
      birthdate: '2010-02-10',
      age: 16,
      civilStatus: 'Single',
      occupation: 'Student',
      relationship: 'Child'
    },
    {
      id: 'mem_4',
      householdId: 'hsh_2',
      firstName: 'Maria',
      middleName: 'Villar',
      lastName: 'Cruz',
      gender: 'Female',
      birthdate: '1975-01-01',
      age: 51,
      civilStatus: 'Widowed',
      occupation: 'Sari-Sari Store Owner',
      relationship: 'Head'
    },
    {
      id: 'mem_5',
      householdId: 'hsh_4',
      firstName: 'Fernando',
      middleName: 'Mercado',
      lastName: 'Alvarez',
      gender: 'Male',
      birthdate: '1985-11-30',
      age: 40,
      civilStatus: 'Married',
      occupation: 'Jeepney Driver',
      relationship: 'Head'
    }
  ];

  const seedDependents: Dependent[] = [
    {
      id: 'dep_1',
      householdId: 'hsh_1',
      fullName: 'Lola Remedios Delos Reyes',
      gender: 'Female',
      age: 72,
      relationship: 'Parent'
    },
    {
      id: 'dep_2',
      householdId: 'hsh_2',
      fullName: 'Baby Jasmine Cruz',
      gender: 'Female',
      age: 3,
      relationship: 'Child'
    }
  ];

  const seedGroups: Group[] = [
    {
      id: 'grp_team_alpha',
      name: 'Team Alpha Pagadian',
      leader: 'Marc Rubio',
      coLeaders: ['Elisa Lopez'],
      assignedBarangays: ['San Francisco', 'Lumbia'],
      ratePerPerson: 150 // Peso 150 per person records
    },
    {
      id: 'grp_team_beta',
      name: 'Team Beta Operations',
      leader: 'Sarah HR Professional',
      coLeaders: [],
      assignedBarangays: ['Santa Lucia', 'Tuburan'],
      ratePerPerson: 180
    }
  ];

  const seedHealth: HealthRecord[] = [
    {
      id: 'med_1',
      patientName: 'Delos Reyes, Juan',
      householdHead: 'Delos Reyes, Juan',
      householdId: 'hsh_1',
      barangay: 'San Francisco',
      diagnosis: 'Hypertension Stage I',
      treatment: 'Low-sodium diet, regular monitoring',
      medications: 'Amlodipine 5mg once daily',
      notes: 'Advised to return in 1 month for blood pressure checkup.',
      date: '2026-05-10'
    },
    {
      id: 'med_2',
      patientName: 'Lola Remedios Delos Reyes',
      householdHead: 'Delos Reyes, Juan',
      householdId: 'hsh_1',
      barangay: 'San Francisco',
      diagnosis: 'Osteoarthritis Keloids',
      treatment: 'Physical therapy exercises, cold compress',
      medications: 'Paracetamol 500mg as needed for pain',
      notes: 'Wants a home visit next week.',
      date: '2026-05-18'
    }
  ];

  const seedLogs: ActivityLog[] = [
    { id: 'log_1', user: 'Dr. Jane Smith', action: 'Approved newly registered account: Marc Rubio', module: 'Account Management', date: '2026-06-01', time: '10:15 AM' },
    { id: 'log_2', user: 'Marc Rubio', action: 'Created new Household head: Delos Reyes, Juan', module: 'Households', date: '2026-06-01', time: '11:22 AM' },
    { id: 'log_3', user: 'Dr. Jane Smith', action: 'Approved Household HH-2026-0001', module: 'Household Approval', date: '2026-06-01', time: '11:45 AM' },
    { id: 'log_4', user: 'Dr. Jane Smith', action: 'Created Health Record for Delos Reyes, Juan', module: 'Health Records', date: '2026-06-01', time: '02:30 PM' }
  ];

  const seedNotifications: Notification[] = [
    {
      id: 'not_1',
      title: 'New Household Submitted',
      message: 'Elisa Lopez added Santos, Rodrigo under review.',
      type: 'INFO',
      read: false,
      createdAt: now
    },
    {
      id: 'not_2',
      title: 'New User Registered',
      message: 'Peter Parker registered as LEADER and is pending approval.',
      type: 'WARNING',
      read: false,
      createdAt: now
    }
  ];

  return {
    users: seedUsers,
    barangays: seedBarangays,
    puroks: seedPuroks,
    households: seedHouseholds,
    householdMembers: seedMembers,
    dependents: seedDependents,
    groups: seedGroups,
    paidPayrolls: [],
    healthRecords: seedHealth,
    activityLogs: seedLogs,
    settings: defaultSettings,
    notifications: seedNotifications
  };
};

export class SaintFrancisDB {
  private static state: DBState | null = null;
  private static mongoClient: any = null;
  private static isMongoConnected = false;
  private static mongoUri = "mongodb+srv://saintfrancisclinic2026_db:saintfrancisclinic2026*@sfcdata.ijttpcb.mongodb.net/?appName=SFCdata";

  public static initialize(): DBState {
    ensureDataFolder();
    if (fs.existsSync(DB_FILE)) {
      try {
        const data = fs.readFileSync(DB_FILE, 'utf8');
        this.state = JSON.parse(data);
        // Ensure standard settings schema
        if (!this.state?.settings) {
          if (this.state) this.state.settings = defaultSettings;
        }
      } catch (err) {
        console.error('Error loading DB file, building seed data', err);
        this.state = getSeedData();
        this.save();
      }
    } else {
      this.state = getSeedData();
      this.save();
    }
    return this.state!;
  }

  public static async initializeMongo(): Promise<DBState> {
    ensureDataFolder();
    // 1. Load local fallback as standard baseline
    this.initialize();

    console.log("Connecting to MongoDB Atlas at:", this.mongoUri.replace(/:[^@:]*@/, ':****@'));
    try {
      this.mongoClient = new MongoClient(this.mongoUri, {
        serverApi: {
          version: ServerApiVersion.v1,
          strict: true,
          deprecationErrors: true,
        }
      });

      await this.mongoClient.connect();
      
      // Ping the server to see if you can connect to the cluster
      await this.mongoClient.db("admin").command({ ping: 1 });
      console.log("Pinged your deployment. You successfully connected to MongoDB!");
      this.isMongoConnected = true;

      // Access SFCdata database and app_state collection
      const db = this.mongoClient.db("SFCdata");
      const collection = db.collection("app_state");
      
      const doc = await collection.findOne({ _id: "global_db" });
      if (doc && doc.state) {
        console.log("App state successfully retrieved from MongoDB.");
        this.state = doc.state;
      } else {
        console.log("No existing MongoDB state found. Initializing with local/seed state inside MongoDB.");
        await collection.updateOne(
          { _id: "global_db" },
          { $set: { state: this.state! } },
          { upsert: true }
        );
      }

      // Add a startup log
      this.log("System Autopilot", "Pinged your deployment. You successfully connected to MongoDB!", "Database Connection");
    } catch (err) {
      console.error("Failed to connect to MongoDB, using local static database fallback. Error:", err);
      this.isMongoConnected = false;
    }

    return this.state!;
  }

  public static getMongoStatus() {
    return { connected: this.isMongoConnected };
  }

  public static getData(): DBState {
    if (!this.state) {
      return this.initialize();
    }
    return this.state;
  }

  public static save(): void {
    ensureDataFolder();
    if (this.state) {
      // 1. Always write locally for fast, synchronous storage
      fs.writeFileSync(DB_FILE, JSON.stringify(this.state, null, 2), 'utf8');

      // 2. Persist to MongoDB in background if client is online
      if (this.isMongoConnected && this.mongoClient) {
        const stateToSave = { ...this.state };
        const db = this.mongoClient.db("SFCdata");
        const collection = db.collection("app_state");
        
        collection.updateOne(
          { _id: "global_db" },
          { $set: { state: stateToSave } },
          { upsert: true }
        ).then(() => {
          // Silent success or fast terminal print
          console.log("Successfully persisted updated state to MongoDB.");
        }).catch((err: any) => {
          console.error("Error saving state to MongoDB:", err);
        });
      }
    }
  }

  // Helper log action
  public static log(user: string, action: string, module: string): void {
    const state = this.getData();
    const d = new Date();
    const logItem: ActivityLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      user,
      action,
      module,
      date: d.toISOString().split('T')[0],
      time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    state.activityLogs.unshift(logItem);
    
    // Auto add a notification
    const notification: Notification = {
      id: `not_${Date.now()}`,
      title: `${module} Update`,
      message: action,
      type: 'SUCCESS',
      read: false,
      createdAt: d.toISOString()
    };
    state.notifications.unshift(notification);
    
    this.save();
  }
}
