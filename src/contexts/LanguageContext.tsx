import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export type Language = 'en' | 'hi' | 'hinglish';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translation dictionary
const translations: Record<string, Record<Language, string>> = {
  // Navigation
  'nav.dashboard': { en: 'Dashboard', hi: 'डैशबोर्ड', hinglish: 'Dashboard' },
  'nav.subjects': { en: 'Subjects', hi: 'विषय', hinglish: 'Subjects' },
  'nav.users': { en: 'Users', hi: 'उपयोगकर्ता', hinglish: 'Users' },
  'nav.doubts': { en: 'Doubts', hi: 'शंकाएं', hinglish: 'Doubts' },
  'nav.motivational': { en: 'Motivational Content', hi: 'प्रेरक सामग्री', hinglish: 'Motivational Content' },
  'nav.browse': { en: 'Browse Content', hi: 'सामग्री ब्राउज़ करें', hinglish: 'Browse Content' },
  'nav.bookmarks': { en: 'Bookmarks', hi: 'बुकमार्क', hinglish: 'Bookmarks' },
  'nav.askDoubt': { en: 'Ask Doubt', hi: 'शंका पूछें', hinglish: 'Ask Doubt' },
  'nav.search': { en: 'Search', hi: 'खोजें', hinglish: 'Search' },
  'nav.courses': { en: 'Courses', hi: 'कोर्स', hinglish: 'Courses' },
  'nav.myCourses': { en: 'My Courses', hi: 'मेरे कोर्स', hinglish: 'My Courses' },
  'nav.formulaHub': { en: 'Formula Hub', hi: 'फॉर्मूला हब', hinglish: 'Formula Hub' },
  'nav.latestJobs': { en: 'Latest Jobs', hi: 'नवीनतम नौकरियां', hinglish: 'Latest Jobs' },
  'nav.liveClasses': { en: 'Live Classes', hi: 'लाइव क्लासेस', hinglish: 'Live Classes' },
  'nav.currentAffairs': { en: 'Current Affairs', hi: 'सामयिकी', hinglish: 'Current Affairs' },
  'nav.socialLinks': { en: 'Social Links', hi: 'सोशल लिंक', hinglish: 'Social Links' },
  'nav.notifications': { en: 'Notifications', hi: 'सूचनाएं', hinglish: 'Notifications' },
  'nav.videos': { en: 'Videos', hi: 'वीडियो', hinglish: 'Videos' },
  'nav.pdfs': { en: 'PDFs', hi: 'पीडीएफ', hinglish: 'PDFs' },
  'nav.tests': { en: 'Tests', hi: 'टेस्ट', hinglish: 'Tests' },
  'nav.chapters': { en: 'Chapters', hi: 'अध्याय', hinglish: 'Chapters' },
  'nav.topics': { en: 'Topics', hi: 'विषय', hinglish: 'Topics' },
  'nav.formula': { en: 'Formulas & Calculator', hi: 'सूत्र और कैलकुलेटर', hinglish: 'Formulas & Calculator' },
  'nav.algebra': { en: 'Algebra', hi: 'बीजगणित', hinglish: 'Algebra' },
  'nav.trigonometry': { en: 'Trigonometry', hi: 'त्रिकोणमिति', hinglish: 'Trigonometry' },
  'nav.geometry': { en: 'Geometry', hi: 'ज्यामिति', hinglish: 'Geometry' },
  'nav.mensuration': { en: 'Mensuration', hi: 'क्षेत्रमिति', hinglish: 'Mensuration' },
  
  // Dashboard
  'dashboard.welcome': { en: 'Welcome to TRIKOL ACADEMY', hi: 'TRIKOL ACADEMY में आपका स्वागत है', hinglish: 'Welcome to TRIKOL ACADEMY' },
  'dashboard.tagline': { en: 'STUDY STRATEGY SUCCESS', hi: 'अध्ययन रणनीति सफलता', hinglish: 'STUDY STRATEGY SUCCESS' },
  'dashboard.recentlyAccessed': { en: 'Recently Accessed', hi: 'हाल ही में देखा गया', hinglish: 'Recently Accessed' },
  'dashboard.browseAll': { en: 'Browse All', hi: 'सभी ब्राउज़ करें', hinglish: 'Browse All' },
  'dashboard.startLearning': { en: 'Start Learning', hi: 'सीखना शुरू करें', hinglish: 'Start Learning' },
  'dashboard.continue': { en: 'Continue', hi: 'जारी रखें', hinglish: 'Continue' },
  'dashboard.noActivity': { en: 'No recent activity yet', hi: 'अभी तक कोई हालिया गतिविधि नहीं', hinglish: 'No recent activity yet' },
  'dashboard.completedTopics': { en: 'Completed Topics', hi: 'पूरे किए गए विषय', hinglish: 'Completed Topics' },
  'dashboard.availableSubjects': { en: 'Available Subjects', hi: 'उपलब्ध विषय', hinglish: 'Available Subjects' },
  'dashboard.totalVideos': { en: 'Total Videos', hi: 'कुल वीडियो', hinglish: 'Total Videos' },
  'dashboard.totalPdfs': { en: 'Total PDFs', hi: 'कुल पीडीएफ', hinglish: 'Total PDFs' },
  'dashboard.bookmarked': { en: 'Bookmarked', hi: 'बुकमार्क किया गया', hinglish: 'Bookmarked' },
  'dashboard.strategySuccess': { en: 'Study Strategy Success', hi: 'अध्ययन रणनीति सफलता', hinglish: 'Study Strategy Success' },
  'dashboard.currentTime': { en: 'Current Time', hi: 'वर्तमान समय', hinglish: 'Current Time' },
  'dashboard.currentDate': { en: 'Current Date', hi: 'वर्तमान तिथि', hinglish: 'Current Date' },
  'dashboard.currentDay': { en: 'Current Day', hi: 'वर्तमान दिन', hinglish: 'Current Day' },
  
  // Common
  'common.add': { en: 'Add', hi: 'जोड़ें', hinglish: 'Add' },
  'common.edit': { en: 'Edit', hi: 'संपादित करें', hinglish: 'Edit' },
  'common.delete': { en: 'Delete', hi: 'हटाएं', hinglish: 'Delete' },
  'common.cancel': { en: 'Cancel', hi: 'रद्द करें', hinglish: 'Cancel' },
  'common.save': { en: 'Save', hi: 'सहेजें', hinglish: 'Save' },
  'common.create': { en: 'Create', hi: 'बनाएं', hinglish: 'Create' },
  'common.update': { en: 'Update', hi: 'अपडेट करें', hinglish: 'Update' },
  'common.loading': { en: 'Loading...', hi: 'लोड हो रहा है...', hinglish: 'Loading...' },
  'common.search': { en: 'Search', hi: 'खोजें', hinglish: 'Search' },
  'common.filter': { en: 'Filter', hi: 'फ़िल्टर', hinglish: 'Filter' },
  'common.logout': { en: 'Logout', hi: 'लॉगआउट', hinglish: 'Logout' },
  'common.yes': { en: 'Yes', hi: 'हाँ', hinglish: 'Yes' },
  'common.no': { en: 'No', hi: 'नहीं', hinglish: 'No' },
  'common.enabled': { en: 'Enabled', hi: 'सक्षम', hinglish: 'Enabled' },
  'common.disabled': { en: 'Disabled', hi: 'अक्षम', hinglish: 'Disabled' },
  'common.actions': { en: 'Actions', hi: 'क्रियाएं', hinglish: 'Actions' },
  'common.status': { en: 'Status', hi: 'स्थिति', hinglish: 'Status' },
  'common.date': { en: 'Date', hi: 'दिनांक', hinglish: 'Date' },
  'common.time': { en: 'Time', hi: 'समय', hinglish: 'Time' },
  'common.back': { en: 'Back', hi: 'वापस', hinglish: 'Back' },
  'common.dayName': { en: 'Day Name', hi: 'दिन का नाम', hinglish: 'Day Name' },
  'common.currentDate': { en: 'Current Date', hi: 'वर्तमान तिथि', hinglish: 'Current Date' },
  'common.currentTime': { en: 'Current Time', hi: 'वर्तमान समय', hinglish: 'Current Time' },
  
  // Theme
  'theme.light': { en: 'Light Mode', hi: 'लाइट मोड', hinglish: 'Light Mode' },
  'theme.dark': { en: 'Night Mode', hi: 'नाइट मोड', hinglish: 'Night Mode' },
  
  // Language
  'lang.english': { en: 'English', hi: 'अंग्रेज़ी', hinglish: 'English' },
  'lang.hindi': { en: 'Hindi', hi: 'हिंदी', hinglish: 'Hindi' },
  'lang.hinglish': { en: 'Hinglish', hi: 'हिंग्लिश', hinglish: 'Hinglish' },
  
  // Forms
  'form.title': { en: 'Title', hi: 'शीर्षक', hinglish: 'Title' },
  'form.titleHindi': { en: 'Title (Hindi)', hi: 'शीर्षक (हिंदी)', hinglish: 'Title (Hindi)' },
  'form.titleEnglish': { en: 'Title (English)', hi: 'शीर्षक (अंग्रेज़ी)', hinglish: 'Title (English)' },
  'form.description': { en: 'Description', hi: 'विवरण', hinglish: 'Description' },
  'form.descriptionHindi': { en: 'Description (Hindi)', hi: 'विवरण (हिंदी)', hinglish: 'Description (Hindi)' },
  'form.descriptionEnglish': { en: 'Description (English)', hi: 'विवरण (अंग्रेज़ी)', hinglish: 'Description (English)' },
  'form.name': { en: 'Name', hi: 'नाम', hinglish: 'Name' },
  'form.email': { en: 'Email', hi: 'ईमेल', hinglish: 'Email' },
  'form.phone': { en: 'Phone Number', hi: 'फ़ोन नंबर', hinglish: 'Phone Number' },
  'form.username': { en: 'Username', hi: 'यूज़रनेम', hinglish: 'Username' },
  'form.password': { en: 'Password', hi: 'पासवर्ड', hinglish: 'Password' },
  'form.role': { en: 'Role', hi: 'भूमिका', hinglish: 'Role' },
  
  // Subjects
  'subjects.title': { en: 'Subjects Management', hi: 'विषय प्रबंधन', hinglish: 'Subjects Management' },
  'subjects.add': { en: 'Add Subject', hi: 'विषय जोड़ें', hinglish: 'Add Subject' },
  'subjects.edit': { en: 'Edit Subject', hi: 'विषय संपादित करें', hinglish: 'Edit Subject' },
  'subjects.delete': { en: 'Delete Subject', hi: 'विषय हटाएं', hinglish: 'Delete Subject' },
  'subjects.manageChapters': { en: 'Manage Chapters', hi: 'अध्याय प्रबंधित करें', hinglish: 'Manage Chapters' },
  'subjects.noSubjects': { en: 'No subjects found', hi: 'कोई विषय नहीं मिला', hinglish: 'No subjects found' },
  
  // Chapters
  'chapters.title': { en: 'Chapters Management', hi: 'अध्याय प्रबंधन', hinglish: 'Chapters Management' },
  'chapters.add': { en: 'Add Chapter', hi: 'अध्याय जोड़ें', hinglish: 'Add Chapter' },
  'chapters.edit': { en: 'Edit Chapter', hi: 'अध्याय संपादित करें', hinglish: 'Edit Chapter' },
  'chapters.delete': { en: 'Delete Chapter', hi: 'अध्याय हटाएं', hinglish: 'Delete Chapter' },
  'chapters.manageTopics': { en: 'Manage Topics', hi: 'विषय प्रबंधित करें', hinglish: 'Manage Topics' },
  
  // Topics
  'topics.title': { en: 'Topics Management', hi: 'विषय प्रबंधन', hinglish: 'Topics Management' },
  'topics.add': { en: 'Add Topic', hi: 'विषय जोड़ें', hinglish: 'Add Topic' },
  'topics.edit': { en: 'Edit Topic', hi: 'विषय संपादित करें', hinglish: 'Edit Topic' },
  'topics.delete': { en: 'Delete Topic', hi: 'विषय हटाएं', hinglish: 'Delete Topic' },
  'topics.addContent': { en: 'Add Content', hi: 'सामग्री जोड़ें', hinglish: 'Add Content' },
  
  // Videos
  'videos.title': { en: 'Videos', hi: 'वीडियो', hinglish: 'Videos' },
  'videos.add': { en: 'Add Video', hi: 'वीडियो जोड़ें', hinglish: 'Add Video' },
  'videos.youtubeUrl': { en: 'YouTube URL', hi: 'यूट्यूब यूआरएल', hinglish: 'YouTube URL' },
  'videos.duration': { en: 'Duration (minutes)', hi: 'अवधि (मिनट)', hinglish: 'Duration (minutes)' },
  
  // PDFs
  'pdfs.title': { en: 'PDFs', hi: 'पीडीएफ', hinglish: 'PDFs' },
  'pdfs.add': { en: 'Add PDF', hi: 'पीडीएफ जोड़ें', hinglish: 'Add PDF' },
  'pdfs.upload': { en: 'Upload PDF File', hi: 'पीडीएफ फाइल अपलोड करें', hinglish: 'Upload PDF File' },
  'pdfs.uploading': { en: 'Uploading...', hi: 'अपलोड हो रहा है...', hinglish: 'Uploading...' },
  'pdfs.selected': { en: 'Selected', hi: 'चयनित', hinglish: 'Selected' },
  
  // Users
  'users.title': { en: 'User Management', hi: 'उपयोगकर्ता प्रबंधन', hinglish: 'User Management' },
  'users.students': { en: 'Students', hi: 'छात्र', hinglish: 'Students' },
  'users.coAdmins': { en: 'Co-Admins', hi: 'सह-प्रशासक', hinglish: 'Co-Admins' },
  'users.createCoAdmin': { en: 'Create Co-Admin', hi: 'सह-प्रशासक बनाएं', hinglish: 'Create Co-Admin' },
  'users.learningTime': { en: 'Learning Time', hi: 'सीखने का समय', hinglish: 'Learning Time' },
  'users.dateJoined': { en: 'Date Joined', hi: 'शामिल होने की तिथि', hinglish: 'Date Joined' },
  'users.permissions': { en: 'Permissions', hi: 'अनुमतियां', hinglish: 'Permissions' },
  
  // Permissions
  'permissions.manageSubjects': { en: 'Manage Subjects', hi: 'विषय प्रबंधित करें', hinglish: 'Manage Subjects' },
  'permissions.manageChapters': { en: 'Manage Chapters', hi: 'अध्याय प्रबंधित करें', hinglish: 'Manage Chapters' },
  'permissions.manageTopics': { en: 'Manage Topics', hi: 'विषय प्रबंधित करें', hinglish: 'Manage Topics' },
  'permissions.manageVideos': { en: 'Upload Videos', hi: 'वीडियो अपलोड करें', hinglish: 'Upload Videos' },
  'permissions.managePdfs': { en: 'Upload PDFs', hi: 'पीडीएफ अपलोड करें', hinglish: 'Upload PDFs' },
  'permissions.manageTests': { en: 'Create Tests', hi: 'टेस्ट बनाएं', hinglish: 'Create Tests' },
  'permissions.viewUsers': { en: 'View Student Data', hi: 'छात्र डेटा देखें', hinglish: 'View Student Data' },
  'permissions.viewDoubts': { en: 'View Doubts', hi: 'शंकाएं देखें', hinglish: 'View Doubts' },
  'permissions.answerDoubts': { en: 'Answer Doubts', hi: 'शंकाओं का उत्तर दें', hinglish: 'Answer Doubts' },
  
  // Messages
  'message.success': { en: 'Success', hi: 'सफलता', hinglish: 'Success' },
  'message.error': { en: 'Error', hi: 'त्रुटि', hinglish: 'Error' },
  'message.created': { en: 'Created successfully', hi: 'सफलतापूर्वक बनाया गया', hinglish: 'Created successfully' },
  'message.updated': { en: 'Updated successfully', hi: 'सफलतापूर्वक अपडेट किया गया', hinglish: 'Updated successfully' },
  'message.deleted': { en: 'Deleted successfully', hi: 'सफलतापूर्वक हटाया गया', hinglish: 'Deleted successfully' },
  'message.uploadSuccess': { en: 'Uploaded successfully', hi: 'सफलतापूर्वक अपलोड किया गया', hinglish: 'Uploaded successfully' },
  'message.uploadFailed': { en: 'Upload failed', hi: 'अपलोड विफल रहा', hinglish: 'Upload failed' },
  'message.selectFile': { en: 'Please select a file', hi: 'कृपया एक फ़ाइल चुनें', hinglish: 'Please select a file' },
  'message.invalidFileType': { en: 'Invalid file type', hi: 'अमान्य फ़ाइल प्रकार', hinglish: 'Invalid file type' },
  'message.fileTooLarge': { en: 'File is too large', hi: 'फ़ाइल बहुत बड़ी है', hinglish: 'File is too large' },
  
  // Login
  'login.title': { en: 'Login', hi: 'लॉगिन', hinglish: 'Login' },
  'login.student': { en: 'Student', hi: 'छात्र', hinglish: 'Student' },
  'login.admin': { en: 'Admin', hi: 'प्रशासक', hinglish: 'Admin' },
  'login.coAdmin': { en: 'Co-Admin', hi: 'सह-प्रशासक', hinglish: 'Co-Admin' },
  'login.enterName': { en: 'Enter your name', hi: 'अपना नाम दर्ज करें', hinglish: 'Enter your name' },
  'login.startLearning': { en: 'Start Learning', hi: 'सीखना शुरू करें', hinglish: 'Start Learning' },
  'login.signIn': { en: 'Sign In', hi: 'साइन इन करें', hinglish: 'Sign In' },
  'live.startLive': { en: 'Go Live', hi: 'लाइव शुरू करें', hinglish: 'Go Live' },
  'live.stopLive': { en: 'Stop Live', hi: 'लाइव रोकें', hinglish: 'Stop Live' },
  'live.broadcasting': { en: 'Broadcasting', hi: 'प्रसारण हो रहा है', hinglish: 'Broadcasting' },
  'live.viewerCount': { en: 'viewers', hi: 'दर्शक', hinglish: 'viewers' },
  'live.recording': { en: 'REC', hi: 'रिकॉर्डिंग', hinglish: 'REC' },
  'live.cameraError': { en: 'Failed to access camera', hi: 'कैमरा एक्सेस करने में विफल', hinglish: 'Failed to access camera' },
  'notification.liveNow': { en: 'Admin is Live Now! 🔴', hi: 'एडमिन अब लाइव है! 🔴', hinglish: 'Admin is Live Now! 🔴' },
  'notification.joinLive': { en: 'Join the live class now', hi: 'अभी लाइव क्लास में शामिल हों', hinglish: 'Join the live class now' },
  'users.coAdminCreated': { en: 'Co-Admin created successfully', hi: 'सह-प्रशासक सफलतापूर्वक बनाया गया', hinglish: 'Co-Admin created successfully' },
  'nav.hr': { en: 'HR & Salary', hi: 'एचआर और वेतन', hinglish: 'HR & Salary' },
};

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    // Get from localStorage or default to Hindi
    const saved = localStorage.getItem('language');
    return (saved === 'hi' || saved === 'en') ? saved : 'hi';
  });

  useEffect(() => {
    // Save to localStorage whenever language changes
    localStorage.setItem('language', language);
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
  };

  // Translation function
  const t = (key: string): string => {
    return translations[key]?.[language] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}

// Helper function to get bilingual text
export function getBilingualText(data: any, field: string, language: Language): string {
  if (!data) return '';
  
  // Check if field has bilingual data
  const fieldData = data[field];
  
  if (typeof fieldData === 'object' && fieldData !== null) {
    return fieldData[language] || fieldData.en || '';
  }
  
  // Fallback to plain text
  return fieldData || '';
}
