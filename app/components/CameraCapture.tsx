"use client";

import { useState, useRef } from "react";
import Tesseract from "tesseract.js";

interface CameraCaptureProps {
  onDataExtracted: (data: {
    name: string;
    idNumber: string;
    individualReg: string;
    dateOfBirth: string;
    isSR: boolean;
    healthCenter: string;
    isInSchool: boolean;
    lens1: string;
    lens2: string;
    frame: string;
  }) => void;
  onCancel: () => void;
}

export default function CameraCapture({
  onDataExtracted,
  onCancel,
}: CameraCaptureProps) {
  const frameOptions = ["airlight", "diverso", "swing", "polo", "sorbino"];
  const getRandomFrame = () =>
    frameOptions[Math.floor(Math.random() * frameOptions.length)];

  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [extractedData, setExtractedData] = useState({
    name: "",
    idNumber: "",
    individualReg: "",
    dateOfBirth: "",
    isSR: false,
    healthCenter: "Tulkarem HC",
    isInSchool: true,
    lens1: "2/-2",
    lens2: "2/-2",
    frame: getRandomFrame(),
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const imageData = event.target?.result as string;
      setCapturedImage(imageData);
      processImage(imageData);
    };
    reader.readAsDataURL(file);
  };

  const preprocessImageForOCR = async (imageData: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = document.createElement("img");
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        if (!ctx) {
          resolve(imageData);
          return;
        }

        // Set canvas size
        canvas.width = img.width;
        canvas.height = img.height;

        // Draw original image
        ctx.drawImage(img, 0, 0);

        // Get image data
        const imageDataObj = ctx.getImageData(
          0,
          0,
          canvas.width,
          canvas.height,
        );
        const data = imageDataObj.data;

        // Convert to grayscale and increase contrast
        for (let i = 0; i < data.length; i += 4) {
          // Convert to grayscale
          const gray =
            0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];

          // Increase contrast (simple threshold)
          const threshold = 128;
          const value = gray > threshold ? 255 : 0;

          data[i] = value; // R
          data[i + 1] = value; // G
          data[i + 2] = value; // B
        }

        // Put processed image back
        ctx.putImageData(imageDataObj, 0, 0);

        // Return as data URL
        resolve(canvas.toDataURL("image/png"));
      };
      img.src = imageData;
    });
  };

  const processImage = async (imageData: string) => {
    setIsProcessing(true);

    try {
      // Preprocess image for better OCR results
      const preprocessedImage = await preprocessImageForOCR(imageData);

      // Perform OCR on the preprocessed image
      const { data } = await Tesseract.recognize(preprocessedImage, "eng", {
        logger: (m) => console.log(m),
      });

      console.log("Full OCR text:", data.text);

      // Extract fields by finding text after specific labels
      const fullText = data.text;
      const lines = fullText
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line);

      console.log("Lines:", lines);

      // Extract NAME - look for line with all caps name (typically before ID line)
      let nameValue = "";
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        // Look for line with "NAME" label
        if (line.match(/^NAME/i)) {
          let nameText = line.replace(/^NAME\s*/i, "").trim();
          if (!nameText && i + 1 < lines.length) {
            nameText = lines[i + 1];
          }
          nameValue = nameText
            .split(/\d/)[0]
            .replace(/[^A-Za-z\s]/g, "")
            .trim();
          break;
        }

        // Look for line that contains mostly uppercase letters (likely the name)
        // and appears before the ID line
        if (
          line.match(/^[A-Z\s]+$/) && // All uppercase letters and spaces
          line.length > 10 && // Reasonably long
          !line.match(/UNRWA|HEALTH|CENTRE|PART|ANNEX|EXAMINED|PATIENT/i) // Not a header
        ) {
          nameValue = line.trim();
          break;
        }
      }

      // Extract ID# - look for 9-digit number
      let idValue = "";
      const idMatch = fullText.match(/\b(\d{9})\b/);
      if (idMatch) {
        idValue = idMatch[1];
      }

      // Extract Individual Reg# - look for pattern like "2-07206872" (X-XXXXXXXX format)
      let regValue = "";
      const regMatch = fullText.match(/\b(\d-\d{8,9})\b/);
      if (regMatch) {
        regValue = regMatch[1];
      }

      // Extract Date of Birth - look for date patterns and normalize
      let dobValue = "";

      // Define multiple date patterns to catch various formats
      const dobPatterns = [
        // Day-Month-Year with month name: 08-Apr-2011, 1-Aug-2015, 08Apr2011
        {
          pattern: /\b(\d{1,2})[-\/]?([A-Za-z]{3,9})[-\/]?(\d{4})\b/,
          type: "dmy-name",
        },
        // Month-Day-Year with month name: Apr-08-2011, Aug-1-2015
        {
          pattern: /\b([A-Za-z]{3,9})[-\/]?(\d{1,2})[-\/]?(\d{4})\b/,
          type: "mdy-name",
        },
        // Day/Month/Year numeric: 08/04/2011, 01/08/2015, 1/8/2015
        {
          pattern: /\b(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})\b/,
          type: "dmy-numeric",
        },
        // Year-Month-Day: 2011-04-08, 2015-08-01
        { pattern: /\b(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})\b/, type: "ymd" },
      ];

      // Month name to number mapping
      const monthMap: Record<string, string> = {
        jan: "01",
        january: "01",
        feb: "02",
        february: "02",
        mar: "03",
        march: "03",
        apr: "04",
        april: "04",
        may: "05",
        jun: "06",
        june: "06",
        jul: "07",
        july: "07",
        aug: "08",
        august: "08",
        sep: "09",
        sept: "09",
        september: "09",
        oct: "10",
        october: "10",
        nov: "11",
        november: "11",
        dec: "12",
        december: "12",
      };

      // Try each pattern
      for (const { pattern, type } of dobPatterns) {
        const match = fullText.match(pattern);
        if (match) {
          let day = "",
            month = "",
            year = "";

          if (type === "dmy-name") {
            // 08-Apr-2011 or 1-Aug-2015
            day = match[1].padStart(2, "0");
            month = monthMap[match[2].toLowerCase()] || match[2];
            year = match[3];
            dobValue = `${day}-${month}-${year}`;
          } else if (type === "mdy-name") {
            // Apr-08-2011
            month = monthMap[match[1].toLowerCase()] || match[1];
            day = match[2].padStart(2, "0");
            year = match[3];
            dobValue = `${day}-${month}-${year}`;
          } else if (type === "dmy-numeric") {
            // 01/08/2015 (ambiguous: could be DD/MM or MM/DD)
            // Assume DD/MM format (more common internationally)
            day = match[1].padStart(2, "0");
            month = match[2].padStart(2, "0");
            year = match[3];
            dobValue = `${day}-${month}-${year}`;
          } else if (type === "ymd") {
            // 2011-04-08
            year = match[1];
            month = match[2].padStart(2, "0");
            day = match[3].padStart(2, "0");
            dobValue = `${day}-${month}-${year}`;
          }

          if (dobValue) break;
          break;
        }
      }

      console.log("Extracted values:", {
        nameValue,
        idValue,
        regValue,
        dobValue,
      });

      // Set extracted data with cleaned values
      setExtractedData({
        ...extractedData,
        name: nameValue || "",
        idNumber: idValue || "",
        individualReg: regValue || "",
        dateOfBirth: dobValue || "",
      });
    } catch (error) {
      console.error("OCR Error:", error);
      alert("Error processing image. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setExtractedData({
      name: "",
      idNumber: "",
      individualReg: "",
      dateOfBirth: "",
      isSR: false,
      healthCenter: "Tulkarem HC",
      isInSchool: true,
      lens1: "2/-2",
      lens2: "2/-2",
      frame: getRandomFrame(),
    });
  };

  const handleSave = () => {
    if (!extractedData.name && !extractedData.idNumber) {
      alert("Please ensure at least Name and ID# are filled");
      return;
    }
    onDataExtracted(extractedData);
  };

  const handleDateInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, ""); // Remove all non-digits

    // Auto-format as DD-MM-YYYY
    if (value.length <= 2) {
      // Just day
      value = value;
    } else if (value.length <= 4) {
      // Day and month
      value = value.slice(0, 2) + "-" + value.slice(2);
    } else {
      // Day, month, and year
      value =
        value.slice(0, 2) + "-" + value.slice(2, 4) + "-" + value.slice(4, 8);
    }

    setExtractedData({
      ...extractedData,
      dateOfBirth: value,
    });
  };

  const calculateAge = (dateOfBirth: string): number | null => {
    if (!dateOfBirth || dateOfBirth.length !== 10) return null;

    const parts = dateOfBirth.split("-");
    if (parts.length !== 3) return null;

    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // JS months are 0-indexed
    const year = parseInt(parts[2], 10);

    if (isNaN(day) || isNaN(month) || isNaN(year)) return null;

    const birthDate = new Date(year, month, day);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age >= 0 ? age : null;
  };

  return (
    <div className="space-y-4">
      {!capturedImage ? (
        <>
          {/* Camera Permission Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="font-semibold text-blue-900 mb-2">
              📷 Take a Photo of the Document
            </h3>
            <p className="text-sm text-blue-800 mb-2">
              Use the <strong>Camera</strong> button to take a photo directly,
              or <strong>Upload</strong> an existing image.
            </p>
            <p className="text-xs text-blue-600">
              The camera will open automatically when you tap the button.
            </p>
          </div>

          {/* Instruction with alignment guide preview */}
          <div className="bg-gray-50 border border-gray-300 rounded-lg p-4">
            <h4 className="font-semibold text-gray-800 mb-2">
              📋 How to align the document:
            </h4>
            <ul className="text-sm text-gray-700 space-y-1 list-disc list-inside">
              <li>Position the NAME field at the top</li>
              <li>Ensure the ID# and Individual Reg# are visible</li>
              <li>Include the Date of Birth field</li>
              <li>Keep good lighting and avoid shadows</li>
            </ul>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => cameraInputRef.current?.click()}
              className="flex-1 bg-green-600 text-white py-4 px-6 rounded-lg font-semibold text-lg shadow-md hover:bg-green-700 active:bg-green-800 transition-colors"
            >
              📸 Camera
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 bg-gray-600 text-white py-4 px-6 rounded-lg font-semibold text-lg shadow-md hover:bg-gray-700 active:bg-gray-800 transition-colors"
            >
              📁 Upload
            </button>
          </div>

          <button
            onClick={onCancel}
            className="w-full bg-red-500 text-white py-3 px-6 rounded-lg font-semibold hover:bg-red-600 active:bg-red-700 transition-colors"
          >
            Cancel
          </button>

          {/* Camera input with capture attribute */}
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleImageCapture}
            className="hidden"
          />

          {/* Regular file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageCapture}
            className="hidden"
          />
        </>
      ) : (
        <>
          <div className="bg-white rounded-lg shadow-md overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={capturedImage}
              alt="Captured document"
              className="w-full"
            />
          </div>

          {isProcessing ? (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-blue-800 font-semibold">Processing image...</p>
              <p className="text-blue-600 text-sm mt-2">
                Extracting text using OCR
              </p>
            </div>
          ) : (
            <>
              <div className="bg-white rounded-lg shadow-md p-4 space-y-4">
                <h3 className="text-lg font-bold text-gray-800 mb-3">
                  Extracted Information
                </h3>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Name
                  </label>
                  <input
                    type="text"
                    value={extractedData.name}
                    onChange={(e) =>
                      setExtractedData({
                        ...extractedData,
                        name: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    ID Number
                  </label>
                  <input
                    type="text"
                    value={extractedData.idNumber}
                    onChange={(e) =>
                      setExtractedData({
                        ...extractedData,
                        idNumber: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter ID number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Individual Reg #
                  </label>
                  <input
                    type="text"
                    value={extractedData.individualReg}
                    onChange={(e) =>
                      setExtractedData({
                        ...extractedData,
                        individualReg: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Enter registration number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">
                    Date of Birth
                  </label>
                  <input
                    type="text"
                    value={extractedData.dateOfBirth}
                    onChange={handleDateInput}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="DD-MM-YYYY (just type numbers)"
                    maxLength={10}
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Just type 8 digits, formatting is automatic (e.g., type
                    08042011 → 08-04-2011)
                  </p>
                  {extractedData.dateOfBirth && (
                    <p className="text-sm font-semibold text-blue-600 mt-2">
                      Age:{" "}
                      {calculateAge(extractedData.dateOfBirth) !== null
                        ? `${calculateAge(extractedData.dateOfBirth)} years`
                        : "Invalid date"}
                    </p>
                  )}
                </div>

                {/* Health Center Selection */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Health Center
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        value="Tulkarem HC"
                        checked={extractedData.healthCenter === "Tulkarem HC"}
                        onChange={(e) =>
                          setExtractedData({
                            ...extractedData,
                            healthCenter: e.target.value,
                          })
                        }
                        className="w-5 h-5 text-blue-600 focus:ring-2 focus:ring-blue-500"
                      />
                      <span className="text-gray-700">Tulkarem HC</span>
                    </label>
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="radio"
                        value="Nur Shams HC"
                        checked={extractedData.healthCenter === "Nur Shams HC"}
                        onChange={(e) =>
                          setExtractedData({
                            ...extractedData,
                            healthCenter: e.target.value,
                          })
                        }
                        className="w-5 h-5 text-blue-600 focus:ring-2 focus:ring-blue-500"
                      />
                      <span className="text-gray-700">Nur Shams HC</span>
                    </label>
                  </div>
                </div>

                {/* Lens Degrees Selection */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Lens Degrees
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">
                        Lens 1
                      </label>
                      <select
                        value={extractedData.lens1}
                        onChange={(e) =>
                          setExtractedData({
                            ...extractedData,
                            lens1: e.target.value,
                          })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                      >
                        <option value="2/-2">2/-2</option>
                        <option value="4/-2">4/-2</option>
                        <option value="2/-3">2/-3</option>
                        <option value="4/-3">4/-3</option>
                        <option value="10/-4">10/-4</option>
                        <option value="10/-3">10/-3</option>
                        <option value="10/-2">10/-2</option>
                        <option value="2/-4">2/-4</option>
                        <option value="6/-4">6/-4</option>
                        <option value="6/-3">6/-3</option>
                        <option value="6/-2">6/-2</option>
                        <option value="4/-4">4/-4</option>
                        <option value="8/-4">8/-4</option>
                        <option value="8/-3">8/-3</option>
                        <option value="8/-2">8/-2</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">
                        Lens 2
                      </label>
                      <select
                        value={extractedData.lens2}
                        onChange={(e) =>
                          setExtractedData({
                            ...extractedData,
                            lens2: e.target.value,
                          })
                        }
                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                      >
                        <option value="2/-2">2/-2</option>
                        <option value="4/-2">4/-2</option>
                        <option value="2/-3">2/-3</option>
                        <option value="4/-3">4/-3</option>
                        <option value="10/-4">10/-4</option>
                        <option value="10/-3">10/-3</option>
                        <option value="10/-2">10/-2</option>
                        <option value="2/-4">2/-4</option>
                        <option value="6/-4">6/-4</option>
                        <option value="6/-3">6/-3</option>
                        <option value="6/-2">6/-2</option>
                        <option value="4/-4">4/-4</option>
                        <option value="8/-4">8/-4</option>
                        <option value="8/-3">8/-3</option>
                        <option value="8/-2">8/-2</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* SR Checkbox */}
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <input
                    type="checkbox"
                    id="isSR"
                    checked={extractedData.isSR}
                    onChange={(e) =>
                      setExtractedData({
                        ...extractedData,
                        isSR: e.target.checked,
                      })
                    }
                    className="w-5 h-5 text-blue-600 focus:ring-2 focus:ring-blue-500 rounded"
                  />
                  <label
                    htmlFor="isSR"
                    className="text-sm font-semibold text-gray-700 cursor-pointer"
                  >
                    Patient is SR (Special Registration)
                  </label>
                </div>

                {/* In School Checkbox */}
                <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
                  <input
                    type="checkbox"
                    id="isInSchool"
                    checked={extractedData.isInSchool}
                    onChange={(e) =>
                      setExtractedData({
                        ...extractedData,
                        isInSchool: e.target.checked,
                      })
                    }
                    className="w-5 h-5 text-blue-600 focus:ring-2 focus:ring-blue-500 rounded"
                  />
                  <label
                    htmlFor="isInSchool"
                    className="text-sm font-semibold text-gray-700 cursor-pointer"
                  >
                    Patient is in school
                  </label>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleRetake}
                  className="flex-1 bg-gray-600 text-white py-4 px-6 rounded-lg font-semibold text-lg shadow-md hover:bg-gray-700 active:bg-gray-800 transition-colors"
                >
                  🔄 Retake
                </button>
                <button
                  onClick={handleSave}
                  className="flex-1 bg-green-600 text-white py-4 px-6 rounded-lg font-semibold text-lg shadow-md hover:bg-green-700 active:bg-green-800 transition-colors"
                >
                  ✅ Save
                </button>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
