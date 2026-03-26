# PDF अपलोड सुविधा - उपयोग गाइड

## ✅ नई सुविधा: सिस्टम से PDF अपलोड करें

### पहले क्या था?
- Admin को PDF का URL डालना पड़ता था
- External links पर निर्भरता
- कोई file validation नहीं

### अब क्या है?
- ✅ अपने कंप्यूटर से सीधे PDF अपलोड करें
- ✅ Automatic file validation (केवल PDF files)
- ✅ File size check (50MB तक)
- ✅ Upload progress bar
- ✅ Secure Supabase Storage में save होता है

---

## 🎯 कैसे उपयोग करें

### Step 1: Topic Management Page पर जाएं
```
Admin Dashboard → Subjects → Chapters → Topics
```

### Step 2: Topic Select करें
```
Left sidebar में कोई topic select करें
```

### Step 3: PDF Add करें
```
1. "+ Add Content" button click करें
2. "PDF" tab select करें
3. Form भरें:
   - शीर्षक: PDF का नाम
   - PDF फ़ाइल अपलोड करें: "Choose File" button click करें
   - विवरण: PDF के बारे में जानकारी
4. "PDF जोड़ें" button click करें
```

---

## 📋 Features

### 1. File Selection
```
- File input field with "Choose File" button
- Upload icon के साथ
- केवल .pdf files accept करता है
```

### 2. File Validation
```
✅ File Type Check:
   - केवल PDF files allowed
   - अन्य files reject हो जाती हैं
   - Error message: "कृपया केवल PDF फ़ाइलें अपलोड करें"

✅ File Size Check:
   - Maximum: 50MB
   - बड़ी files reject हो जाती हैं
   - Error message: "PDF फ़ाइल 50MB से छोटी होनी चाहिए"
```

### 3. Upload Progress
```
- Real-time progress bar
- Percentage display (0% to 100%)
- Upload stages:
  * 0%: Upload start
  * 50%: File uploaded to storage
  * 75%: Public URL generated
  * 100%: Database record created
```

### 4. Auto-fill Title
```
- जब file select होती है
- Automatically title field में file name आ जाता है
- Admin चाहें तो edit कर सकते हैं
```

### 5. File Information Display
```
Selected file के बारे में:
- File name
- File size (MB में)
Example: "चयनित: study-material.pdf (2.45 MB)"
```

---

## 🔒 Security Features

### Supabase Storage Bucket
```
Bucket Name: pdfs
Public: No (private bucket)
File Size Limit: 50MB
Allowed MIME Types: application/pdf only
```

### Access Policies
```
✅ Upload: केवल Admin और Co-Admin
✅ View: सभी authenticated users
✅ Delete: केवल Admin और Co-Admin
✅ Update: केवल Admin और Co-Admin
```

### File Naming
```
Format: {topic_id}_{timestamp}.pdf
Example: abc123_1737368400000.pdf

Benefits:
- Unique filenames (no conflicts)
- Topic से linked
- Timestamp for tracking
```

---

## 💾 Database Storage

### PDFs Table
```sql
- id: UUID
- topic_id: UUID (foreign key)
- title: TEXT
- file_url: TEXT (Supabase Storage URL)
- description: TEXT
- page_count: INTEGER
- is_enabled: BOOLEAN
- display_order: INTEGER
- created_at: TIMESTAMP
- uploaded_at: TIMESTAMP
```

### Storage Path
```
Supabase Storage → pdfs bucket → {filename}.pdf
```

---

## 🎨 UI Components

### Form Fields
```
1. शीर्षक (Title)
   - Text input
   - Required field
   - Placeholder: "PDF का शीर्षक दर्ज करें"

2. PDF फ़ाइल अपलोड करें (File Upload)
   - File input
   - Accept: .pdf, application/pdf
   - Upload icon
   - Required field

3. विवरण (Description)
   - Textarea
   - Optional field
   - Placeholder: "PDF का विवरण दर्ज करें"
```

### Buttons
```
1. रद्द करें (Cancel)
   - Closes dialog
   - Clears file selection
   - Resets progress
   - Disabled during upload

2. PDF जोड़ें (Add PDF)
   - Submits form
   - Disabled if no file selected
   - Disabled during upload
   - Shows "अपलोड हो रहा है..." during upload
```

### Progress Indicator
```
- Progress bar component
- Percentage text
- Only visible during upload
- Smooth animation
```

---

## 🐛 Error Handling

### Upload Errors
```
1. No File Selected
   Title: "त्रुटि"
   Description: "कृपया एक PDF फ़ाइल चुनें"

2. Invalid File Type
   Title: "अमान्य फ़ाइल प्रकार"
   Description: "कृपया केवल PDF फ़ाइलें अपलोड करें"

3. File Too Large
   Title: "फ़ाइल बहुत बड़ी है"
   Description: "PDF फ़ाइल 50MB से छोटी होनी चाहिए"

4. Upload Failed
   Title: "अपलोड विफल"
   Description: Error message from server
```

### Success Message
```
Title: "PDF सफलतापूर्वक अपलोड किया गया"
- Toast notification
- Auto-closes after 3 seconds
- Dialog closes automatically
- PDF list refreshes
```

---

## 🔄 Upload Process Flow

```
1. User selects PDF file
   ↓
2. Validate file type (must be PDF)
   ↓
3. Validate file size (max 50MB)
   ↓
4. Auto-fill title from filename
   ↓
5. User clicks "PDF जोड़ें"
   ↓
6. Generate unique filename
   ↓
7. Upload to Supabase Storage (0-50%)
   ↓
8. Get public URL (50-75%)
   ↓
9. Create database record (75-100%)
   ↓
10. Show success message
    ↓
11. Refresh PDF list
    ↓
12. Close dialog and reset form
```

---

## 📊 Technical Details

### File Upload Code
```typescript
// Generate unique filename
const fileExt = pdfFile.name.split('.').pop();
const fileName = `${selectedTopic.id}_${Date.now()}.${fileExt}`;

// Upload to Supabase Storage
const { data, error } = await supabase.storage
  .from('pdfs')
  .upload(fileName, pdfFile, {
    cacheControl: '3600',
    upsert: false
  });

// Get public URL
const { data: { publicUrl } } = supabase.storage
  .from('pdfs')
  .getPublicUrl(fileName);
```

### State Management
```typescript
const [pdfFile, setPdfFile] = useState<File | null>(null);
const [uploadProgress, setUploadProgress] = useState(0);
const [isUploading, setIsUploading] = useState(false);
```

---

## ✅ Testing Checklist

### Basic Upload
- [ ] File selection works
- [ ] Only PDF files accepted
- [ ] File size validation works
- [ ] Title auto-fills from filename
- [ ] Upload progress shows correctly
- [ ] Success message appears
- [ ] PDF appears in list

### Error Cases
- [ ] Non-PDF file rejected
- [ ] Large file (>50MB) rejected
- [ ] No file selected shows error
- [ ] Network error handled gracefully

### UI/UX
- [ ] Upload button disabled during upload
- [ ] Cancel button works
- [ ] Progress bar animates smoothly
- [ ] File info displays correctly
- [ ] Form resets after upload

---

## 🚀 Benefits

### For Admin
✅ आसान upload process
✅ कोई external links की जरूरत नहीं
✅ Automatic validation
✅ Progress tracking
✅ Secure storage

### For Students
✅ Fast PDF loading
✅ Reliable access
✅ No broken links
✅ Consistent experience

### For System
✅ Centralized storage
✅ Better security
✅ Easy backup
✅ Version control possible

---

**© 2026 TRIKUL ACADEMY - All Rights Reserved**
