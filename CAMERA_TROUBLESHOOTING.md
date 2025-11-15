# Camera Access Troubleshooting Guide

## Common Issues and Solutions

### 1. **Browser Permission Denied**

#### Chrome/Edge (Desktop)

1. Click the camera icon in the address bar (or the lock icon)
2. Find "Camera" in the permissions list
3. Change from "Block" to "Allow"
4. Refresh the page

#### Safari (Desktop)

1. Go to Safari → Settings/Preferences
2. Click "Websites" tab
3. Select "Camera" from the left sidebar
4. Find `localhost` and set to "Allow"
5. Refresh the page

#### Firefox (Desktop)

1. Click the camera icon with a red line through it in the address bar
2. Click "Remove blocking"
3. Refresh the page and allow when prompted

#### Mobile Browsers

1. Go to your browser settings
2. Find site permissions or content settings
3. Locate the app URL
4. Enable camera access
5. Refresh the page

### 2. **macOS System Permissions**

On macOS, you also need to grant camera access to your browser at the system level:

1. Open **System Settings** (or System Preferences)
2. Click **Privacy & Security**
3. Click **Camera** in the left sidebar
4. Make sure your browser (Chrome, Safari, Firefox, etc.) is **checked**
5. If your browser isn't in the list, it may appear after the first permission request
6. Restart your browser after enabling

### 3. **Localhost vs Network Access**

- **Localhost (`http://localhost:3000`)**: Camera usually works without HTTPS
- **Network IP (`http://192.168.x.x:3000`)**: May require HTTPS for camera access

### 4. **HTTPS Setup for Network Access**

If accessing from another device on your network, you may need HTTPS:

```bash
# Install mkcert (one-time setup)
brew install mkcert
mkcert -install

# Create certificates
mkcert localhost 192.168.3.105

# Update next.config.ts to use HTTPS in dev mode
```

### 5. **Testing Camera Access**

Try this in your browser console to test camera directly:

```javascript
navigator.mediaDevices
  .getUserMedia({ video: true })
  .then((stream) => {
    console.log("Camera access granted!");
    stream.getTracks().forEach((track) => track.stop());
  })
  .catch((error) => {
    console.error("Camera access error:", error);
  });
```

### 6. **Check Camera Availability**

```javascript
navigator.mediaDevices.enumerateDevices().then((devices) => {
  const cameras = devices.filter((d) => d.kind === "videoinput");
  console.log("Available cameras:", cameras);
});
```

## Error Messages Explained

### "NotAllowedError" or "PermissionDeniedError"

- **Cause**: User denied permission or browser blocked access
- **Solution**: Follow steps in section 1 & 2 above

### "NotFoundError" or "DevicesNotFoundError"

- **Cause**: No camera detected on device
- **Solution**: Check if your device has a camera, try external webcam

### "NotReadableError" or "TrackStartError"

- **Cause**: Camera is being used by another application
- **Solution**: Close other apps using the camera (Zoom, Teams, etc.)

### "OverconstrainedError"

- **Cause**: Camera doesn't support requested resolution
- **Solution**: App will automatically retry with lower settings

### "NotSupportedError"

- **Cause**: Browser doesn't support camera API or not using HTTPS
- **Solution**: Update browser or enable HTTPS

## Quick Checklist

- [ ] Browser has camera permission enabled
- [ ] macOS/OS has granted camera access to browser
- [ ] No other app is using the camera
- [ ] Using supported browser (Chrome, Safari, Firefox, Edge)
- [ ] On localhost or using HTTPS for remote access
- [ ] Camera is physically connected and working
- [ ] Browser is up to date

## Alternative: File Upload

If camera access continues to fail, you can:

1. Click the **"📁 Upload"** button instead
2. Take a photo with your phone's camera app
3. Select the photo from your gallery
4. The OCR will work the same way

## Still Having Issues?

1. Try a different browser
2. Restart your browser completely
3. Restart your computer
4. Check browser console for detailed error messages (F12 → Console tab)
5. Try the file upload method as an alternative

## Supported Browsers

✅ **Fully Supported:**

- Chrome 53+
- Safari 11+
- Firefox 36+
- Edge 79+

⚠️ **Limited Support:**

- Older browsers may require HTTPS even on localhost
- Some mobile browsers may have restrictions

❌ **Not Supported:**

- Internet Explorer
- Very old browser versions
