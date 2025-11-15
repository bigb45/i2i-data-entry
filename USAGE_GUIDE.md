# Quick Start Guide

## Accessing the Application

1. Open your mobile browser and navigate to the development server URL

   - Local: `http://localhost:3000`
   - Or use the Network URL displayed in the terminal for access from other devices

2. For production deployment, you'll need HTTPS for camera access to work

## Using the Scanner

### Step 1: Scan Document

1. Tap **"📷 Scan New Document"**
2. Allow camera access when prompted
3. You'll see a camera view with colored overlay guides

### Step 2: Align Document

Position your document so that:

- The entire document fits within the **yellow frame**
- The **green box** covers the NAME field
- The **blue box** covers the ID# field
- The **purple box** covers the Individual Reg# field
- The **orange box** covers the Date of Birth field

### Step 3: Capture

- Tap **"📸 Capture"** to take a photo
- Or tap **"📁 Upload"** to select an existing photo from your device

### Step 4: Review & Edit

1. Wait for the OCR processing (usually 5-10 seconds)
2. Review the extracted information in the form fields
3. Edit any incorrect or missing information
4. Tap **"✅ Save"** to add the entry to your data table

### Step 5: Export Data

- Once you have multiple entries, tap **"📥 Export CSV"**
- The CSV file will be downloaded to your device
- The file includes all entries with index numbers

## Tips for Best Results

### Lighting

- Use good, even lighting
- Avoid direct sunlight or harsh shadows
- Avoid glare on the document

### Document Positioning

- Keep the document flat
- Fill the frame but don't cut off edges
- Align the colored guides with the corresponding fields
- Hold steady when capturing

### OCR Accuracy

- OCR works best with clear, printed text
- Handwritten text may not be recognized accurately
- Always review and correct the extracted data
- You can manually enter data if OCR fails

## Data Storage

- Data is stored locally in your browser session
- Refreshing the page will clear all data
- Export to CSV regularly to save your work
- The CSV file includes:
  - Index number
  - Name
  - ID Number
  - Individual Registration Number
  - Date of Birth

## Troubleshooting

### Camera Not Working

- Ensure you've granted camera permissions
- Try refreshing the page
- Use the "📁 Upload" option instead
- Check if you're using HTTPS in production

### OCR Not Accurate

- Retake the photo with better lighting
- Ensure the document is aligned properly
- Manually correct the extracted text
- Make sure the document is not blurry or distorted

### Can't Export CSV

- Ensure you have at least one saved entry
- Check your browser's download settings
- Try a different browser if issues persist

## File Format

The exported CSV file has the following structure:

```csv
Index,Name,ID#,Individual Reg#,Date of Birth
1,"ABD ALRAHMAN AHMAD ABD ALRAHMAN MUQBEL","421646811","2-07206872","08-Apr-2011"
2,"NEXT PATIENT NAME","123456789","1-12345678","01-Jan-2000"
```

This format can be opened in:

- Microsoft Excel
- Google Sheets
- Any spreadsheet application
- Text editors

## Browser Compatibility

**Recommended Browsers:**

- Chrome (Mobile & Desktop)
- Safari (Mobile & Desktop)
- Edge (Mobile & Desktop)

**Requirements:**

- Modern browser with ES6+ support
- Camera API support
- Local storage enabled
- JavaScript enabled
