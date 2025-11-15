# Project Summary - UNRWA Document Scanner

## 🎯 Project Overview

A mobile-first web application for scanning UNRWA health documents and extracting patient information using OCR technology.

## ✅ Completed Features

### 1. Camera Capture System

- ✅ Real-time camera access with mobile device support
- ✅ Visual alignment guides (colored overlays) for precise field positioning
- ✅ Capture photo or upload existing image
- ✅ Mobile-optimized camera interface

### 2. OCR Text Extraction

- ✅ Tesseract.js integration for OCR processing
- ✅ Region-based extraction for specific fields:
  - NAME (Green guide)
  - ID# (Blue guide)
  - Individual Reg# (Purple guide)
  - Date of Birth (Orange guide)
- ✅ Automatic text cleaning and formatting

### 3. Data Entry & Management

- ✅ Review and edit extracted data before saving
- ✅ Manual input fields for corrections
- ✅ Auto-incrementing index for each entry
- ✅ Data table view showing all captured entries

### 4. Export Functionality

- ✅ Export to CSV format
- ✅ Automatic filename with timestamp
- ✅ Standard CSV structure compatible with Excel/Google Sheets

### 5. UI/UX

- ✅ Mobile-first responsive design
- ✅ Clean, intuitive interface
- ✅ Visual feedback during OCR processing
- ✅ Color-coded field alignment system
- ✅ Sticky header for navigation

## 📁 Project Structure

```
i2i-data-entry/
├── app/
│   ├── components/
│   │   ├── CameraCapture.tsx    # Camera & OCR logic
│   │   └── DataTable.tsx         # Data display table
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout with metadata
│   └── page.tsx                  # Main page component
├── public/                       # Static assets
├── package.json                  # Dependencies
├── README.md                     # Project documentation
└── USAGE_GUIDE.md               # User guide
```

## 🛠️ Technology Stack

- **Framework**: Next.js 16 (React 19)
- **Language**: TypeScript
- **OCR Engine**: Tesseract.js
- **Styling**: Tailwind CSS 4
- **Build Tool**: Turbopack

## 📦 Dependencies

```json
{
  "tesseract.js": "^5.x" // OCR processing
}
```

## 🚀 Running the Application

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Access at:
# - Local: http://localhost:3000
# - Mobile (same network): http://[your-ip]:3000
```

## 📱 Mobile Access

The app is running at:

- **Local**: http://localhost:3000
- **Network**: http://192.168.3.105:3000 (accessible from other devices on the same network)

## 🔍 Key Features Explained

### Alignment Guide System

The colored overlay guides help users position the document correctly:

- **Yellow Frame**: Overall document boundary
- **Green Box**: NAME field position
- **Blue Box**: ID# field position
- **Purple Box**: Individual Reg# field position
- **Orange Box**: Date of Birth field position

### OCR Region Detection

The app uses coordinate-based region extraction:

- Each field has specific coordinates (% of image dimensions)
- Regions are extracted and processed individually
- Improves accuracy by focusing on specific areas

### Data Flow

1. User captures/uploads image
2. Image regions are extracted based on predefined coordinates
3. Each region is processed through Tesseract.js
4. Text is cleaned and formatted
5. User reviews and edits data
6. Data is saved to in-memory array
7. Can be exported to CSV at any time

## 📊 CSV Export Format

```csv
Index,Name,ID#,Individual Reg#,Date of Birth
1,"ABD ALRAHMAN AHMAD ABD ALRAHMAN MUQBEL","421646811","2-07206872","08-Apr-2011"
```

## 🔧 Configuration

### OCR Settings

Located in `CameraCapture.tsx`:

- Language: English ('eng')
- Processing: Individual field regions
- Output: Raw text with cleaning

### Field Coordinates

Adjustable in the `regions` object in `processImage()` function:

```typescript
const regions = {
  name: { left: 0.15, top: 0.21, width: 0.7, height: 0.05 },
  idNumber: { left: 0.15, top: 0.265, width: 0.35, height: 0.04 },
  // ... etc
};
```

## 🎨 Styling

- Tailwind CSS for responsive design
- Mobile-first approach
- Touch-friendly button sizes (py-4 px-6)
- Clear visual hierarchy
- Accessible color contrast

## ⚠️ Important Notes

### Camera Access

- Requires user permission
- HTTPS required in production
- Fallback to file upload if camera unavailable

### Data Persistence

- Data stored in React state (in-memory)
- Cleared on page refresh
- Must export to CSV to save permanently

### Browser Support

- Modern browsers with ES6+ support
- Camera API support required
- Tested on Chrome, Safari, Edge

## 🔮 Potential Enhancements

Future improvements could include:

1. **Local Storage**: Persist data between sessions
2. **IndexedDB**: Store images with entries
3. **Server Integration**: API endpoints for data storage
4. **Batch Processing**: Scan multiple documents at once
5. **Field Validation**: Validate ID formats, dates, etc.
6. **Advanced OCR**: Custom trained models for better accuracy
7. **Edit Entries**: Modify saved entries in the table
8. **Delete Entries**: Remove incorrect entries
9. **Search/Filter**: Search through saved entries
10. **Print Labels**: Generate printable labels from data

## 🐛 Known Limitations

1. **OCR Accuracy**: Depends on image quality and alignment
2. **Handwriting**: OCR works best with printed text
3. **Memory Only**: Data not persisted across sessions
4. **No Authentication**: No user management system
5. **Single Document Type**: Designed for one specific form layout

## 📝 Testing Checklist

- [x] Camera access on mobile
- [x] Image capture functionality
- [x] File upload alternative
- [x] OCR text extraction
- [x] Manual data editing
- [x] Save functionality
- [x] Data table display
- [x] CSV export
- [x] Mobile responsive design
- [x] Visual alignment guides

## 🎓 Learning Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Tesseract.js Documentation](https://tesseract.projectnaptha.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

## 📞 Support

For issues or questions:

1. Check the USAGE_GUIDE.md
2. Review browser console for errors
3. Ensure camera permissions are granted
4. Verify HTTPS in production

---

**Status**: ✅ Application is running successfully at http://localhost:3000
