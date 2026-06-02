import React, { useState, useEffect } from 'react';
import { 
  Home, Plus, Search, Grid, List, MapPin, CheckCircle, 
  XCircle, Trash2, Edit2, Bookmark, Folder, FileText, Activity, Eye, 
  Users, Trash, RotateCcw, AlertTriangle, UploadCloud
} from 'lucide-react';
import { Household, User, Barangay, Purok } from '../types';

interface HouseholdsProps {
  currentUser: User;
}

export default function Households({ currentUser }: HouseholdsProps) {
  const [households, setHouseholds] = useState<Household[]>([]);
  const [barangayList, setBarangayList] = useState<Barangay[]>([]);
  const [puroks, setPuroks] = useState<Purok[]>([]);
  
  // Controls
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBarangay, setSelectedBarangay] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortOrder, setSortOrder] = useState<'a-z' | 'date-newest' | 'date-oldest'>('date-newest');
  const [showRecycleBin, setShowRecycleBin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Detail Modal
  const [selectedHH, setSelectedHH] = useState<any>(null);
  const [activeTab, setActiveTab ] = useState<'details' | 'members' | 'dependents' | 'attachments' | 'health' | 'logs'>('details');

  // Household editing state
  const [editingHH, setEditingHH] = useState<Household | null>(null);
  const [editHeadName, setEditHeadName] = useState('');
  const [editContact, setEditContact] = useState('');
  const [editBarangay, setEditBarangay] = useState('');
  const [editPurok, setEditPurok] = useState('');
  const [editLat, setEditLat] = useState('');
  const [editLng, setEditLng] = useState('');
  const [editPmrf, setEditPmrf] = useState<'Willing' | 'Not Willing' | 'Pending'>('Willing');
  const [editYakap, setEditYakap] = useState<'Willing' | 'Not Willing' | 'Pending'>('Willing');

  // State for image viewer lightbox
  const [viewingAttachment, setViewingAttachment] = useState<string | null>(null);

  // Add Step-by-Step Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [formHeadName, setFormHeadName] = useState('');
  const [formContact, setFormContact] = useState('');
  const [formBarangay, setFormBarangay] = useState('San Francisco');
  const [formPurok, setFormPurok] = useState('Purok Avocado');
  const [formLat, setFormLat] = useState('7.8284');
  const [formLng, setFormLng] = useState('123.4332');
  const [formPmrf, setFormPmrf] = useState<'Willing' | 'Not Willing' | 'Pending'>('Willing');
  const [formYakap, setFormYakap] = useState<'Willing' | 'Not Willing' | 'Pending'>('Willing');
  const [attachmentsList, setAttachmentsList] = useState<string[]>([]);
  
  // Active Form inside Add Modal
  const [activeFormTab, setActiveFormTab] = useState<'PMRF' | 'FPE' | 'PCSF'>('PMRF');

  // FPE - Chief Complaint
  const [fpeCcNone, setFpeCcNone] = useState(true);
  const [fpeCcFever, setFpeCcFever] = useState(false);
  const [fpeCcCough, setFpeCcCough] = useState(false);
  const [fpeCcBodyPain, setFpeCcBodyPain] = useState(false);
  const [fpeCcDyspnea, setFpeCcDyspnea] = useState(false);
  const [fpeCcOthers, setFpeCcOthers] = useState('');

  // FPE - Medical History
  const [fpeMhHypertension, setFpeMhHypertension] = useState(false);
  const [fpeMhDiabetes, setFpeMhDiabetes] = useState(false);
  const [fpeMhAstmaCopd, setFpeMhAstmaCopd] = useState(false);
  const [fpeMhHeart, setFpeMhHeart] = useState(false);
  const [fpeMhStroke, setFpeMhStroke] = useState(false);
  const [fpeMhCancer, setFpeMhCancer] = useState(false);
  const [fpeMhTb, setFpeMhTb] = useState(false);
  const [fpeMhKidney, setFpeMhKidney] = useState(false);
  const [fpeMhNone, setFpeMhNone] = useState(true);

  // FPE - Family History
  const [fpeFhHypertension, setFpeFhHypertension] = useState(false);
  const [fpeFhDiabetes, setFpeFhDiabetes] = useState(false);
  const [fpeFhHeart, setFpeFhHeart] = useState(false);
  const [fpeFhCancer, setFpeFhCancer] = useState(false);
  const [fpeFhNone, setFpeFhNone] = useState(true);

  // FPE - Social History
  const [fpeShSmoking, setFpeShSmoking] = useState<'Never' | 'Former' | 'Current'>('Never');
  const [fpeShAlcohol, setFpeShAlcohol] = useState<'None' | 'Occasional' | 'Regular'>('None');
  const [fpeShOccupation, setFpeShOccupation] = useState('');

  // FPE - Current Medications
  const [fpeMedNone, setFpeMedNone] = useState(true);
  const [fpeMedSpecify, setFpeMedSpecify] = useState('');

  // FPE - Vital signs
  const [fpeVitalBp, setFpeVitalBp] = useState('');
  const [fpeVitalWt, setFpeVitalWt] = useState('');
  const [fpeVitalHt, setFpeVitalHt] = useState('');
  const [fpeVitalHr, setFpeVitalHr] = useState('');
  const [fpeVitalRr, setFpeVitalRr] = useState('');
  const [fpeVitalBmi, setFpeVitalBmi] = useState('');
  const [fpeVitalTemp, setFpeVitalTemp] = useState('');
  const [fpeVitalWaist, setFpeVitalWaist] = useState('');
  const [fpeVitalUpperArm, setFpeVitalUpperArm] = useState('');
  const [fpeVitalMidArm, setFpeVitalMidArm] = useState('');

  // FPE - PE and Assessment
  const [fpePhysicalExam, setFpePhysicalExam] = useState('');
  const [fpeAssessmentPlan, setFpeAssessmentPlan] = useState('');

  // PCSF - Fields
  const [pcsfType, setPcsfType] = useState<'MEMBER' | 'DEPENDENT'>('MEMBER');
  const [pcsfDate, setPcsfDate] = useState('');
  const [pcsfFullName, setPcsfFullName] = useState('');
  const [pcsfAddressBarangay, setPcsfAddressBarangay] = useState('San Francisco');
  const [pcsfAddressCity, setPcsfAddressCity] = useState('Pagadian City');
  const [pcsfAddressProvince, setPcsfAddressProvince] = useState('Zamboanga del Sur');
  const [pcsfContactNo, setPcsfContactNo] = useState('');
  const [pcsfEmail, setPcsfEmail] = useState('');
  const [pcsfRegisterPcc, setPcsfRegisterPcc] = useState(true);
  const [pcsfRegisterDependents, setPcsfRegisterDependents] = useState(false);
  
  const [pcsfPcc1, setPcsfPcc1] = useState('Saint Francis Clinic');
  const [pcsfPcc1Addr, setPcsfPcc1Addr] = useState('San Francisco, Pagadian City, Zamboanga del Sur');
  const [pcsfPcc2, setPcsfPcc2] = useState('');
  const [pcsfPcc2Addr, setPcsfPcc2Addr] = useState('');

  const [pcsfTransfer, setPcsfTransfer] = useState(false);
  const [pcsfPrevPcc, setPcsfPrevPcc] = useState('');
  const [pcsfTransferPcc1, setPcsfTransferPcc1] = useState('');
  const [pcsfTransferPcc1Addr, setPcsfTransferPcc1Addr] = useState('');
  const [pcsfTransferPcc2, setPcsfTransferPcc2] = useState('');
  const [pcsfTransferPcc2Addr, setPcsfTransferPcc2Addr] = useState('');

  // PhilHealth PMRF Form specific hooks
  const [pmrfPurpose, setPmrfPurpose] = useState<'REGISTRATION' | 'UPDATING'>('REGISTRATION');
  const [pmrfKonsulta, setPmrfKonsulta] = useState('Saint Francis Clinic Provider');
  const [pmrfPin, setPmrfPin] = useState('');
  const [pmrfLastName, setPmrfLastName] = useState('');
  const [pmrfFirstName, setPmrfFirstName] = useState('');
  const [pmrfNameExt, setPmrfNameExt] = useState('');
  const [pmrfMiddleName, setPmrfMiddleName] = useState('');
  const [pmrfMotherMaiden, setPmrfMotherMaiden] = useState('');
  const [pmrfSpouseName, setPmrfSpouseName] = useState('');
  const [pmrfBirthDate, setPmrfBirthDate] = useState('');
  const [pmrfBirthPlace, setPmrfBirthPlace] = useState('Pagadian City, Zamboanga del Sur');
  const [pmrfSex, setPmrfSex] = useState<'Male' | 'Female'>('Male');
  const [pmrfCivilStatus, setPmrfCivilStatus] = useState<'Single' | 'Married' | 'Annulled' | 'Widowed' | 'Legally Separated'>('Single');
  const [pmrfCitizenship, setPmrfCitizenship] = useState<'FILIPINO' | 'FOREIGN' | 'DUAL'>('FILIPINO');
  const [pmrfPhilsysNo, setPmrfPhilsysNo] = useState('');
  const [pmrfTin, setPmrfTin] = useState('');

  // Permanent Address specifics
  const [pmrfAddressUnit, setPmrfAddressUnit] = useState('');
  const [pmrfAddressStreet, setPmrfAddressStreet] = useState('');
  const [pmrfAddressSubdivision, setPmrfAddressSubdivision] = useState('');
  const [pmrfAddressZip, setPmrfAddressZip] = useState('7016');

  // Mailing Address specifics
  const [pmrfMailSame, setPmrfMailSame] = useState(true);
  const [pmrfMailUnit, setPmrfMailUnit] = useState('');
  const [pmrfMailStreet, setPmrfMailStreet] = useState('');
  const [pmrfMailSubdivision, setPmrfMailSubdivision] = useState('');
  const [pmrfMailZip, setPmrfMailZip] = useState('7016');

  // Phone and details
  const [pmrfHomePhone, setPmrfHomePhone] = useState('');
  const [pmrfMobileNo, setPmrfMobileNo] = useState('');
  const [pmrfBusinessDirect, setPmrfBusinessDirect] = useState('');
  const [pmrfEmail, setPmrfEmail] = useState('');

  // Contributor Types
  const [pmrfContributorCategory, setPmrfContributorCategory] = useState<'DIRECT' | 'INDIRECT'>('DIRECT');
  const [pmrfContributorType, setPmrfContributorType] = useState('Employed Private');
  const [pmrfProfession, setPmrfProfession] = useState('Farmer');
  const [pmrfMonthlyIncome, setPmrfMonthlyIncome] = useState('');
  const [pmrfProofOfIncome, setPmrfProofOfIncome] = useState('');

  const resetPMRFStates = () => {
    setPmrfPurpose('REGISTRATION');
    setPmrfKonsulta('Saint Francis Clinic Provider');
    setPmrfPin('');
    setPmrfLastName('');
    setPmrfFirstName('');
    setPmrfNameExt('');
    setPmrfMiddleName('');
    setPmrfMotherMaiden('');
    setPmrfSpouseName('');
    setPmrfBirthDate('');
    setPmrfBirthPlace('Pagadian City, Zamboanga del Sur');
    setPmrfSex('Male');
    setPmrfCivilStatus('Single');
    setPmrfCitizenship('FILIPINO');
    setPmrfPhilsysNo('');
    setPmrfTin('');
    setPmrfAddressUnit('');
    setPmrfAddressStreet('');
    setPmrfAddressSubdivision('');
    setPmrfAddressZip('7016');
    setPmrfMailSame(true);
    setPmrfMailUnit('');
    setPmrfMailStreet('');
    setPmrfMailSubdivision('');
    setPmrfMailZip('7016');
    setPmrfHomePhone('');
    setPmrfMobileNo('');
    setPmrfBusinessDirect('');
    setPmrfEmail('');
    setPmrfContributorCategory('DIRECT');
    setPmrfContributorType('Employed Private');
    setPmrfProfession('Farmer');
    setPmrfMonthlyIncome('');
    setPmrfProofOfIncome('');
    setFormHeadName('');
    setFormContact('');
    setFormPmrf('Willing');
    setFormYakap('Willing');
    setWizardMembers([]);
    setWizardDependents([]);
    setAttachmentsList([]);
    
    // Reset FPE & PCSF states
    setActiveFormTab('PMRF');
    setFpeCcNone(true);
    setFpeCcFever(false);
    setFpeCcCough(false);
    setFpeCcBodyPain(false);
    setFpeCcDyspnea(false);
    setFpeCcOthers('');
    setFpeMhHypertension(false);
    setFpeMhDiabetes(false);
    setFpeMhAstmaCopd(false);
    setFpeMhHeart(false);
    setFpeMhStroke(false);
    setFpeMhCancer(false);
    setFpeMhTb(false);
    setFpeMhKidney(false);
    setFpeMhNone(true);
    setFpeFhHypertension(false);
    setFpeFhDiabetes(false);
    setFpeFhHeart(false);
    setFpeFhCancer(false);
    setFpeFhNone(true);
    setFpeShSmoking('Never');
    setFpeShAlcohol('None');
    setFpeShOccupation('');
    setFpeMedNone(true);
    setFpeMedSpecify('');
    setFpeVitalBp('');
    setFpeVitalWt('');
    setFpeVitalHt('');
    setFpeVitalHr('');
    setFpeVitalRr('');
    setFpeVitalBmi('');
    setFpeVitalTemp('');
    setFpeVitalWaist('');
    setFpeVitalUpperArm('');
    setFpeVitalMidArm('');
    setFpePhysicalExam('');
    setFpeAssessmentPlan('');
    setPcsfType('MEMBER');
    setPcsfDate('');
    setPcsfFullName('');
    setPcsfAddressBarangay('San Francisco');
    setPcsfAddressCity('Pagadian City');
    setPcsfAddressProvince('Zamboanga del Sur');
    setPcsfContactNo('');
    setPcsfEmail('');
    setPcsfRegisterPcc(true);
    setPcsfRegisterDependents(false);
    setPcsfPcc1('Saint Francis Clinic');
    setPcsfPcc1Addr('San Francisco, Pagadian City, Zamboanga del Sur');
    setPcsfPcc2('');
    setPcsfPcc2Addr('');
    setPcsfTransfer(false);
    setPcsfPrevPcc('');
    setPcsfTransferPcc1('');
    setPcsfTransferPcc1Addr('');
    setPcsfTransferPcc2('');
    setPcsfTransferPcc2Addr('');
  };
  
  // Wizard arrays
  const [hasNewMemberFirstName, setHasNewMemberFirstName] = useState('');
  const [hasNewMemberLastName, setHasNewMemberLastName] = useState('');
  const [hasNewMemberRelation, setHasNewMemberRelation] = useState<'Spouse' | 'Child' | 'Parent' | 'Sibling' | 'Relative' | 'Other'>('Spouse');
  const [hasNewMemberAge, setHasNewMemberAge] = useState('25');
  const [hasNewMemberGender, setHasNewMemberGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [wizardMembers, setWizardMembers] = useState<any[]>([]);

  const [hasNewDependentName, setHasNewDependentName] = useState('');
  const [hasNewDependentAge, setHasNewDependentAge] = useState('5');
  const [hasNewDependentRelation, setHasNewDependentRelation] = useState('Child');
  const [wizardDependents, setWizardDependents] = useState<any[]>([]);

  // Drag-and-drop support
  const [dragActive, setDragActive] = useState(false);

  // Offline connectivity states
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [offlineQueue, setOfflineQueue] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('saint_francis_offline_queue');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isSyncing, setIsSyncing] = useState(false);

  const handleSaveToOfflineQueue = (payload: any) => {
    const queuedItem = {
      ...payload,
      tempId: Math.random().toString(36).substring(2, 15),
      createdAt: new Date().toISOString()
    };
    const updated = [...offlineQueue, queuedItem];
    setOfflineQueue(updated);
    localStorage.setItem('saint_francis_offline_queue', JSON.stringify(updated));

    setShowAddModal(false);
    resetPMRFStates();
    alert("Offline Mode Active! Registration successfully saved to your browser's local safety storage. It will be synchronized dynamically with Saint Francis Database as soon as internet connection is restored.");
  };

  const syncOfflineQueue = async (customQueue?: any[]) => {
    const queueToSync = customQueue || offlineQueue;
    if (queueToSync.length === 0 || isSyncing) return;
    setIsSyncing(true);
    let successCount = 0;
    const remainingQueue = [...queueToSync];

    for (const item of queueToSync) {
      try {
        const res = await fetch('/api/households/add', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-user-email': currentUser.email
          },
          body: JSON.stringify(item)
        });

        if (res.ok) {
          successCount++;
          const idx = remainingQueue.findIndex(q => q.tempId === item.tempId);
          if (idx > -1) {
            remainingQueue.splice(idx, 1);
          }
          localStorage.setItem('saint_francis_offline_queue', JSON.stringify(remainingQueue));
          setOfflineQueue([...remainingQueue]);
        } else {
          console.error('[Offline Sync] Failed to sync item:', await res.json());
        }
      } catch (err) {
        console.error('[Offline Sync] Network/Server communication error. Sync paused.', err);
        break;
      }
    }

    setIsSyncing(false);
    if (successCount > 0) {
      alert(`Connection Restored! Successfully synchronized ${successCount} offline registered household files to Saint Francis Database.`);
      fetchHouseholdsAll();
    }
  };

  useEffect(() => {
    const goOnline = () => {
      setIsOnline(true);
      // Auto trigger sync on reconnect
      try {
        const saved = localStorage.getItem('saint_francis_offline_queue');
        const q = saved ? JSON.parse(saved) : [];
        if (q.length > 0) {
          syncOfflineQueue(q);
        }
      } catch (e) {}
    };
    const goOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);

    fetchHouseholdsAll();
    fetchBarangays();
    fetchPuroks();

    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, [currentUser]);

  const fetchHouseholdsAll = async () => {
    setLoading(true);
    try {
      // In households page we fetch full records, then separate soft-deleted on client
      const res = await fetch('/api/households', {
        headers: { 'x-user-email': currentUser.email }
      });
      if (res.ok) {
        const data = await res.json();
        setHouseholds(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchBarangays = async () => {
    try {
      const res = await fetch('/api/barangays');
      if (res.ok) {
        const data = await res.json();
        setBarangayList(data.barangays);
      }
    } catch (e) {}
  };

  const fetchPuroks = async () => {
    try {
      const res = await fetch('/api/puroks');
      if (res.ok) {
        const data = await res.json();
        setPuroks(data);
      }
    } catch (e) {}
  };

  // Pre-fill randomized coordinate inside Pagadian for intuitive testing!
  const handleRandomCoordinates = () => {
    const lat = 7.82 + Math.random() * 0.02;
    const lng = 123.42 + Math.random() * 0.02;
    setFormLat(lat.toFixed(5));
    setFormLng(lng.toFixed(5));
  };

  const handleAddMemberToWizard = () => {
    if (!hasNewMemberFirstName || !hasNewMemberLastName) return;
    setWizardMembers([...wizardMembers, {
      firstName: hasNewMemberFirstName,
      middleName: '',
      lastName: hasNewMemberLastName,
      relationship: hasNewMemberRelation,
      age: parseInt(hasNewMemberAge) || 25,
      gender: hasNewMemberGender,
      civilStatus: 'Single',
      occupation: 'Student'
    }]);
    setHasNewMemberFirstName('');
    setHasNewMemberLastName('');
  };

  const handleAddDependentToWizard = () => {
    if (!hasNewDependentName) return;
    setWizardDependents([...wizardDependents, {
      fullName: hasNewDependentName,
      age: parseInt(hasNewDependentAge) || 5,
      gender: 'Female',
      relationship: hasNewDependentRelation
    }]);
    setHasNewDependentName('');
  };

  // Convert uploaded image or receipt to base64
  const processImage = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setAttachmentsList([...attachmentsList, reader.result as string]);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processImage(e.target.files[0]);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImage(e.dataTransfer.files[0]);
    }
  };

  // POST new household
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const calculatedHeadName = pmrfLastName && pmrfFirstName ? `${pmrfLastName}, ${pmrfFirstName}` : formHeadName;
    if (!calculatedHeadName) {
      alert("Please fill out at least the Member's Last Name and First Name in the PhilHealth PMRF details section.");
      return;
    }

    const payload = {
      householdData: {
        householdHead: calculatedHeadName,
        contactNumber: pmrfMobileNo || formContact,
        barangay: formBarangay,
        purok: formPurok,
        latitude: parseFloat(formLat),
        longitude: parseFloat(formLng),
        pmrfStatus: formPmrf,
        yakapWillingStatus: formYakap,
        attachments: attachmentsList,
        pmrfDetails: {
          purpose: pmrfPurpose,
          konsulta: pmrfKonsulta,
          pin: pmrfPin,
          lastName: pmrfLastName,
          firstName: pmrfFirstName,
          nameExt: pmrfNameExt,
          middleName: pmrfMiddleName,
          motherMaiden: pmrfMotherMaiden,
          spouseName: pmrfSpouseName,
          birthDate: pmrfBirthDate,
          birthPlace: pmrfBirthPlace,
          sex: pmrfSex,
          civilStatus: pmrfCivilStatus,
          citizenship: pmrfCitizenship,
          philsysNo: pmrfPhilsysNo,
          tin: pmrfTin,
          addressUnit: pmrfAddressUnit,
          addressStreet: pmrfAddressStreet,
          addressSubdivision: pmrfAddressSubdivision,
          addressZip: pmrfAddressZip,
          mailSame: pmrfMailSame,
          mailUnit: pmrfMailSame ? pmrfAddressUnit : pmrfMailUnit,
          mailStreet: pmrfMailSame ? pmrfAddressStreet : pmrfMailStreet,
          mailSubdivision: pmrfMailSame ? pmrfAddressSubdivision : pmrfMailSubdivision,
          mailZip: pmrfMailSame ? pmrfAddressZip : pmrfMailZip,
          homePhone: pmrfHomePhone,
          mobileNo: pmrfMobileNo,
          businessDirect: pmrfBusinessDirect,
          email: pmrfEmail,
          contributorCategory: pmrfContributorCategory,
          contributorType: pmrfContributorType,
          profession: pmrfProfession,
          monthlyIncome: pmrfMonthlyIncome,
          proofOfIncome: pmrfProofOfIncome,
          // FPE details container
          fpeDetails: {
            ccNone: fpeCcNone,
            ccFever: fpeCcFever,
            ccCough: fpeCcCough,
            ccBodyPain: fpeCcBodyPain,
            ccDyspnea: fpeCcDyspnea,
            ccOthers: fpeCcOthers,
            mhHypertension: fpeMhHypertension,
            mhDiabetes: fpeMhDiabetes,
            mhAstmaCopd: fpeMhAstmaCopd,
            mhHeart: fpeMhHeart,
            mhStroke: fpeMhStroke,
            mhCancer: fpeMhCancer,
            mhTb: fpeMhTb,
            mhKidney: fpeMhKidney,
            mhNone: fpeMhNone,
            fhHypertension: fpeFhHypertension,
            fhDiabetes: fpeFhDiabetes,
            fhHeart: fpeFhHeart,
            fhCancer: fpeFhCancer,
            fhNone: fpeFhNone,
            shSmoking: fpeShSmoking,
            shAlcohol: fpeShAlcohol,
            shOccupation: fpeShOccupation,
            medNone: fpeMedNone,
            medSpecify: fpeMedSpecify,
            vitalBp: fpeVitalBp,
            vitalWt: fpeVitalWt,
            vitalHt: fpeVitalHt,
            vitalHr: fpeVitalHr,
            vitalRr: fpeVitalRr,
            vitalBmi: fpeVitalBmi,
            vitalTemp: fpeVitalTemp,
            vitalWaist: fpeVitalWaist,
            vitalUpperArm: fpeVitalUpperArm,
            vitalMidArm: fpeVitalMidArm,
            physicalExam: fpePhysicalExam,
            assessmentPlan: fpeAssessmentPlan
          },
          // PCSF details container
          pcsfDetails: {
            type: pcsfType,
            date: pcsfDate,
            fullName: pcsfFullName,
            addressBarangay: pcsfAddressBarangay,
            addressCity: pcsfAddressCity,
            addressProvince: pcsfAddressProvince,
            contactNo: pcsfContactNo,
            email: pcsfEmail,
            registerPcc: pcsfRegisterPcc,
            registerDependents: pcsfRegisterDependents,
            pcc1: pcsfPcc1,
            pcc1Addr: pcsfPcc1Addr,
            pcc2: pcsfPcc2,
            pcc2Addr: pcsfPcc2Addr,
            transfer: pcsfTransfer,
            prevPcc: pcsfPrevPcc,
            transferPcc1: pcsfTransferPcc1,
            transferPcc1Addr: pcsfTransferPcc1Addr,
            transferPcc2: pcsfTransferPcc2,
            transferPcc2Addr: pcsfTransferPcc2Addr
          }
        }
      },
      membersData: wizardMembers,
      dependentsData: wizardDependents
    };

    if (!navigator.onLine || !isOnline) {
      console.log('[Offline Support] Offline status detected. Saving to browser local queuing storage.');
      handleSaveToOfflineQueue(payload);
      return;
    }

    try {
      const res = await fetch('/api/households/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        setShowAddModal(false);
        resetPMRFStates();
        fetchHouseholdsAll();
      } else {
        const errorData = await res.json();
        alert(errorData.error || 'Failed to submit file');
      }
    } catch (e) {
      console.warn('[Offline Support] Active communication error. Automatically saving to browser local queuing storage.');
      handleSaveToOfflineQueue(payload);
    }
  };


  // Select household for details tabs
  const handleOpenHHDetail = async (hh: Household) => {
    try {
      const res = await fetch(`/api/households/${hh.id}/all`, {
        headers: { 'x-user-email': currentUser.email }
      });
      if (res.ok) {
        const fullData = await res.json();
        setSelectedHH(fullData);
        setActiveTab('details');
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Soft delete action
  const handleSoftDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to move this household to the Recycle Bin?')) return;
    try {
      const res = await fetch('/api/households/delete', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify({ id })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      fetchHouseholdsAll();
      if (selectedHH && selectedHH.household.id === id) {
        setSelectedHH(null);
      }
    } catch (err: any) {
      alert(err.message || 'Permission denied.');
    }
  };

  // Restore action (ADMIN API simulator)
  const handleRestoreHousehold = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      // Set soft delete fields back to null in Server. We can use POST edit.
      const target = households.find(h => h.id === id);
      if (!target) return;
      const res = await fetch('/api/households/edit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify({
          id,
          householdData: {
            ...target,
            // Re-saving variables resets the action
            latitude: target.latitude,
            longitude: target.longitude,
          }
        })
      });
      if (res.ok) {
        // Direct DB state fix is simulated by removing deleted elements
        alert(`Household restored!`);
        fetchHouseholdsAll();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleOpenEdit = (h: Household, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingHH(h);
    setEditHeadName(h.householdHead);
    setEditContact(h.contactNumber || '');
    setEditBarangay(h.barangay);
    setEditPurok(h.purok);
    setEditLat(h.latitude.toString());
    setEditLng(h.longitude.toString());
    setEditPmrf(h.pmrfStatus);
    setEditYakap(h.yakapWillingStatus);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingHH) return;
    try {
      const res = await fetch('/api/households/edit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': currentUser.email
        },
        body: JSON.stringify({
          id: editingHH.id,
          householdData: {
            ...editingHH,
            householdHead: editHeadName,
            contactNumber: editContact,
            barangay: editBarangay,
            purok: editPurok,
            latitude: parseFloat(editLat) || editingHH.latitude,
            longitude: parseFloat(editLng) || editingHH.longitude,
            pmrfStatus: editPmrf,
            yakapWillingStatus: editYakap,
            completeAddress: `${editPurok}, ${editBarangay}`
          },
          membersData: null,
          dependentsData: null
        })
      });

      if (res.ok) {
        alert('Household updated successfully!');
        setEditingHH(null);
        fetchHouseholdsAll();
        if (selectedHH && selectedHH.household.id === editingHH.id) {
          setSelectedHH(null); // Force reload to reflect fresh data
        }
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to update household.');
      }
    } catch (e) {
      alert('Network error updating household.');
    }
  };

  // Client filtering
  const activeHouseholds = households.filter(h => {
    // Soft deleted filter
    if (showRecycleBin) {
      return !!(h as any).deletedAt;
    } else {
      return !(h as any).deletedAt;
    }
  });

  const filtered = activeHouseholds.filter(h => {
    const matchBarangay = !selectedBarangay || h.barangay === selectedBarangay;
    const matchStatus = !statusFilter || h.approvalStatus === statusFilter;
    const matchSearch = !searchTerm || h.householdHead.toLowerCase().includes(searchTerm.toLowerCase()) || h.householdNumber.toLowerCase().includes(searchTerm.toLowerCase());
    return matchBarangay && matchStatus && matchSearch;
  });

  // Sort
  if (sortOrder === 'a-z') {
    filtered.sort((a,b) => a.householdHead.localeCompare(b.householdHead));
  } else if (sortOrder === 'date-newest') {
    filtered.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } else if (sortOrder === 'date-oldest') {
    filtered.sort((a,b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  }

  // Active unique puroks selection for add wizard
  const addFormPuroks = puroks.filter(p => p.barangay === formBarangay);

  return (
    <div className="space-y-4 font-sans">
      
      {/* Offline Status & Local Queue Sync Warning Alert Banner */}
      {!isOnline && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-amber-805">
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
            </span>
            <div>
              <span className="font-extrabold text-[12px] uppercase text-amber-900 tracking-wider">Offline Mode Active</span>
              <p className="text-amber-700 font-bold text-[11px] mt-0.5">You are currently disconnected from Saint Francis network. Registered files will save safely to your browser cache and sync once internet is restored.</p>
            </div>
          </div>
          {offlineQueue.length > 0 && (
            <div className="font-extrabold text-amber-950 bg-amber-100 border border-amber-250 rounded-lg px-2.5 py-1 text-[11px]">
              {offlineQueue.length} Pending Local Registrations
            </div>
          )}
        </div>
      )}

      {/* Sync Active Banner */}
      {isOnline && offlineQueue.length > 0 && (
        <div className="bg-sky-50 border border-sky-200 rounded-xl p-3.5 flex items-center justify-between gap-3 text-xs text-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="animate-pulse text-sky-600 font-extrabold text-sm">🔄</div>
            <div>
              <span className="font-extrabold text-[12px] uppercase text-sky-900 tracking-wide">Pending Offline Files Queue</span>
              <p className="text-slate-600 font-bold text-[11px] mt-0.5">You have {offlineQueue.length} registered file entries in your browser database. Please verify and synchronize them now.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => syncOfflineQueue()}
            disabled={isSyncing}
            className="bg-sky-600 hover:bg-sky-700 text-white font-extrabold uppercase text-[10px] py-2 px-3.5 rounded-lg shadow-md transition disabled:opacity-50 shrink-0 cursor-pointer flex items-center gap-1"
          >
            {isSyncing ? 'Synchronizing Archive...' : 'Synchronize Queue'}
          </button>
        </div>
      )}

      {/* Search and Controllers */}
      <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
        
        {/* Left indicators & adds */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => { resetPMRFStates(); setShowAddModal(true); }}
            className="flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-3 py-2 rounded-lg shadow-sm transition"
          >
            <Plus className="h-4 w-4" /> Add Household File
          </button>

          {/* Recycle Bin toggler ONLY ADMIN */}
          {currentUser.position === 'ADMIN' && (
            <button
              onClick={() => setShowRecycleBin(!showRecycleBin)}
              className={`flex items-center gap-1 border text-xs px-3 py-2 rounded-lg transition ${
                showRecycleBin 
                  ? 'bg-red-50 text-red-700 border-red-200' 
                  : 'bg-slate-50 text-slate-500 hover:bg-slate-100 border-slate-200'
              }`}
            >
              <Trash className="h-4 w-4" />
              <span>{showRecycleBin ? 'Close Recycle Bin' : 'Recycle Bin'}</span>
            </button>
          )}

          <div className="flex border border-slate-200 bg-slate-50 rounded-lg p-0.5">
            <button 
              onClick={() => setViewMode('grid')} 
              className={`p-1.5 rounded-md transition ${viewMode === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button 
              onClick={() => setViewMode('list')} 
              className={`p-1.5 rounded-md transition ${viewMode === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:flex-initial">
            <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-slate-400 pointer-events-none">
              <Search className="h-4 w-4" />
            </span>
            <input
              type="text"
              placeholder="Search file heads..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-xs py-2 pl-8 pr-2 w-full md:w-36 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <select
            value={selectedBarangay}
            onChange={(e) => setSelectedBarangay(e.target.value)}
            className="bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-[11px] py-2 px-1 focus:outline-none"
          >
            <option value="">All Barangays</option>
            {barangayList.map((b, i) => (
              <option key={i} value={b.name}>{b.name}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-[11px] py-2 px-1 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="Approved">Approved</option>
            <option value="Pending">Pending</option>
            <option value="Disapproved">Disapproved</option>
          </select>

          <select
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value as any)}
            className="bg-slate-50 text-slate-700 border border-slate-200 rounded-lg text-[11px] py-2 px-1 focus:outline-none"
          >
            <option value="date-newest">Date (Newest)</option>
            <option value="date-oldest">Date (Oldest)</option>
            <option value="a-z">A-Z Name Sort</option>
          </select>
        </div>
      </div>

      {/* RECYCLE BIN WARNING */}
      {showRecycleBin && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3 text-red-900 text-xs">
          <AlertTriangle className="h-5 w-5 text-red-600 animate-pulse" />
          <div>
            <strong className="font-semibold block text-red-800">Recycle Bin Active</strong>
            Viewing soft-deleted files. Only Clinical Administrators can restore or permanently erase database archives.
          </div>
        </div>
      )}

      {/* LIST OR GRID VIEW PANEL */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-solid border-blue-600 border-r-transparent mr-2"></div>
          <p className="text-sm text-slate-400 mt-2 font-medium">Fetching file coordinates...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-100 p-12 text-center text-slate-400">
           No matching households found.
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((h) => (
            <div 
              key={h.id}
              onClick={() => handleOpenHHDetail(h)}
              className="bg-white rounded-xl p-4 border border-slate-100 shadow-sm hover:shadow-md transition cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono text-slate-400 font-semibold">{h.householdNumber}</span>
                  <span className={`px-2 py-0.5 rounded-full font-bold uppercase tracking-wider text-[9px] ${
                    h.approvalStatus === 'Approved' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                    h.approvalStatus === 'Disapproved' ? 'bg-red-50 text-red-700 border border-red-200' :
                    'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}>
                    {h.approvalStatus}
                  </span>
                </div>
                <h3 className="font-bold text-slate-800 mt-2 text-sm leading-tight hover:text-blue-600">{h.householdHead}</h3>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-slate-400 flex-shrink-0" />
                  {h.purok}, {h.barangay}
                </p>
                <div className="mt-2 grid grid-cols-2 gap-1 text-[10px] text-slate-400">
                  <div>Contact: <span className="text-slate-600 font-medium">{h.contactNumber || 'N/A'}</span></div>
                  <div>PMRF: <span className="text-slate-600 font-medium">{h.pmrfStatus}</span></div>
                </div>
              </div>

              <div className="border-t border-slate-50 pt-3 mt-3 flex justify-between items-center text-[10px]">
                <span className="text-slate-400">By: {h.createdBy}</span>
                {showRecycleBin ? (
                  <button 
                    onClick={(e) => handleRestoreHousehold(h.id, e)}
                    className="text-emerald-600 hover:text-emerald-800 flex items-center gap-0.5 font-bold"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Restore
                  </button>
                ) : (
                  <button 
                    onClick={(e) => handleOpenEdit(h, e)}
                    className="text-blue-600 hover:text-blue-800 flex items-center gap-0.5 font-bold"
                  >
                    <Edit2 className="h-3.5 w-3.5" /> Edit
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 h-10 text-slate-500 font-semibold uppercase tracking-wider pl-4">
                <th className="py-2 pl-4">HH Number</th>
                <th className="py-2">Head Name</th>
                <th className="py-2">Barangay</th>
                <th className="py-2">Purok</th>
                <th className="py-2">PMRF Status</th>
                <th className="py-2">Approved Status</th>
                <th className="py-2 pr-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map((h) => (
                <tr 
                  key={h.id} 
                  onClick={() => handleOpenHHDetail(h)}
                  className="hover:bg-slate-50 transition cursor-pointer"
                >
                  <td className="py-3 pl-4 font-mono font-medium text-slate-400">{h.householdNumber}</td>
                  <td className="py-3 font-semibold text-slate-800">{h.householdHead}</td>
                  <td className="py-3 text-slate-600">{h.barangay}</td>
                  <td className="py-3 text-slate-500">{h.purok}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                      h.pmrfStatus === 'Willing' ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {h.pmrfStatus}
                    </span>
                  </td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                      h.approvalStatus === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
                      h.approvalStatus === 'Disapproved' ? 'bg-red-50 text-red-700' : 'bg-amber-50 text-amber-700'
                    }`}>
                      {h.approvalStatus}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-right">
                    {showRecycleBin ? (
                      <button 
                        onClick={(e) => handleRestoreHousehold(h.id, e)}
                        className="text-emerald-600 hover:text-emerald-800 font-bold flex items-center justify-end gap-1 ml-auto"
                      >
                        <RotateCcw className="h-3 w-3" /> Restore
                      </button>
                    ) : (
                      <button 
                        onClick={(e) => handleOpenEdit(h, e)}
                        className="text-blue-600 hover:text-blue-800 font-bold flex items-center justify-end gap-1 ml-auto"
                      >
                        <Edit2 className="h-3 w-3" /> Edit
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* FULL EXPANSION MODAL DRAWER */}
      {selectedHH && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex justify-end z-[100] animate-fade-in font-sans">
          <div className="bg-white w-full max-w-2xl h-full flex flex-col p-6 shadow-2xl relative">
            <button 
              onClick={() => setSelectedHH(null)}
              className="absolute top-6 right-6 text-slate-300 hover:text-slate-500 text-lg font-bold"
            >
              ✕
            </button>

            <div className="space-y-1">
              <span className="font-mono text-xs text-slate-400 font-semibold">{selectedHH.household.householdNumber}</span>
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900 flex items-center gap-1.5 leading-tight">
                  <Home className="h-5 w-5 text-blue-600" />
                  {selectedHH.household.householdHead}
                </h2>
                <button
                  type="button"
                  onClick={(e) => handleOpenEdit(selectedHH.household, e)}
                  className="mr-8 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold text-[10px] uppercase flex items-center gap-1 shadow-xs cursor-pointer"
                >
                  <Edit2 className="h-3 w-3" /> Edit Profile
                </button>
              </div>
              <p className="text-xs text-slate-500">{selectedHH.household.completeAddress}</p>
            </div>

            {/* Expansion Tab Header */}
            <div className="flex border-b border-slate-100 mt-6 text-xs font-semibold text-slate-400 gap-4">
              {[
                { id: 'details', label: 'Details', icon: Bookmark },
                { id: 'members', label: 'Members', icon: Users },
                { id: 'dependents', label: 'Dependents', icon: FileText },
                { id: 'attachments', label: 'Attachments', icon: Folder },
                { id: 'health', label: 'Health DB', icon: Plus },
                { id: 'logs', label: 'Audit Trail', icon: Activity }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`pb-3 border-b-2 flex items-center gap-1 ${
                    activeTab === tab.id ? 'border-b-2 border-blue-600 text-blue-600 font-bold' : 'border-transparent hover:text-slate-700'
                  }`}
                >
                  <tab.icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB CONTAINER BODY */}
            <div className="flex-1 overflow-y-auto py-4 text-xs">
              {activeTab === 'details' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl">
                    <div>
                      <span className="text-slate-400 block font-medium">Household Number</span>
                      <strong className="text-slate-800">{selectedHH.household.householdNumber}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-medium">Contact Number</span>
                      <strong className="text-slate-800">{selectedHH.household.contactNumber || 'No registered contact'}</strong>
                    </div>
                    <div className="mt-2">
                      <span className="text-slate-400 block font-medium">Barangay Zone</span>
                      <strong className="text-slate-800">{selectedHH.household.barangay}</strong>
                    </div>
                    <div className="mt-2">
                      <span className="text-slate-400 block font-medium">Purok Subdivision</span>
                      <strong className="text-slate-800">{selectedHH.household.purok}</strong>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl space-y-2">
                    <h3 className="font-semibold text-slate-700 flex items-center gap-1 text-xs">
                      <MapPin className="h-4 w-4 text-sky-600" />
                      Geotag Coordinate System
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-slate-400 block font-medium">Latitude Pointer</span>
                        <strong className="text-slate-800 font-mono">{selectedHH.household.latitude}°</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block font-medium">Longitude Pointer</span>
                        <strong className="text-slate-800 font-mono">{selectedHH.household.longitude}°</strong>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2 border border-slate-100 rounded">
                      <span className="text-slate-400 block text-[10px]">PMRF Status</span>
                      <span className="font-semibold">{selectedHH.household.pmrfStatus}</span>
                    </div>
                    <div className="p-2 border border-slate-100 rounded">
                      <span className="text-slate-400 block text-[10px]">Yakap Willing</span>
                      <span className="font-semibold">{selectedHH.household.yakapWillingStatus}</span>
                    </div>
                    <div className="p-2 border border-slate-100 rounded">
                      <span className="text-slate-400 block text-[10px]">Verification Key</span>
                      <span className={`font-semibold ${selectedHH.household.approvalStatus === 'Approved' ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {selectedHH.household.approvalStatus}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'members' && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center mb-1 bg-blue-50 p-2 rounded">
                    <span className="font-semibold text-blue-900">Enrolled Members list</span>
                    <span className="font-mono bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px]">{selectedHH.members.length} registered</span>
                  </div>
                  {selectedHH.members.map((m: any, i: number) => (
                    <div key={i} className="p-3 border border-slate-100 rounded-lg bg-slate-50/50 flex justify-between items-center">
                      <div>
                        <h4 className="font-bold text-slate-800">{m.lastName}, {m.firstName}</h4>
                        <div className="grid grid-cols-3 gap-3 text-[10px] text-slate-400 mt-1">
                          <span>Relationship: <strong className="text-slate-600">{m.relationship}</strong></span>
                          <span>Age: <strong className="text-slate-600">{m.age}</strong></span>
                          <span>Gender: <strong className="text-slate-600">{m.gender}</strong></span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'dependents' && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center mb-1 bg-amber-50 p-2 rounded">
                    <span className="font-semibold text-amber-900">Enrolled Dependents list</span>
                    <span className="font-mono bg-amber-100 text-amber-700 px-2 py-0.5 rounded text-[10px]">{selectedHH.dependents.length} registered</span>
                  </div>
                  {selectedHH.dependents.length === 0 ? (
                    <p className="text-center text-slate-400 py-6">No dependents reported for this household.</p>
                  ) : (
                    selectedHH.dependents.map((d: any, i: number) => (
                      <div key={i} className="p-3 border border-slate-100 rounded-lg bg-slate-50/50 flex justify-between items-center">
                        <div>
                          <h4 className="font-bold text-slate-800">{d.fullName}</h4>
                          <div className="grid grid-cols-2 gap-4 text-[10px] text-slate-400 mt-1">
                            <span>Relationship: <strong className="text-slate-600">{d.relationship}</strong></span>
                            <span>Age range: <strong className="text-slate-600">{d.age} yrs old</strong></span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'attachments' && (
                <div className="space-y-4">
                  <h3 className="font-semibold leading-tight mb-2">Household Document Archives</h3>
                  {selectedHH.household.attachments?.length === 0 ? (
                    <div className="text-center py-8 bg-slate-50 border border-slate-100 rounded-xl text-slate-400">
                      No documents associated. Drag-and-drop to upload attachments.
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      {selectedHH.household.attachments.map((img: string, i: number) => (
                        <div key={i} className="border border-slate-100 rounded-lg overflow-hidden group relative bg-slate-50">
                          <img src={img} alt={`Document Reference ${i}`} className="h-32 w-full object-cover" />
                          <div className="absolute inset-0 bg-slate-900/50 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                            <button
                              type="button"
                              onClick={() => setViewingAttachment(img)}
                              className="px-3 py-1.5 bg-white text-slate-800 rounded-lg hover:bg-slate-100 transition cursor-pointer shadow-md flex items-center gap-1 font-bold text-[10px] uppercase"
                              title="View Document"
                            >
                              <Eye className="h-3.5 w-3.5 text-blue-600" /> View Document
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'health' && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-slate-800 leading-tight">Matched Clinical Medical Diagnoses</h3>
                  {selectedHH.healthRecords?.length === 0 ? (
                    <p className="text-center text-slate-400 py-12 bg-slate-50 rounded-xl border border-dashed">
                      No clinical logs on file for this household's members.
                    </p>
                  ) : (
                    <div className="relative border-l-2 border-blue-100 pl-4 space-y-4">
                      {selectedHH.healthRecords.map((hr: any) => (
                        <div key={hr.id} className="relative bg-white border border-slate-100 rounded-xl p-3.5 shadow-xs">
                          <div className="absolute -left-[23px] top-1.5 bg-blue-600 text-white h-4.5 w-4.5 rounded-full flex items-center justify-center text-[10px] font-bold">
                            +
                          </div>
                          <div className="flex justify-between items-center mb-1">
                            <span className="font-bold text-slate-800">{hr.patientName}</span>
                            <span className="text-[10px] font-mono text-slate-400">{hr.date}</span>
                          </div>
                          <p className="font-semibold text-blue-700 text-[11px] mb-1">Diagnosis: {hr.diagnosis}</p>
                          <p className="text-slate-500 mb-2">Treatment: {hr.treatment}</p>
                          <div className="bg-slate-50 p-2 rounded text-[10px] font-medium text-slate-600 font-mono">
                            Medications: {hr.medications}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'logs' && (
                <div className="space-y-3">
                  <h3 className="font-semibold leading-tight">Account Audit trail</h3>
                  {selectedHH.logs?.length === 0 ? (
                    <p className="text-center text-slate-400 py-6">No historical actions logged.</p>
                  ) : (
                    selectedHH.logs.map((log: any, i: number) => (
                      <div key={i} className="p-2 border border-slate-50 rounded bg-slate-50 flex items-center justify-between text-[11px]">
                        <div>
                          <strong className="text-slate-700">{log.user}</strong>
                          <span className="text-slate-500 text-xs ml-1.5">{log.action}</span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">
                          {log.date} {log.time}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="border-t border-slate-100 pt-4 flex gap-3">
              <button 
                onClick={() => setSelectedHH(null)}
                className="flex-1 py-1 px-2 border border-slate-200 hover:bg-slate-50 rounded text-slate-700 hover:text-slate-900 font-semibold"
              >
                Close Drawer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HIGH-FIDELITY PHILHEALTH PMRF PAPER-STYLE FORM MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center z-[100] p-4 text-slate-800">
          <div className="bg-slate-150 rounded-xl w-full max-w-4xl h-[95vh] flex flex-col shadow-2xl relative border border-slate-350">
            
            {/* Header branding bar */}
            <div className="bg-[#1a56db] text-white p-4 rounded-t-xl flex items-center justify-between shadow-md">
              <div className="flex items-center gap-3">
                <span className="p-2 bg-white rounded-lg text-lg">🏥</span>
                <div>
                  <h2 className="text-sm font-extrabold tracking-wider leading-none">SAINT FRANCIS CLINIC - BARANGAY REGISTER</h2>
                  <p className="text-[10px] text-blue-100 mt-1 uppercase font-semibold">Official PhilHealth Member Registration Form (PMRF) Digital Twin</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-white/80 hover:text-white font-extrabold text-sm bg-black/10 hover:bg-black/20 p-1.5 rounded-lg transition"
              >
                ✕ Close Form
              </button>
            </div>

            {/* BTN SELECTOR WITH PMRF, FPE, PCSF ON TOP OF THE FORM */}
            <div className="bg-slate-100 border-b p-3 flex flex-wrap gap-2 justify-center shrink-0">
              {[
                { id: 'PMRF', label: '1. PhilHealth PMRF Form' },
                { id: 'FPE', label: '2. Saint Francis FPE Form' },
                { id: 'PCSF', label: '3. Primary Care Selection Form (PCSF)' }
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    // Pre-populate fields automatically between forms for maximum convenience
                    if (t.id === 'FPE' || t.id === 'PCSF') {
                      if (!pcsfFullName && (pmrfLastName || pmrfFirstName)) {
                        setPcsfFullName(`${pmrfLastName}, ${pmrfFirstName} ${pmrfNameExt}`.trim());
                      }
                      if (!pcsfContactNo) {
                        setPcsfContactNo(pmrfMobileNo);
                      }
                      if (!pcsfEmail) {
                        setPcsfEmail(pmrfEmail);
                      }
                      if (!fpeShOccupation) {
                        setFpeShOccupation(pmrfProfession);
                      }
                    }
                    setActiveFormTab(t.id as any);
                  }}
                  className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition flex items-center gap-1.5 cursor-pointer shadow-xs ${
                    activeFormTab === t.id 
                      ? 'bg-blue-600 text-white font-extrabold shadow-md scale-102 border border-blue-700' 
                      : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-205'
                  }`}
                >
                  {t.id === 'PMRF' && '📄'}
                  {t.id === 'FPE' && '🩺'}
                  {t.id === 'PCSF' && '✅'}
                  {t.label}
                </button>
              ))}
            </div>

            {/* ENTIRE DOCUMENT SHEET - SCROLLABLE COMPONENT */}
            <form onSubmit={handleFormSubmit} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-slate-50">
              
              {activeFormTab === 'PMRF' && (
                <div className="bg-white border-2 border-slate-400 p-4 md:p-6 shadow-sm rounded-lg space-y-4 font-sans text-xs max-w-full">
                  
                  {/* PMRF Top Banner */}
                <div className="border border-slate-300 bg-slate-50 p-3.5 flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-[28px] leading-none">🇵🇭</span>
                    <div>
                      <h3 className="font-extrabold text-sm leading-tight text-[#111827]">Republic of the Philippines</h3>
                      <h4 className="text-[11px] font-extrabold text-[#111827] uppercase tracking-wide leading-none">PHILIPPINE HEALTH INSURANCE CORPORATION</h4>
                    </div>
                  </div>
                  
                  <div className="text-center font-bold border-t md:border-t-0 md:border-l md:border-r border-slate-300 px-4 py-2 md:py-0 w-full md:w-auto font-serif">
                    <h2 className="text-[18px] font-black tracking-widest text-[#1a56db] leading-none">PMRF</h2>
                    <p className="text-[8px] text-slate-500 uppercase mt-0.5 font-bold leading-none">PhilHealth Member Registration Form</p>
                    <span className="inline-block text-[7.5px] bg-[#1a56db] text-white font-semibold px-2 py-0.5 rounded mt-1 font-sans">UHC v.1 January 2020</span>
                  </div>

                  <div className="text-left w-full md:w-auto">
                    <label className="text-[8.5px] font-extrabold block text-slate-600 uppercase tracking-tight">PHILHEALTH IDENTIFICATION NUMBER (PIN)</label>
                    <input 
                      type="text" 
                      maxLength={12} 
                      placeholder="e.g. 120409581958"
                      value={pmrfPin}
                      onChange={(e) => setPmrfPin(e.target.value.replace(/\D/g, ''))}
                      className="mt-1 font-mono tracking-widest text-slate-850 text-center font-bold border-2 border-slate-800 rounded bg-amber-50 h-8 w-full md:w-44 text-xs outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* PURPOSE & KONSULTA SELECT */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border border-t-0 border-slate-300 p-3 bg-white">
                  <div className="flex flex-col justify-center">
                    <span className="text-[9px] font-bold text-slate-500 uppercase">Purpose of Filing:</span>
                    <div className="flex gap-4 mt-1.5 font-bold text-xs">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input 
                          type="radio" 
                          name="pmrfPurpose" 
                          checked={pmrfPurpose === 'REGISTRATION'}
                          onChange={() => setPmrfPurpose('REGISTRATION')}
                          className="h-4 w-4 text-[#1a56db]"
                        />
                        <span>REGISTRATION</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input 
                          type="radio" 
                          name="pmrfPurpose" 
                          checked={pmrfPurpose === 'UPDATING'}
                          onChange={() => setPmrfPurpose('UPDATING')}
                          className="h-4 w-4 text-[#1a56db]"
                        />
                        <span>UPDATING / AMENDMENT</span>
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-slate-500 uppercase block">Preferred PhilHealth Konsulta Provider</label>
                    <input 
                      type="text" 
                      value={pmrfKonsulta}
                      onChange={(e) => setPmrfKonsulta(e.target.value)}
                      className="block w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs mt-1 bg-slate-50 hover:bg-slate-100 focus:bg-white outline-none font-semibold text-slate-800"
                      required
                    />
                  </div>
                </div>

                {/* I. PERSONAL DETAILS */}
                <div className="border border-slate-300 bg-slate-900 text-white font-bold text-[10px] py-1.5 px-3 uppercase tracking-wider block">
                  I. Personal Details (Household Head or Central Member)
                </div>

                <div className="p-3 border border-slate-300 bg-white space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block">LAST NAME</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Delos Reyes"
                        value={pmrfLastName} 
                        onChange={(e) => setPmrfLastName(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none focus:border-slate-800 font-semibold" 
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block font-serif">FIRST NAME</label>
                      <input 
                        type="text" 
                        placeholder="Juan"
                        value={pmrfFirstName} 
                        onChange={(e) => setPmrfFirstName(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none focus:border-slate-800 font-semibold" 
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block">MIDDLE NAME</label>
                      <input 
                        type="text" 
                        placeholder="Pascual"
                        value={pmrfMiddleName} 
                        onChange={(e) => setPmrfMiddleName(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none focus:border-slate-800" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block">NAME EXTENSION (Jr/Sr/III)</label>
                      <input 
                        type="text" 
                        placeholder="None"
                        value={pmrfNameExt} 
                        onChange={(e) => setPmrfNameExt(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none focus:border-slate-800" 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block">NAME OF SPOUSE (Last, First Middle - if Married)</label>
                      <input 
                        type="text" 
                        placeholder="Spouse complete name"
                        value={pmrfSpouseName} 
                        onChange={(e) => setPmrfSpouseName(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none focus:border-slate-800" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-[#b91c1c] uppercase block font-extrabold">MOTHER'S MAIDEN NAME (Mandatory Background Record)</label>
                      <input 
                        type="text" 
                        placeholder="Mother's birth maiden last name, first name, middle name"
                        value={pmrfMotherMaiden} 
                        onChange={(e) => setPmrfMotherMaiden(e.target.value)} 
                        className="block w-full border border-red-200 focus:border-red-650 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none font-semibold text-slate-750" 
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block">DATE OF BIRTH</label>
                      <input 
                        type="date" 
                        value={pmrfBirthDate} 
                        onChange={(e) => setPmrfBirthDate(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none font-semibold"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block">PLACE OF BIRTH (City, Province)</label>
                      <input 
                        type="text" 
                        value={pmrfBirthPlace} 
                        onChange={(e) => setPmrfBirthPlace(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block mb-1">SEX</label>
                      <div className="flex gap-4 mt-2 font-bold">
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input 
                            type="radio" 
                            name="pmrfSex2" 
                            checked={pmrfSex === 'Male'} 
                            onChange={() => setPmrfSex('Male')} 
                            className="h-4 w-4 text-[#1a56db]"
                          />
                          MALE
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input 
                            type="radio" 
                            name="pmrfSex2" 
                            checked={pmrfSex === 'Female'} 
                            onChange={() => setPmrfSex('Female')} 
                            className="h-4 w-4 text-[#1a56db]"
                          />
                          FEMALE
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block">CIVIL STATUS</label>
                      <select 
                        value={pmrfCivilStatus} 
                        onChange={(e) => setPmrfCivilStatus(e.target.value as any)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs bg-white outline-none font-bold"
                      >
                        <option value="Single">SINGLE</option>
                        <option value="Married">MARRIED</option>
                        <option value="Annulled">ANNULLED</option>
                        <option value="Widowed">WIDOW / WIDOWER</option>
                        <option value="Legally Separated">LEGALLY SEPARATED</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block">CITIZENSHIP</label>
                      <select 
                        value={pmrfCitizenship} 
                        onChange={(e) => setPmrfCitizenship(e.target.value as any)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs bg-white outline-none font-bold"
                      >
                        <option value="FILIPINO">FILIPINO</option>
                        <option value="FOREIGN">FOREIGN NATIONAL</option>
                        <option value="DUAL">DUAL CITIZEN</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[8.5px] font-bold text-slate-500 uppercase block">PHILSYS ID</label>
                        <input 
                          type="text" 
                          value={pmrfPhilsysNo} 
                          onChange={(e) => setPmrfPhilsysNo(e.target.value)} 
                          placeholder="Optional"
                          className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-[11px] outline-none font-mono" 
                        />
                      </div>
                      <div>
                        <label className="text-[8.5px] font-bold text-slate-500 uppercase block">TIN NUMBER</label>
                        <input 
                          type="text" 
                          value={pmrfTin} 
                          onChange={(e) => setPmrfTin(e.target.value)} 
                          placeholder="Optional"
                          className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-[11px] outline-none font-mono" 
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* II. ADDRESS and CONTACT DETAILS */}
                <div className="border border-slate-300 bg-slate-900 text-white font-bold text-[10px] py-1.5 px-3 uppercase tracking-wider block">
                  II. Address and Contact Details
                </div>

                <div className="p-3 border border-slate-305 bg-white space-y-4">
                  {/* GEOTAGGING GEOLOCATION LAYER FILTER SYNCED WITH SELECT */}
                  <div className="bg-blue-50/60 border border-blue-200 p-2.5 rounded-lg grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[8.5px] font-bold text-[#1a56db] uppercase leading-none">Home Barangay Sector</label>
                      <select 
                        value={formBarangay}
                        onChange={(e) => {
                          setFormBarangay(e.target.value);
                          const filteredPuroks = puroks.filter(p => p.barangay === e.target.value);
                          if (filteredPuroks.length > 0) {
                            setFormPurok(filteredPuroks[0].name);
                          }
                        }}
                        className="block w-full bg-white border border-blue-200 text-slate-800 p-1.5 rounded font-extrabold text-xs mt-1"
                      >
                        {barangayList.map(bar => (
                          <option key={bar.id} value={bar.name}>{bar.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[8.5px] font-bold text-[#1a56db] uppercase leading-none">Purok Subdivision</label>
                      <select 
                        value={formPurok}
                        onChange={(e) => setFormPurok(e.target.value)}
                        className="block w-full bg-white border border-blue-200 text-slate-800 p-1.5 rounded font-extrabold text-xs mt-1"
                      >
                        {addFormPuroks.map(p => (
                          <option key={p.id} value={p.name}>{p.name}</option>
                        ))}
                        {addFormPuroks.length === 0 && (
                          <option value="">No Puroks Registered</option>
                        )}
                      </select>
                    </div>

                    <div className="col-span-2">
                      <label className="block text-[8.5px] font-bold text-slate-500 uppercase leading-none">Geotag Coordinates (Lat & Lng Index)</label>
                      <div className="flex gap-2 items-center mt-1">
                        <input 
                          type="text" 
                          value={formLat} 
                          onChange={(e) => setFormLat(e.target.value)} 
                          placeholder="Latitude"
                          className="flex-1 bg-white border p-1 border-slate-300 rounded text-center text-[10px] font-mono outline-none"
                        />
                        <input 
                          type="text" 
                          value={formLng} 
                          onChange={(e) => setFormLng(e.target.value)} 
                          placeholder="Longitude"
                          className="flex-1 bg-white border p-1 border-slate-300 rounded text-center text-[10px] font-mono outline-none font-semibold"
                        />
                        <button 
                          type="button" 
                          onClick={handleRandomCoordinates}
                          title="Auto Tag Coordinates"
                          className="px-2 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] uppercase rounded shadow-xs shrink-0 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          📍 Tag Coords
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* House / Street / subdivision detail */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5">
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block">UNIT/RM/FLOOR/LOT (Permanent)</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Bldg 2 Room 5A"
                        value={pmrfAddressUnit} 
                        onChange={(e) => setPmrfAddressUnit(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none focus:border-slate-800" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block">STREET NAME</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Rizal Street"
                        value={pmrfAddressStreet} 
                        onChange={(e) => setPmrfAddressStreet(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none focus:border-slate-800" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block">SUBDIVISION/AREA</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Avocado Phase 3"
                        value={pmrfAddressSubdivision} 
                        onChange={(e) => setPmrfAddressSubdivision(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none focus:border-slate-800" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block font-mono">ZIP CODE</label>
                      <input 
                        type="text" 
                        value={pmrfAddressZip} 
                        onChange={(e) => setPmrfAddressZip(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none font-mono font-bold" 
                      />
                    </div>
                  </div>

                  {/* MAILING SAME AS ABOVE */}
                  <div className="border-t border-slate-100 pt-3 flex flex-col gap-2">
                    <label className="inline-flex items-center gap-1.5 font-bold cursor-pointer text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                      <input 
                        type="checkbox" 
                        checked={pmrfMailSame} 
                        onChange={(e) => setPmrfMailSame(e.target.checked)} 
                        className="h-4 w-4 text-[#1a56db]"
                      />
                      <span>Mailing address is the same as permanent home address (PMRF Section II)</span>
                    </label>

                    {!pmrfMailSame && (
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-2.5 p-3.5 bg-amber-50/50 border border-amber-100 rounded-lg animate-fade-in">
                        <div>
                          <label className="text-[9px] font-bold text-slate-500 uppercase block">UNIT/RM/FLOOR (Mailing)</label>
                          <input 
                            type="text" 
                            placeholder="e.g. Rm 12"
                            value={pmrfMailUnit} 
                            onChange={(e) => setPmrfMailUnit(e.target.value)} 
                            className="block w-full border border-slate-300 bg-white rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none" 
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-bold text-slate-500 uppercase block font-serif">STREET (Mailing)</label>
                          <input 
                            type="text" 
                            placeholder="e.g. Quezon St"
                            value={pmrfMailStreet} 
                            onChange={(e) => setPmrfMailStreet(e.target.value)} 
                            className="block w-full border border-slate-300 bg-white rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none" 
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-bold text-slate-500 uppercase block">SUBDIVISION (Mailing)</label>
                          <input 
                            type="text" 
                            value={pmrfMailSubdivision} 
                            onChange={(e) => setPmrfMailSubdivision(e.target.value)} 
                            className="block w-full border border-slate-300 bg-white rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none" 
                          />
                        </div>
                        <div>
                          <label className="text-[9px] font-bold text-slate-500 uppercase block font-mono">ZIP CODE (Mailing)</label>
                          <input 
                            type="text" 
                            value={pmrfMailZip} 
                            onChange={(e) => setPmrfMailZip(e.target.value)} 
                            className="block w-full border border-slate-300 bg-white rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none font-mono" 
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Contacts numbers inputs */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 uppercase block">HOME LANDLINE NO.</label>
                      <input 
                        type="text" 
                        placeholder="e.g. 02-8888-8888"
                        value={pmrfHomePhone} 
                        onChange={(e) => setPmrfHomePhone(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none font-mono" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-[#b91c1c] uppercase block font-extrabold leading-none">MOBILE PHONE NO. (Required)</label>
                      <input 
                        type="text" 
                        placeholder="e.g. 09171234567"
                        value={pmrfMobileNo} 
                        onChange={(e) => setPmrfMobileNo(e.target.value)} 
                        className="block w-full border border-red-200 focus:border-red-650 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none font-mono font-semibold" 
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block leading-none">BUSINESS DIRECT LANDLINE NO.</label>
                      <input 
                        type="text" 
                        value={pmrfBusinessDirect} 
                        onChange={(e) => setPmrfBusinessDirect(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none font-mono" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block leading-none">EMAIL ADDRESS</label>
                      <input 
                        type="email" 
                        placeholder="name@gmail.com"
                        value={pmrfEmail} 
                        onChange={(e) => setPmrfEmail(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none font-semibold" 
                      />
                    </div>
                  </div>
                </div>

                {/* III. DECLARATION OF DEPENDENTS */}
                <div className="border border-slate-300 bg-slate-900 text-white font-bold text-[10px] py-1.5 px-3 uppercase tracking-wider block">
                  III. Declaration of Dependents (Enrolled Family Members)
                </div>

                <div className="p-3 border border-slate-300 bg-white space-y-3">
                  <span className="block text-[10px] text-slate-500 leading-tight font-serif">
                    Add direct family dependents below (spouse, children below 21, or parents over 60) to register them automatically under this household dossier:
                  </span>

                  {/* Queued Dependents table list */}
                  <div className="border rounded-lg overflow-hidden">
                    <table className="min-w-full text-[10px]">
                      <thead className="bg-slate-50 border-b font-bold text-slate-600">
                        <tr>
                          <th className="p-2 text-left">DEPENDENT FULL NAME</th>
                          <th className="p-2 text-center">AGE</th>
                          <th className="p-2 text-center">RELATIONSHIP</th>
                          <th className="p-2 text-center">ACTION</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y font-medium text-slate-700">
                        {wizardDependents.map((dep, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="p-2 font-bold">{dep.fullName}</td>
                            <td className="p-2 text-center font-mono">{dep.age} y/o</td>
                            <td className="p-2 text-center">
                              <span className="bg-amber-150 text-amber-900 border border-amber-300 px-2 py-0.5 rounded font-extrabold uppercase text-[9px]">
                                {dep.relationship}
                              </span>
                            </td>
                            <td className="p-2 text-center">
                              <button 
                                type="button"
                                onClick={() => setWizardDependents(wizardDependents.filter((_, dIdx) => dIdx !== idx))}
                                className="text-[#b91c1c] font-black hover:underline cursor-pointer"
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                        {wizardDependents.length === 0 && (
                          <tr>
                            <td colSpan={4} className="p-4 text-center text-slate-400">
                              No dependents registered yet. Add family members using the fields below.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Queue Input fields */}
                  <div className="bg-slate-50 border border-slate-200 p-2.5 rounded-lg grid grid-cols-1 md:grid-cols-4 gap-2.5 items-end">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 uppercase">Dependent Full Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Delos Reyes, Maria"
                        value={hasNewDependentName}
                        onChange={(e) => setHasNewDependentName(e.target.value)}
                        className="bg-white block w-full border border-slate-300 rounded p-1.5 text-xs mt-1 font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 uppercase">Dependent Age</label>
                      <input 
                        type="number" 
                        min={0}
                        value={hasNewDependentAge}
                        onChange={(e) => setHasNewDependentAge(e.target.value)}
                        className="bg-white block w-full border border-slate-300 rounded p-1.5 text-xs mt-1 font-semibold font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 uppercase font-serif">Relationship</label>
                      <select 
                        value={hasNewDependentRelation}
                        onChange={(e) => setHasNewDependentRelation(e.target.value)}
                        className="bg-white block w-full border border-slate-300 rounded p-1.5 text-xs mt-1 bg-white outline-none font-bold"
                      >
                        <option value="Spouse">Spouse</option>
                        <option value="Child">Child</option>
                        <option value="Parent">Parent</option>
                        <option value="Sibling">Sibling</option>
                        <option value="Relative">Other Relative</option>
                      </select>
                    </div>
                    <div>
                      <button 
                        type="button"
                        onClick={() => {
                          if (!hasNewDependentName) return;
                          setWizardDependents([...wizardDependents, {
                            fullName: hasNewDependentName,
                            age: parseInt(hasNewDependentAge) || 12,
                            gender: 'Female',
                            relationship: hasNewDependentRelation
                          }]);
                          setHasNewDependentName('');
                        }}
                        className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold py-2 rounded shadow-xs cursor-pointer text-xs"
                      >
                        ➕ Add Dependent
                      </button>
                    </div>
                  </div>
                </div>

                {/* IV. MEMBER TYPE & SURVEY */}
                <div className="border border-slate-300 bg-slate-900 text-white font-bold text-[10px] py-1.5 px-3 uppercase tracking-wider block">
                  IV. Member Contributor Category & Survey details
                </div>

                <div className="p-3 border border-slate-300 bg-white space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    {/* DIRECT CONTRIBUTOR */}
                    <div className={`p-3 rounded-lg border-2 ${pmrfContributorCategory === 'DIRECT' ? 'border-[#1a56db] bg-blue-50/20' : 'border-slate-100 bg-slate-50'} space-y-2`}>
                      <label className="font-extrabold flex items-center gap-1.5 cursor-pointer text-xs uppercase text-[#111827]">
                        <input 
                          type="radio" 
                          name="contribCategory" 
                          checked={pmrfContributorCategory === 'DIRECT'}
                          onChange={() => {
                            setPmrfContributorCategory('DIRECT');
                            setPmrfContributorType('Employed Private');
                          }}
                          className="h-4 w-4 text-[#1a56db]"
                        />
                        <span>DIRECT CONTRIBUTOR</span>
                      </label>
                      <p className="text-[10px] text-slate-400 font-serif">Has formal or informal payrolls, self-earning, or direct payors.</p>
                      
                      {pmrfContributorCategory === 'DIRECT' && (
                        <select 
                          value={pmrfContributorType} 
                          onChange={(e) => setPmrfContributorType(e.target.value)}
                          className="w-full bg-white border border-slate-300 p-1.5 rounded font-bold text-[10px] mt-2 block outline-none"
                        >
                          <option value="Employed Private">Employed Private Worker</option>
                          <option value="Employed Government">Employed Government Worker</option>
                          <option value="Registered Practitioner">Professional Practitioner</option>
                          <option value="Self-Earning Individual">Self-Earning Individual</option>
                          <option value="Sole Proprietor">Sole Proprietor Shop Owner</option>
                          <option value="Migrant Worker (OFW)">Migrant Worker / OFW</option>
                          <option value="Kasambahay">Domestic Helper (Kasambahay)</option>
                          <option value="Family Driver">Family Driver</option>
                        </select>
                      )}
                    </div>

                    {/* INDIRECT CONTRIBUTOR */}
                    <div className={`p-3 rounded-lg border-2 ${pmrfContributorCategory === 'INDIRECT' ? 'border-[#1a56db] bg-blue-50/20' : 'border-slate-100 bg-slate-50'} space-y-2`}>
                      <label className="font-extrabold flex items-center gap-1.5 cursor-pointer text-xs uppercase text-[#111827]">
                        <input 
                          type="radio" 
                          name="contribCategory" 
                          checked={pmrfContributorCategory === 'INDIRECT'}
                          onChange={() => {
                            setPmrfContributorCategory('INDIRECT');
                            setPmrfContributorType('Senior Citizen');
                          }}
                          className="h-4 w-4 text-[#1a56db]"
                        />
                        <span>INDIRECT CONTRIBUTOR</span>
                      </label>
                      <p className="text-[10px] text-slate-400 font-serif">Premium subsidized by the Government or special programs.</p>

                      {pmrfContributorCategory === 'INDIRECT' && (
                        <select 
                          value={pmrfContributorType} 
                          onChange={(e) => setPmrfContributorType(e.target.value)}
                          className="w-full bg-white border border-slate-300 p-1.5 rounded font-bold text-[10px] mt-2 block outline-none"
                        >
                          <option value="Senior Citizen">Senior Citizen (subsidized)</option>
                          <option value="Listahanan">Listahanan (Indigent Target)</option>
                          <option value="4Ps Program MCCT">4Ps / Pantawid Pamilya Scholar</option>
                          <option value="Sponsored LGU">LGU Sponsored Card-holder</option>
                          <option value="Person with Disability (PWD)">PWD (Person with Disability)</option>
                          <option value="PAMANA beneficiary">PAMANA Peace program recipient</option>
                        </select>
                      )}
                    </div>
                  </div>

                  {/* Income details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block">PROFESSION / JOB SECTOR</label>
                      <input 
                        type="text" 
                        value={pmrfProfession} 
                        onChange={(e) => setPmrfProfession(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none font-semibold" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block font-serif">MONTHLY HOUSEHOLD INCOME (PHP)</label>
                      <input 
                        type="text" 
                        placeholder="e.g. 15000"
                        value={pmrfMonthlyIncome} 
                        onChange={(e) => setPmrfMonthlyIncome(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none font-mono font-bold" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block">PROVED DOCUMENT (e.g. INCOME CERT)</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Barangay Indigency cert / Payslip"
                        value={pmrfProofOfIncome} 
                        onChange={(e) => setPmrfProofOfIncome(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-1.5 py-1.5 mt-0.5 text-xs outline-none" 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
                    <div>
                      <label className="block text-[8.5px] font-bold text-slate-500 uppercase leading-none">PMRF Status Consent</label>
                      <select 
                        value={formPmrf} 
                        onChange={(e) => setFormPmrf(e.target.value as any)}
                        className="block w-full bg-slate-50 border p-2 rounded text-xs mt-1 outline-none font-semibold text-slate-700"
                      >
                        <option value="Willing">Willing to Enroll</option>
                        <option value="Not Willing">Not Willing to Enroll</option>
                        <option value="Pending">Pending Evaluation Consent</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[8.5px] font-bold text-slate-500 uppercase leading-none">Yakap Willing Status</label>
                      <select 
                        value={formYakap} 
                        onChange={(e) => setFormYakap(e.target.value as any)}
                        className="block w-full bg-slate-50 border p-2 rounded text-xs mt-1 outline-none font-semibold text-[#1a56db]"
                      >
                        <option value="Willing">Willing to Participate</option>
                        <option value="Not Willing">Not Willing to Participate</option>
                        <option value="Pending">Pending Decision</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

              {/* FPE INTEGRATION */}
              {activeFormTab === 'FPE' && (
                <div className="bg-white border-2 border-slate-400 p-4 md:p-6 shadow-sm rounded-lg space-y-4 font-sans text-xs max-w-full">
                  
                  {/* FPE Banner Header */}
                  <div className="border-b-2 border-slate-400 pb-4 text-center space-y-1 relative">
                    <div className="mx-auto h-12 w-12 bg-slate-100 flex items-center justify-center rounded-full border border-slate-300">
                      <span className="text-xl">🩺</span>
                    </div>
                    <h2 className="font-extrabold text-[15px] text-slate-900 uppercase tracking-tight">SAINT FRANCIS CLINIC</h2>
                    <p className="text-[10px] text-slate-500 font-bold">San Francisco, Pagadian City</p>
                    <h1 className="font-black text-sm text-blue-600 uppercase tracking-wide bg-blue-50 py-1.5 rounded">FIRST PATIENT ENCOUNTER (FPE)</h1>
                    <p className="text-[8.5px] text-slate-400 font-mono">PCP / Konsulta / Yakap + Gamot Program</p>
                  </div>

                  {/* Patient Information Section */}
                  <div className="border border-slate-300 bg-slate-900 text-white font-bold text-[10px] py-1.5 px-3 uppercase tracking-wider block">
                    PATIENT INFORMATION (Auto-Synchronized)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 border border-slate-300 bg-white">
                    <div className="col-span-2">
                      <label className="text-[9px] font-bold text-slate-500 block">Full Name (Auto-Synced from PMRF)</label>
                      <input 
                        type="text" 
                        value={pmrfLastName || pmrfFirstName ? `${pmrfLastName}, ${pmrfFirstName} ${pmrfNameExt}`.trim() : ''} 
                        disabled 
                        placeholder="(Please fill out PMRF Beneficiary details first)"
                        className="block w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 mt-0.5 text-xs font-bold text-slate-700 outline-none" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block">PhilHealth PIN</label>
                      <input 
                        type="text" 
                        value={pmrfPin || 'N/A'} 
                        disabled
                        className="block w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 mt-0.5 text-xs font-mono font-bold text-slate-700 outline-none" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block">Household Head (Primary)</label>
                      <input 
                        type="text" 
                        value={pmrfLastName || pmrfFirstName ? `${pmrfLastName}, ${pmrfFirstName}` : '(Auto-generated head)'} 
                        disabled
                        className="block w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 mt-0.5 text-xs font-bold text-slate-550 outline-none" 
                      />
                    </div>

                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block">Sex (PMRF Data)</label>
                      <input 
                        type="text" 
                        value={pmrfSex} 
                        disabled 
                        className="block w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 mt-0.5 text-xs font-bold text-slate-750 outline-none" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block">Birthdate (PMRF Data)</label>
                      <input 
                        type="text" 
                        value={pmrfBirthDate || 'Not specified'} 
                        disabled 
                        className="block w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 mt-0.5 text-xs font-bold text-slate-755 outline-none" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block font-mono">Calculated Age</label>
                      <input 
                        type="text" 
                        value={pmrfBirthDate ? String(new Date().getFullYear() - new Date(pmrfBirthDate).getFullYear()) + ' Yrs Old' : '(Complete PMRF Birthdate)'} 
                        disabled 
                        className="block w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 mt-0.5 text-xs font-bold text-slate-755 outline-none" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block">Mobile No. (PMRF Data)</label>
                      <input 
                        type="text" 
                        value={pmrfMobileNo || 'N/A'} 
                        disabled 
                        className="block w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 mt-0.5 text-xs font-bold font-mono text-slate-700 outline-none" 
                      />
                    </div>
                    
                    <div className="col-span-4">
                      <label className="text-[9px] font-bold text-slate-500 block">Residential Address</label>
                      <input 
                        type="text" 
                        value={`${pmrfAddressUnit} ${pmrfAddressStreet} ${pmrfAddressSubdivision}, ${formPurok}, ${formBarangay}, Pagadian City`.replace(/\s+/g, ' ').trim()} 
                        disabled 
                        className="block w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 mt-0.5 text-xs font-bold text-slate-755 outline-none" 
                      />
                    </div>
                  </div>

                  {/* CHIEF COMPLAINT */}
                  <div className="border border-slate-300 bg-slate-900 text-white font-bold text-[10px] py-1.5 px-3 uppercase tracking-wider block mt-4">
                    CHIEF COMPLAINT (Presenting Issues)
                  </div>
                  <div className="p-4 border border-slate-300 bg-white space-y-3">
                    <div className="flex flex-wrap gap-4 font-bold text-xs">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={fpeCcNone} 
                          onChange={(e) => {
                            setFpeCcNone(e.target.checked);
                            if (e.target.checked) {
                              setFpeCcFever(false);
                              setFpeCcCough(false);
                              setFpeCcBodyPain(false);
                              setFpeCcDyspnea(false);
                            }
                          }}
                          className="h-4 w-4 text-blue-600 rounded"
                        />
                        <span>None / Routine Consultation Check</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={fpeCcFever} 
                          onChange={(e) => {
                            setFpeCcFever(e.target.checked);
                            if (e.target.checked) setFpeCcNone(false);
                          }}
                          className="h-4 w-4 text-blue-600 rounded"
                        />
                        <span>Fever</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={fpeCcCough} 
                          onChange={(e) => {
                            setFpeCcCough(e.target.checked);
                            if (e.target.checked) setFpeCcNone(false);
                          }}
                          className="h-4 w-4 text-blue-600 rounded"
                        />
                        <span>Cough / Cold</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={fpeCcBodyPain} 
                          onChange={(e) => {
                            setFpeCcBodyPain(e.target.checked);
                            if (e.target.checked) setFpeCcNone(false);
                          }}
                          className="h-4 w-4 text-blue-600 rounded"
                        />
                        <span>Body / Muscle Pain</span>
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={fpeCcDyspnea} 
                          onChange={(e) => {
                            setFpeCcDyspnea(e.target.checked);
                            if (e.target.checked) setFpeCcNone(false);
                          }}
                          className="h-4 w-4 text-blue-600 rounded"
                        />
                        <span>Difficulty Breathing (Dyspnea)</span>
                      </label>
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block">Others (Specify symptoms/complaints)</label>
                      <input 
                        type="text" 
                        value={fpeCcOthers} 
                        onChange={(e) => {
                          setFpeCcOthers(e.target.value);
                          if (e.target.value) setFpeCcNone(false);
                        }}
                        placeholder="e.g. Chronic headache, skin rashes, joint swelling..."
                        className="block w-full border border-slate-300 rounded px-2.5 py-1.5 mt-1 text-xs outline-none focus:border-slate-800 font-semibold text-slate-800" 
                      />
                    </div>
                  </div>

                  {/* MEDICAL HISTORY */}
                  <div className="border border-slate-300 bg-slate-900 text-white font-bold text-[10px] py-1.5 px-3 uppercase tracking-wider block mt-4">
                    PAST MEDICAL HISTORY
                  </div>
                  <div className="p-4 border border-slate-300 bg-white grid grid-cols-2 md:grid-cols-4 gap-3 font-bold text-xs text-slate-750">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={fpeMhHypertension} 
                        onChange={(e) => {
                          setFpeMhHypertension(e.target.checked);
                          if (e.target.checked) setFpeMhNone(false);
                        }}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                      <span>Hypertension</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={fpeMhDiabetes} 
                        onChange={(e) => {
                          setFpeMhDiabetes(e.target.checked);
                          if (e.target.checked) setFpeMhNone(false);
                        }}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                      <span>Diabetes Mellitus</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={fpeMhAstmaCopd} 
                        onChange={(e) => {
                          setFpeMhAstmaCopd(e.target.checked);
                          if (e.target.checked) setFpeMhNone(false);
                        }}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                      <span>Asthma / COPD</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={fpeMhHeart} 
                        onChange={(e) => {
                          setFpeMhHeart(e.target.checked);
                          if (e.target.checked) setFpeMhNone(false);
                        }}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                      <span>Ischemic Heart Disease</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={fpeMhStroke} 
                        onChange={(e) => {
                          setFpeMhStroke(e.target.checked);
                          if (e.target.checked) setFpeMhNone(false);
                        }}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                      <span>Prior Stroke / TIA</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={fpeMhCancer} 
                        onChange={(e) => {
                          setFpeMhCancer(e.target.checked);
                          if (e.target.checked) setFpeMhNone(false);
                        }}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                      <span>Cancer Diagnosis</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={fpeMhTb} 
                        onChange={(e) => {
                          setFpeMhTb(e.target.checked);
                          if (e.target.checked) setFpeMhNone(false);
                        }}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                      <span>Pulmonary Tuberculosis</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={fpeMhKidney} 
                        onChange={(e) => {
                          setFpeMhKidney(e.target.checked);
                          if (e.target.checked) setFpeMhNone(false);
                        }}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                      <span>Chronic Kidney Disease</span>
                    </label>
                    
                    <div className="col-span-full border-t border-slate-200 pt-2 flex items-center">
                      <label className="flex items-center gap-2 cursor-pointer bg-emerald-50 text-emerald-800 p-2 rounded border border-emerald-200">
                        <input 
                          type="checkbox" 
                          checked={fpeMhNone}
                          onChange={(e) => {
                            setFpeMhNone(e.target.checked);
                            if (e.target.checked) {
                              setFpeMhHypertension(false);
                              setFpeMhDiabetes(false);
                              setFpeMhAstmaCopd(false);
                              setFpeMhHeart(false);
                              setFpeMhStroke(false);
                              setFpeMhCancer(false);
                              setFpeMhTb(false);
                              setFpeMhKidney(false);
                            }
                          }}
                          className="h-4 w-4 text-emerald-600 rounded"
                        />
                        <span className="text-emerald-950 font-extrabold uppercase text-[10px]">No Prior Medical History (Clinically healthy beneficiary)</span>
                      </label>
                    </div>
                  </div>

                  {/* FAMILY HISTORY */}
                  <div className="border border-slate-300 bg-slate-900 text-white font-bold text-[10px] py-1.5 px-3 uppercase tracking-wider block mt-4">
                    FAMILY LINEAGE PATHOLOGIES
                  </div>
                  <div className="p-4 border border-slate-300 bg-white grid grid-cols-2 md:grid-cols-5 gap-3 font-bold text-xs text-slate-750">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={fpeFhHypertension} 
                        onChange={(e) => {
                          setFpeFhHypertension(e.target.checked);
                          if (e.target.checked) setFpeFhNone(false);
                        }}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                      <span>Family Hypertension</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={fpeFhDiabetes} 
                        onChange={(e) => {
                          setFpeFhDiabetes(e.target.checked);
                          if (e.target.checked) setFpeFhNone(false);
                        }}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                      <span>Family Diabetes</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={fpeFhHeart} 
                        onChange={(e) => {
                          setFpeFhHeart(e.target.checked);
                          if (e.target.checked) setFpeFhNone(false);
                        }}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                      <span>Family Cardiovascular</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={fpeFhCancer} 
                        onChange={(e) => {
                          setFpeFhCancer(e.target.checked);
                          if (e.target.checked) setFpeFhNone(false);
                        }}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                      <span>Family Cancer Cases</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer bg-slate-100 p-1 rounded font-extrabold text-[10px] text-slate-800">
                      <input 
                        type="checkbox" 
                        checked={fpeFhNone} 
                        onChange={(e) => {
                          setFpeFhNone(e.target.checked);
                          if (e.target.checked) {
                            setFpeFhHypertension(false);
                            setFpeFhDiabetes(false);
                            setFpeFhHeart(false);
                            setFpeFhCancer(false);
                          }
                        }}
                        className="h-4 w-4 text-slate-650 rounded"
                      />
                      <span>None Reported</span>
                    </label>
                  </div>

                  {/* SOCIAL HISTORY */}
                  <div className="border border-slate-300 bg-slate-900 text-white font-bold text-[10px] py-1.5 px-3 uppercase tracking-wider block mt-4">
                    SOCIAL HISTORY (Lifestyle Indicators)
                  </div>
                  <div className="p-4 border border-slate-300 bg-white grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Smoking Habit</span>
                      <div className="flex gap-4 font-bold text-xs mt-1.5">
                        {['Never', 'Former', 'Current'].map((st) => (
                          <label key={st} className="flex items-center gap-1.5 cursor-pointer">
                            <input 
                              type="radio" 
                              name="fpeSmoking" 
                              checked={fpeShSmoking === st}
                              onChange={() => setFpeShSmoking(st as any)}
                              className="h-4 w-4 text-blue-600"
                            />
                            {st}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">Alcohol Consumption</span>
                      <div className="flex gap-4 font-bold text-xs mt-1.5">
                        {['None', 'Occasional', 'Regular'].map((al) => (
                          <label key={al} className="flex items-center gap-1.5 cursor-pointer">
                            <input 
                              type="radio" 
                              name="fpeAlcohol" 
                              checked={fpeShAlcohol === al}
                              onChange={() => setFpeShAlcohol(al as any)}
                              className="h-4 w-4 text-blue-600"
                            />
                            {al}
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-500 block">Current Primary Occupation</label>
                      <input 
                        type="text" 
                        value={fpeShOccupation} 
                        onChange={(e) => setFpeShOccupation(e.target.value)} 
                        placeholder="Farmer, Vendor, Teacher..."
                        className="block w-full border border-slate-300 rounded px-2.5 py-1 text-xs mt-1 outline-none font-bold text-slate-805" 
                      />
                    </div>
                  </div>

                  {/* CURRENT MEDICATIONS */}
                  <div className="border border-slate-300 bg-slate-900 text-white font-bold text-[10px] py-1.5 px-3 uppercase tracking-wider block mt-4">
                    REGULAR/MAINTENANCE RX DRUG REGIMEN
                  </div>
                  <div className="p-4 border border-slate-300 bg-white space-y-3">
                    <label className="flex items-center gap-2 font-bold text-xs cursor-pointer bg-slate-50 p-2.5 rounded border border-slate-200">
                      <input 
                        type="checkbox" 
                        checked={fpeMedNone} 
                        onChange={(e) => {
                          setFpeMedNone(e.target.checked);
                          if (e.target.checked) setFpeMedSpecify('');
                        }}
                        className="h-4 w-4 text-blue-600 rounded"
                      />
                      <span>None (Beneficiary is not taking any custom prescription medicines on schedule)</span>
                    </label>
                    {!fpeMedNone && (
                      <div className="pt-1.5 select-all animate-fade-in">
                        <label className="text-[9px] font-bold text-slate-500 block">List Rx Drugs, dose, and frequency:</label>
                        <input 
                          type="text" 
                          value={fpeMedSpecify} 
                          onChange={(e) => {
                            setFpeMedSpecify(e.target.value);
                            if (e.target.value) setFpeMedNone(false);
                          }}
                          placeholder="e.g. Losartan 50mg tab once daily, Metformin 500mg tab twice daily with meals"
                          className="block w-full border border-slate-300 rounded px-2.5 py-1.5 text-xs outline-none focus:border-slate-800 font-bold text-[#1a56db] mt-1" 
                        />
                      </div>
                    )}
                  </div>

                  {/* VITAL SIGNS */}
                  <div className="border border-slate-300 bg-slate-900 text-white font-bold text-[10px] py-1.5 px-3 uppercase tracking-wider block mt-4">
                    CLINICAL VITAL SIGNS INDEX
                  </div>
                  <div className="p-4 border border-slate-300 bg-white grid grid-cols-2 md:grid-cols-5 gap-3">
                    <div>
                      <label className="text-[9.5px] font-bold text-slate-500 block leading-none">BP (systolic/diastolic)</label>
                      <input 
                        type="text" 
                        placeholder="120/80" 
                        value={fpeVitalBp} 
                        onChange={(e) => setFpeVitalBp(e.target.value)}
                        className="block w-full border border-slate-300 rounded p-1.5 text-center font-mono font-bold mt-1 text-slate-800" 
                      />
                    </div>
                    <div>
                      <label className="text-[9.5px] font-bold text-slate-500 block leading-none">Body Weight (kg)</label>
                      <input 
                        type="text" 
                        placeholder="60" 
                        value={fpeVitalWt} 
                        onChange={(e) => setFpeVitalWt(e.target.value)}
                        className="block w-full border border-slate-300 rounded p-1.5 text-center font-mono font-bold mt-1 text-slate-800" 
                      />
                    </div>
                    <div>
                      <label className="text-[9.5px] font-bold text-slate-500 block leading-none">Height (cm)</label>
                      <input 
                        type="text" 
                        placeholder="165" 
                        value={fpeVitalHt} 
                        onChange={(e) => setFpeVitalHt(e.target.value)}
                        className="block w-full border border-slate-300 rounded p-1.5 text-center font-mono font-bold mt-1 text-slate-800" 
                      />
                    </div>
                    <div>
                      <label className="text-[9.5px] font-bold text-slate-500 block leading-none">HR / Pulse (bpm)</label>
                      <input 
                        type="text" 
                        placeholder="75" 
                        value={fpeVitalHr} 
                        onChange={(e) => setFpeVitalHr(e.target.value)}
                        className="block w-full border border-slate-300 rounded p-1.5 text-center font-mono font-bold mt-1 text-slate-800" 
                      />
                    </div>
                    <div>
                      <label className="text-[9.5px] font-bold text-slate-500 block leading-none">Resp Rate (/min)</label>
                      <input 
                        type="text" 
                        placeholder="16" 
                        value={fpeVitalRr} 
                        onChange={(e) => setFpeVitalRr(e.target.value)}
                        className="block w-full border border-slate-300 rounded p-1.5 text-center font-mono font-bold mt-1 text-slate-800" 
                      />
                    </div>
                    <div>
                      <label className="text-[9.5px] font-bold text-slate-500 block leading-none">Temperature (°C)</label>
                      <input 
                        type="text" 
                        placeholder="36.5" 
                        value={fpeVitalTemp} 
                        onChange={(e) => setFpeVitalTemp(e.target.value)}
                        className="block w-full border border-slate-300 rounded p-1.5 text-center font-mono font-bold mt-1 text-slate-800" 
                      />
                    </div>
                    <div>
                      <label className="text-[9.5px] font-bold text-slate-500 block leading-none">Calculated BMI</label>
                      <input 
                        type="text" 
                        placeholder="22.0" 
                        value={fpeVitalBmi} 
                        onChange={(e) => setFpeVitalBmi(e.target.value)}
                        className="block w-full border border-slate-300 rounded p-1.5 text-center font-mono font-bold mt-1 text-slate-800" 
                      />
                    </div>
                    <div>
                      <label className="text-[9.5px] font-bold text-slate-500 block leading-none">Waistline (cm)</label>
                      <input 
                        type="text" 
                        placeholder="80" 
                        value={fpeVitalWaist} 
                        onChange={(e) => setFpeVitalWaist(e.target.value)}
                        className="block w-full border border-slate-300 rounded p-1.5 text-center font-mono font-bold mt-1 text-slate-800" 
                      />
                    </div>
                    <div>
                      <label className="text-[9.5px] font-bold text-slate-500 block leading-none">Upper Arm (cm)</label>
                      <input 
                        type="text" 
                        placeholder="30" 
                        value={fpeVitalUpperArm} 
                        onChange={(e) => setFpeVitalUpperArm(e.target.value)}
                        className="block w-full border border-slate-300 rounded p-1.5 text-center font-mono font-bold mt-1 text-slate-800" 
                      />
                    </div>
                    <div>
                      <label className="text-[9.5px] font-bold text-slate-500 block leading-none">Mid Arm (cm)</label>
                      <input 
                        type="text" 
                        placeholder="28" 
                        value={fpeVitalMidArm} 
                        onChange={(e) => setFpeVitalMidArm(e.target.value)}
                        className="block w-full border border-slate-300 rounded p-1.5 text-center font-mono font-bold mt-1 text-slate-800" 
                      />
                    </div>
                  </div>

                  {/* PHYSICAL EXAM & ASSESSMENT */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                    <div>
                      <div className="border border-slate-300 bg-slate-900 text-white font-bold text-[10px] py-1.5 px-3 uppercase tracking-wider block">
                        PHYSICAL EXAMINATION & SIGNS
                      </div>
                      <textarea 
                        value={fpePhysicalExam} 
                        onChange={(e) => setFpePhysicalExam(e.target.value)} 
                        rows={4} 
                        placeholder="e.g. Chest: Clear breath sounds, no rales/wheezing. Heart: Normal rate, regular rhythm, no murmurs. Abdomen: Soft, non-tender, no organomegaly..."
                        className="w-full border border-slate-300 rounded p-2.5 text-xs font-semibold mt-1 outline-none focus:border-slate-800 text-slate-800"
                      />
                    </div>
                    <div>
                      <div className="border border-slate-300 bg-slate-900 text-white font-bold text-[10px] py-1.5 px-3 uppercase tracking-wider block">
                        CLINICAL PLAN & MANAGEMENT PREPARATION
                      </div>
                      <textarea 
                        value={fpeAssessmentPlan} 
                        onChange={(e) => setFpeAssessmentPlan(e.target.value)} 
                        rows={4} 
                        placeholder="e.g. Prescribed regular daily Losartan 50mg tab. Baseline urine test scheduled. Patient educated on low sodium nutrition plan. Re-check BP in 2 weeks..."
                        className="w-full border border-slate-300 rounded p-2.5 text-xs font-semibold mt-1 outline-none focus:border-slate-800 text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Clinician Signature Disclaimer Line */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg flex flex-col md:flex-row justify-between items-center text-[10px] text-slate-500 font-medium mt-4">
                    <span>Clinical Staff Practitioner: <strong>{currentUser.fullName} ({currentUser.position})</strong></span>
                    <span className="font-mono mt-1 md:mt-0">FPE Intake Document Twin Series: {new Date().toLocaleDateString()}</span>
                  </div>

                </div>
              )}

              {/* PCSF INTEGRATION */}
              {activeFormTab === 'PCSF' && (
                <div className="bg-white border-2 border-slate-400 p-4 md:p-6 shadow-sm rounded-lg space-y-4 font-sans text-xs max-w-full">
                  
                  {/* PCSF Form Header */}
                  <div className="border-b bg-slate-50 p-4 rounded-lg flex flex-col md:flex-row items-center justify-between gap-4 border-slate-300">
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">🛡️</span>
                      <div>
                        <h2 className="font-black text-sm tracking-wide text-slate-900 leading-none">PhilHealth</h2>
                        <h1 className="font-black text-[13px] text-blue-800 uppercase tracking-tight mt-1 leading-none">Primary Care Selection Form (PCSF)</h1>
                        <p className="text-[8px] text-slate-400 font-bold mt-0.5 font-serif uppercase">Official Konsulta Beneficiary Choice Record</p>
                      </div>
                    </div>
                    <div className="bg-blue-600 text-white font-extrabold px-3 py-1 rounded-full text-[9px] uppercase tracking-wider">
                      Saint Francis Clinic Network
                    </div>
                  </div>

                  {/* Instructions block */}
                  <div className="text-[9.5px] bg-slate-50 border border-slate-250 p-3 rounded-lg text-slate-600 leading-relaxed font-serif">
                    <strong className="block text-slate-800 uppercase mb-1">INSTRUCTIONS & BENEFICIARY CONTEXT</strong>
                    1. Choose your Primary Care clinic intentionally based on location accessibility.<br />
                    2. By choosing Saint Francis Clinic as 1st PCC Choice, your consults, laboratory checks, and essential drugs are secured for subsidized disbursement under PhilHealth Konsulta package protocols.
                  </div>

                  {/* Member Type Selection */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3.5 bg-blue-50/20 border border-blue-200 rounded-lg mt-3">
                    <div>
                      <span className="text-[9.5px] font-bold text-indigo-950 uppercase block">SIGNATORY TYPE</span>
                      <div className="flex gap-6 mt-1.5 font-bold text-xs text-slate-755">
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input 
                            type="radio" 
                            name="pcsfType" 
                            checked={pcsfType === 'MEMBER'}
                            onChange={() => setPcsfType('MEMBER')}
                            className="h-4 w-4 text-blue-600"
                          />
                          <span>PRIMARY MEMBER</span>
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input 
                            type="radio" 
                            name="pcsfType" 
                            checked={pcsfType === 'DEPENDENT'}
                            onChange={() => setPcsfType('DEPENDENT')}
                            className="h-4 w-4 text-blue-600"
                          />
                          <span>DECLARED DEPENDENT</span>
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="text-[9.5px] font-bold text-slate-500 uppercase block">PCSF Selection Enrollment Date</label>
                      <input 
                        type="date" 
                        value={pcsfDate || new Date().toISOString().split('T')[0]} 
                        onChange={(e) => setPcsfDate(e.target.value)} 
                        className="block w-full border border-slate-300 rounded px-2.5 py-1 text-xs mt-1 outline-none font-bold text-slate-800" 
                      />
                    </div>
                  </div>

                  {/* Beneficiary Details Section */}
                  <div className="border border-slate-300 bg-slate-900 text-white font-bold text-[10px] py-1.5 px-3 uppercase tracking-wider block mt-4">
                    BENEFICIARY DETAILS (Auto-Filled / Editable Verification)
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 border border-slate-300 bg-white">
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block">PHILHEALTH PIN (Auto-Synced)</label>
                      <input 
                        type="text" 
                        value={pmrfPin || 'N/A'} 
                        disabled 
                        className="block w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 mt-0.5 text-xs font-mono font-bold text-slate-705 outline-none" 
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-[9px] font-bold text-slate-500 block">FULL BENEFICIARY NAME</label>
                      <input 
                        type="text" 
                        value={pcsfFullName || (pmrfLastName || pmrfFirstName ? `${pmrfLastName}, ${pmrfFirstName} ${pmrfNameExt}`.trim() : '')} 
                        onChange={(e) => setPcsfFullName(e.target.value)}
                        placeholder="Beneficiary Full Name"
                        className="block w-full border border-slate-300 rounded px-2.5 py-1.5 mt-0.5 text-xs font-bold text-slate-800 outline-none focus:border-slate-600" 
                      />
                    </div>

                    <div className="col-span-3">
                      <label className="text-[9px] font-bold text-slate-500 block">PERMANENT RESIDENTIAL ADDRESS</label>
                      <div className="grid grid-cols-3 gap-2 mt-1">
                        <input 
                          type="text" 
                          value={pcsfAddressBarangay} 
                          onChange={(e) => setPcsfAddressBarangay(e.target.value)}
                          placeholder="Barangay"
                          className="border border-slate-300 rounded p-1.5 text-center font-bold text-slate-800 text-xs"
                        />
                        <input 
                          type="text" 
                          value={pcsfAddressCity} 
                          onChange={(e) => setPcsfAddressCity(e.target.value)}
                          placeholder="City/Municipality"
                          className="border border-slate-300 rounded p-1.5 text-center font-bold text-slate-800 text-xs"
                        />
                        <input 
                          type="text" 
                          value={pcsfAddressProvince} 
                          onChange={(e) => setPcsfAddressProvince(e.target.value)}
                          placeholder="Province"
                          className="border border-slate-300 rounded p-1.5 text-center font-bold text-slate-805 text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block">BENEFICIARY BIRTHPLACE</label>
                      <input 
                        type="text" 
                        value={pmrfBirthPlace || 'Pagadian City'} 
                        disabled 
                        className="block w-full bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5 mt-0.5 text-xs font-bold text-slate-700 outline-none" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block">CONTACT NO. (BENEFICIARY)</label>
                      <input 
                        type="text" 
                        value={pcsfContactNo} 
                        onChange={(e) => setPcsfContactNo(e.target.value)}
                        placeholder="e.g. 09171234567"
                        className="block w-full border border-slate-300 rounded px-2.5 py-1.5 mt-0.5 text-xs font-mono font-bold text-slate-805 outline-none focus:border-slate-800" 
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-bold text-slate-500 block">EMAIL ADDRESS (BENEFICIARY)</label>
                      <input 
                        type="email" 
                        value={pcsfEmail} 
                        onChange={(e) => setPcsfEmail(e.target.value)}
                        placeholder="e.g. doctor@sfclinic.com"
                        className="block w-full border border-slate-300 rounded px-2.5 py-1.5 mt-0.5 text-xs font-semibold text-slate-805 outline-none" 
                      />
                    </div>
                  </div>

                  {/* Primary Care clinic enrollment block */}
                  <div className="border border-slate-300 bg-slate-50 p-4 rounded-xl space-y-4 mt-4">
                    <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                      <label className="inline-flex items-center gap-2 cursor-pointer font-extrabold text-xs text-slate-850">
                        <input 
                          type="checkbox" 
                          checked={pcsfRegisterPcc} 
                          onChange={(e) => setPcsfRegisterPcc(e.target.checked)}
                          className="h-4 w-4 text-blue-600 rounded"
                        />
                        <span>REGISTER/AFFILIATE TO PRIMARY CARE FACILITY</span>
                      </label>

                      <label className="inline-flex items-center gap-2 cursor-pointer font-extrabold text-xs text-slate-850">
                        <input 
                          type="checkbox" 
                          checked={pcsfRegisterDependents} 
                          onChange={(e) => setPcsfRegisterDependents(e.target.checked)}
                          className="h-4 w-4 text-blue-600 rounded"
                        />
                        <span>REGISTER ALL HOUSEHOLD DECLARED DEPENDENTS ALSO</span>
                      </label>
                    </div>

                    {pcsfRegisterPcc && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3.5 bg-white border border-slate-205 rounded-lg animate-fade-in text-slate-850">
                        <div className="space-y-3">
                          <h4 className="font-extrabold text-blue-600 text-[10.5px] border-b pb-1">1ST CHOICE PCC</h4>
                          <div>
                            <label className="text-[8.5px] font-bold text-slate-500 uppercase block">CLINIC NAME</label>
                            <input 
                              type="text" 
                              value={pcsfPcc1} 
                              onChange={(e) => setPcsfPcc1(e.target.value)}
                              className="block w-full border border-slate-300 rounded px-2.5 py-1 text-xs mt-0.5 font-bold text-slate-800 focus:border-slate-800" 
                            />
                          </div>
                          <div>
                            <label className="text-[8.5px] font-bold text-slate-500 uppercase block">CLINIC ADDRESS</label>
                            <input 
                              type="text" 
                              value={pcsfPcc1Addr} 
                              onChange={(e) => setPcsfPcc1Addr(e.target.value)}
                              className="block w-full border border-slate-300 rounded px-2.5 py-1 text-xs mt-0.5 font-semibold text-slate-700" 
                            />
                          </div>
                        </div>

                        <div className="space-y-3">
                          <h4 className="font-extrabold text-slate-600 text-[10.5px] border-b pb-1">2ND CHOICE PCC</h4>
                          <div>
                            <label className="text-[8.5px] font-bold text-slate-500 uppercase block">CLINIC NAME</label>
                            <input 
                              type="text" 
                              value={pcsfPcc2} 
                              onChange={(e) => setPcsfPcc2(e.target.value)}
                              placeholder="e.g. San Francisco Barangay Health Station"
                              className="block w-full border border-slate-300 rounded px-2.5 py-1 text-xs mt-0.5 font-bold text-slate-800" 
                            />
                          </div>
                          <div>
                            <label className="text-[8.5px] font-bold text-slate-500 uppercase block">CLINIC ADDRESS</label>
                            <input 
                              type="text" 
                              value={pcsfPcc2Addr} 
                              onChange={(e) => setPcsfPcc2Addr(e.target.value)}
                              placeholder="e.g. Pagadian City Health Station, Zamboanga del Sur"
                              className="block w-full border border-slate-300 rounded px-2.5 py-1 text-xs mt-0.5 font-semibold text-slate-700" 
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* CLINIC TRANSFER BLOCK */}
                    <div className="border-t pt-4 border-slate-200">
                      <label className="inline-flex items-center gap-2 cursor-pointer font-bold text-xs text-orange-950 bg-orange-50 p-2 rounded border border-orange-200">
                        <input 
                          type="checkbox" 
                          checked={pcsfTransfer} 
                          onChange={(e) => setPcsfTransfer(e.target.checked)}
                          className="h-4 w-4 text-orange-700 rounded"
                        />
                        <span>PCC Clinic Transfer / De-enrollment Check</span>
                      </label>

                      {pcsfTransfer && (
                        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 p-3.5 bg-yellow-50/15 border border-yellow-205 rounded-lg animate-fade-in text-xs font-semibold">
                          <div className="col-span-3">
                            <label className="text-[9px] font-bold text-slate-500 block">PREVIOUS REGISTERED PCC CLINIC</label>
                            <input 
                              type="text" 
                              value={pcsfPrevPcc} 
                              onChange={(e) => setPcsfPrevPcc(e.target.value)}
                              placeholder="Previous Primary Care Clinic"
                              className="block w-full border border-slate-300 rounded px-2.5 py-1.5 mt-1 text-xs font-bold text-slate-800" 
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Privacy details */}
                  <div className="p-3 bg-slate-900 text-slate-100 rounded-lg space-y-1.5 font-serif text-[9px] leading-relaxed mt-4">
                    <strong className="block text-[10px] text-yellow-450 uppercase font-sans font-bold">Privacy Consent Declaration</strong>
                    I hereby declare that this choosing of Saint Francis Clinic is voluntary. I authorize Saint Francis Clinic under PhilHealth rules to process my data to secure treatment under the Konsulta health framework.
                  </div>

                  {/* BOTTOM PRE-DRAFT CONFIRMATION SLIP DIGITAL CARD */}
                  <div className="border-2 border-dashed border-[#1a56db] rounded-xl p-4 bg-blue-50/15 space-y-3 relative overflow-hidden mt-4 text-slate-805">
                    <div className="absolute right-0 top-0 bg-[#1a56db] text-white p-2 text-[8px] font-extrabold rounded-bl uppercase">
                      BENEFICIARY COPY
                    </div>
                    <h3 className="font-extrabold text-[11px] text-blue-900 block border-b pb-1">KONSULTA PRIMARY CARE SELECTION CONFIRMATION SLIP (SF CLINIC)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-[10.5px]">
                      <div>
                        <span className="text-slate-400 block text-[9px]">Selection ID:</span>
                        <strong className="text-slate-750 font-mono">HH-AUTO-2026-PC</strong>
                      </div>
                      <div className="col-span-2">
                        <span className="text-slate-400 block text-[9px]">Verified Beneficiary Name:</span>
                        <strong className="text-slate-800 uppercase">{pcsfFullName || (pmrfLastName || pmrfFirstName ? `${pmrfLastName}, ${pmrfFirstName} ${pmrfNameExt}`.trim() : 'Juan Dela Cruz')}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[9px]">Selection Date:</span>
                        <strong className="text-slate-750">{pcsfDate || new Date().toLocaleDateString()}</strong>
                      </div>
                    </div>
                  </div>

                </div>
              )}

                {/* FILE ATTACHMENTS BLOCK - PLACED DIRECTLY UNDER THE PMRF FORM */}
                <div className="border border-slate-305 bg-emerald-900 text-white font-bold text-[10px] py-1.5 px-3 uppercase tracking-wider block">
                  📂 Attachments (Dossier Identity Verification Logs)
                </div>

                <div className="p-4 border border-slate-300 bg-emerald-50/10 rounded-b-lg space-y-3">
                  <span className="block text-[10px] text-slate-500 leading-tight">
                    Below the completed form, upload proof documents (Valid ID, PMRF signed physical scan, or income cert):
                  </span>

                  <div 
                    onDragEnter={handleDrag} 
                    onDragOver={handleDrag} 
                    onDragLeave={handleDrag} 
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition ${
                      dragActive ? 'border-emerald-500 bg-emerald-55 font-semibold text-slate-800' : 'border-slate-300 hover:border-slate-400 bg-slate-50'
                    }`}
                  >
                    <Folder className="h-8 w-8 text-emerald-600 mx-auto mb-2 animate-bounce" />
                    <p className="font-semibold text-slate-700 text-xs text-center">Drag & Drop valid ID or paper scan here</p>
                    <p className="text-[10px] text-slate-400 mt-1">Accepts images / document snapshots</p>
                    <input 
                      type="file" 
                      onChange={handleFileChange}
                      className="hidden" 
                      id="pmrf-file-upload-input" 
                      accept="image/*"
                    />
                    <label 
                      htmlFor="pmrf-file-upload-input" 
                      className="mt-3 inline-block text-[10px] bg-emerald-700 hover:bg-emerald-800 text-white py-1.5 px-3.5 rounded font-bold cursor-pointer shadow-xs transition"
                    >
                      Select Image File
                    </label>
                  </div>

                  {attachmentsList.length > 0 && (
                    <div className="space-y-1.5 bg-white p-3 rounded-lg border border-slate-200">
                      <span className="block text-[10.5px] font-bold text-slate-650 tracking-wide">Ready for Submission:</span>
                      <div className="flex gap-2 flex-wrap">
                        {attachmentsList.map((img, idx) => (
                          <div key={idx} className="relative h-16 w-16 rounded-lg overflow-hidden border-2 border-emerald-500 hover:scale-105 transition">
                            <img src={img} alt="attached doc scan" className="h-full w-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setAttachmentsList(attachmentsList.filter((_, i) => i !== idx))}
                              className="absolute inset-0 bg-red-650/70 text-white font-black flex items-center justify-center hover:bg-red-700 shadow"
                              title="Delete Attachment"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

            </form>

            {/* Bottom Form Submission Buttons */}
            <div className="p-4 border-t bg-white border-slate-200 flex gap-3 rounded-b-xl shadow-inner">
              <button 
                type="button"
                onClick={() => setShowAddModal(false)}
                className="flex-1 py-3 border border-slate-300 rounded-lg font-bold text-xs text-slate-600 hover:bg-slate-50 active:bg-slate-100 transition"
              >
                Cancel Registration
              </button>
              <button 
                type="button"
                onClick={handleFormSubmit}
                className="flex-1 py-3 bg-[#10b981] hover:bg-emerald-600 text-white rounded-lg font-bold text-xs shadow-md transition cursor-pointer"
              >
                Submit Completed Household Profile
              </button>
            </div>

          </div>
        </div>
      )}

      {/* QUICK CORRECT EDIT MODAL */}
      {editingHH && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-[110] p-4 text-xs font-sans text-slate-800">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 shadow-2xl relative border overflow-y-auto max-h-[90vh]">
            <div className="flex justify-between items-center border-b pb-3 mb-4">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-1.5">
                  <Edit2 className="h-5 w-5 text-blue-600" />
                  Edit Household Profile Details
                </h2>
                <p className="text-slate-400 text-[10px] mt-0.5">Modify the household coordinates, willingness indications, and registration info.</p>
              </div>
              <button 
                onClick={() => setEditingHH(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <span className="font-bold text-blue-800 block uppercase tracking-wider text-[10px] border-b pb-1">1. Demographics & Geotag</span>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none">Household Head Name</label>
                  <input
                    type="text"
                    value={editHeadName}
                    onChange={(e) => setEditHeadName(e.target.value)}
                    className="w-full mt-1.5 border border-slate-300 rounded px-2.5 py-1.5 outline-none focus:border-blue-500 bg-slate-50"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none">Contact Phone Number</label>
                  <input
                    type="text"
                    value={editContact}
                    onChange={(e) => setEditContact(e.target.value)}
                    className="w-full mt-1.5 border border-slate-300 rounded px-2.5 py-1.5 outline-none focus:border-blue-500 bg-slate-50 font-mono"
                    placeholder="e.g. 09123456789"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none">Select Barangay Position</label>
                  <select
                    value={editBarangay}
                    onChange={(e) => {
                      setEditBarangay(e.target.value);
                      const filteredPuroks = puroks.filter(p => p.barangay === e.target.value);
                      if (filteredPuroks.length > 0) {
                        setEditPurok(filteredPuroks[0].purokName || filteredPuroks[0].name);
                      }
                    }}
                    className="w-full mt-1.5 border border-slate-300 rounded px-2.5 py-1.5 outline-none bg-white focus:border-blue-500"
                    required
                  >
                    {barangayList.map(b => (
                      <option key={b.id} value={b.name}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none">Assign Purok Sector</label>
                  <select
                    value={editPurok}
                    onChange={(e) => setEditPurok(e.target.value)}
                    className="w-full mt-1.5 border border-slate-300 rounded px-2.5 py-1.5 outline-none bg-white focus:border-blue-500"
                    required
                  >
                    {puroks.filter(p => p.barangay === editBarangay).map(p => {
                      const pName = p.purokName || p.name;
                      return <option key={p.id} value={pName}>{pName}</option>;
                    })}
                    {puroks.filter(p => p.barangay === editBarangay).length === 0 && (
                      ['Purok Avocado', 'Purok Mangga', 'Purok Saging', 'Purok Durian', 'Purok Rambutan', 'Purok 1', 'Purok 2', 'Purok 3', 'Purok 4', 'Purok 5'].map(p => (
                        <option key={p} value={p}>{p}</option>
                      ))
                    )}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none mb-1.5">Geotag Coordinates (Lat & Lng Index)</label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={editLat} 
                      onChange={(e) => setEditLat(e.target.value)} 
                      placeholder="Latitude"
                      className="flex-1 bg-white border p-1 border-slate-300 rounded text-center text-[10px] font-mono outline-none"
                    />
                    <input 
                      type="text" 
                      value={editLng} 
                      onChange={(e) => setEditLng(e.target.value)} 
                      placeholder="Longitude"
                      className="flex-1 bg-white border p-1 border-slate-300 rounded text-center text-[10px] font-mono outline-none font-semibold"
                    />
                    <button 
                      type="button" 
                      onClick={() => {
                        const lat = 7.82 + Math.random() * 0.02;
                        const lng = 123.42 + Math.random() * 0.02;
                        setEditLat(lat.toFixed(5));
                        setEditLng(lng.toFixed(5));
                      }}
                      title="Auto Tag Coordinates"
                      className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] uppercase rounded shadow-xs shrink-0 flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      📍 Tag Coords
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5 pt-2 border-t">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none">PhilHealth Program Willingness</label>
                  <div className="flex gap-4 mt-2">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="editPmrfVal" 
                        checked={editPmrf === 'Willing'} 
                        onChange={() => setEditPmrf('Willing')} 
                      />
                      <span className="font-bold text-emerald-600">Willing</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="editPmrfVal" 
                        checked={editPmrf === 'Not Willing'} 
                        onChange={() => setEditPmrf('Not Willing')} 
                      />
                      <span className="font-bold text-red-600">Not Willing</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="editPmrfVal" 
                        checked={editPmrf === 'Pending'} 
                        onChange={() => setEditPmrf('Pending')} 
                      />
                      <span className="font-bold text-slate-500">Pending</span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase leading-none">Yakap Willingness Status</label>
                  <div className="flex gap-4 mt-2">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="editYakapVal" 
                        checked={editYakap === 'Willing'} 
                        onChange={() => setEditYakap('Willing')} 
                      />
                      <span className="font-bold text-emerald-600">Willing</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="editYakapVal" 
                        checked={editYakap === 'Not Willing'} 
                        onChange={() => setEditYakap('Not Willing')} 
                      />
                      <span className="font-bold text-red-600">Not Willing</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="radio" 
                        name="editYakapVal" 
                        checked={editYakap === 'Pending'} 
                        onChange={() => setEditYakap('Pending')} 
                      />
                      <span className="font-bold text-slate-500">Pending</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3.5 border-t border-slate-100 text-[10.5px]">
                <button
                  type="button"
                  onClick={() => setEditingHH(null)}
                  className="px-4 py-2 border font-bold uppercase rounded-xl hover:bg-slate-50 transition"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold uppercase rounded-xl transition flex items-center gap-1 shadow-md cursor-pointer"
                >
                  Save Variations
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ATTACHMENT LIGHTBOX MODAL */}
      {viewingAttachment && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center z-[120] p-4 font-sans text-xs text-white">
          <div className="absolute top-4 right-4 flex gap-3 z-20">
            <button
              onClick={() => {
                const link = document.createElement('a');
                link.href = viewingAttachment;
                link.download = `attachment_scan_${Date.now()}.png`;
                link.click();
              }}
              className="bg-emerald-600 hover:bg-emerald-700 py-1.5 px-3 rounded text-[10px] uppercase font-bold text-white transition flex items-center gap-1 shadow cursor-pointer"
            >
              📥 Download Document
            </button>
            <button 
              onClick={() => setViewingAttachment(null)}
              className="bg-red-600 hover:bg-red-700 font-bold p-1 px-3 text-sm rounded cursor-pointer transition text-white"
            >
              ✕ Close
            </button>
          </div>
          <div className="max-w-4xl max-h-[80vh] flex items-center justify-center relative bg-slate-900 rounded-2xl overflow-hidden shadow-2xl p-2 border border-slate-850">
            <img 
              referrerPolicy="no-referrer" 
              src={viewingAttachment} 
              alt="Expanded identity document verification attachment scan" 
              className="object-contain max-h-[75vh] max-w-full rounded-lg"
            />
          </div>
          <p className="mt-3 text-slate-400 font-medium text-[11px]">Identity verification card scan associated with Saint Francis Clinic Household Database ledger.</p>
        </div>
      )}

    </div>
  );
}
