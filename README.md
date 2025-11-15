# UNRWA Document Scanner

A mobile-friendly web application for scanning and extracting data from UNRWA health documents using OCR (Optical Character Recognition).

## Features

- 📸 **Camera Capture**: Take photos directly from your mobile device
- 🎯 **Alignment Guides**: Visual guides help you align document fields for accurate OCR
- 🤖 **OCR Processing**: Automatic text extraction using Tesseract.js
- ✏️ **Manual Editing**: Review and edit extracted data before saving
- 💾 **CSV Export**: Export all captured data to a CSV file
- 📱 **Mobile Optimized**: Designed for mobile devices with responsive interface

## Extracted Fields

The application extracts the following information from UNRWA health documents:

1. **NAME** - Patient's full name
2. **ID#** - Patient ID number
3. **Individual Reg#** - Registration number
4. **Date of Birth** - Patient's date of birth

## How to Use

1. **Scan Document**

   - Click "📷 Scan New Document"
   - Allow camera access when prompted
   - Align the document within the yellow guide frame
   - Position colored field guides over the corresponding document fields:
     - Green = NAME
     - Blue = ID#
     - Purple = Individual Reg#
     - Orange = Date of Birth
   - Click "📸 Capture" or "📁 Upload" to use an existing photo

2. **Review & Edit**

   - The OCR will automatically extract text from the document
   - Review the extracted information in the form
   - Edit any fields that need correction
   - Click "✅ Save" to add the entry to your data table

3. **Export Data**
   - Once you have scanned documents, click "📥 Export CSV"
   - A CSV file will be downloaded with all entries

## Getting Started

First, install dependencies and run the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Technical Stack

- **Next.js 16** - React framework
- **TypeScript** - Type safety
- **Tesseract.js** - OCR engine for text extraction
- **Tailwind CSS** - Styling

## Browser Requirements

- Modern browser with camera access support
- HTTPS connection (required for camera access in production)
- Recommended: Chrome/Safari on mobile devices

## Notes

- The application stores data locally in memory during the session
- All captured data can be exported to CSV format
- OCR accuracy depends on image quality and document alignment
- For best results, ensure good lighting and minimal glare when capturing documents

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
