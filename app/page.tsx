"use client";

import { useState } from "react";
import CameraCapture from "./components/CameraCapture";
import DataTable from "./components/DataTable";

export interface DocumentData {
  id: number;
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
}

export default function Home() {
  const [capturedData, setCapturedData] = useState<DocumentData[]>([]);
  const [showCamera, setShowCamera] = useState(false);

  const handleDataExtracted = (data: Omit<DocumentData, "id">) => {
    const newEntry: DocumentData = {
      id: capturedData.length + 1,
      ...data,
    };
    setCapturedData([...capturedData, newEntry]);
    setShowCamera(false);
  };

  const handleExportCSV = () => {
    if (capturedData.length === 0) {
      alert("No data to export");
      return;
    }

    // Helper function to calculate age from DOB
    const calculateAge = (dob: string): number => {
      const parts = dob.split("-");
      if (parts.length !== 3) return 0;
      const [day, month, year] = parts.map(Number);
      const birthDate = new Date(year, month - 1, day);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return age;
    };

    // Helper function to get frame price
    const getFramePrice = (frame: string): number => {
      const prices: { [key: string]: number } = {
        airlight: 18,
        diverso: 16,
        swing: 17,
        polo: 15,
        sorbino: 13,
      };
      return prices[frame.toLowerCase()] || 0;
    };

    const headers = [
      "No.",
      "Name",
      "INV.",
      "ID. #",
      "Indv. RC. #",
      "DOB",
      "Age",
      "Health Centre",
      "Stud.",
      "Frame",
      "$",
      "Φ",
      "SPH (Lens 1)",
      "$",
      "SPH (Lens 2)",
      "$",
      "Total",
      "SR (Y/N)",
      "UN Cont.",
      "Ref. Cont.",
    ];

    const csvContent = [
      headers.join(","),
      ...capturedData.map((row) => {
        const age = calculateAge(row.dateOfBirth);
        const framePrice = getFramePrice(row.frame);
        const lens1Price = 7;
        const lens2Price = 7;
        const total = framePrice + lens1Price + lens2Price;
        const healthCentre = row.healthCenter === "Tulkarem HC" ? "TULKARM HC" : "NUR SHAMS HC";
        const student = row.isInSchool ? "Y" : "N";
        const sr = row.isSR ? "Y" : "N";

        return [
          row.id,
          `"${row.name}"`,
          "", // INV.
          `"${row.idNumber}"`,
          `"${row.individualReg}"`,
          `"${row.dateOfBirth}"`,
          age,
          `"${healthCentre}"`,
          student,
          `"${row.frame}"`,
          framePrice,
          70, // Φ
          `"${row.lens1}"`,
          lens1Price,
          `"${row.lens2}"`,
          lens2Price,
          total,
          sr,
          "", // UN Cont.
          "", // Ref. Cont.
        ].join(",");
      }),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `data-entry-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <header className="bg-blue-600 text-white p-4 shadow-md sticky top-0 z-10">
        <h1 className="text-xl font-bold text-center">
          UNRWA Document Scanner
        </h1>
      </header>

      <main className="container mx-auto px-4 py-6 max-w-4xl">
        {!showCamera ? (
          <>
            <div className="mb-6 flex gap-3">
              <button
                onClick={() => setShowCamera(true)}
                className="flex-1 bg-blue-600 text-white py-4 px-6 rounded-lg font-semibold text-lg shadow-md hover:bg-blue-700 active:bg-blue-800 transition-colors"
              >
                📷 Scan New Document
              </button>
              {capturedData.length > 0 && (
                <button
                  onClick={handleExportCSV}
                  className="flex-1 bg-green-600 text-white py-4 px-6 rounded-lg font-semibold text-lg shadow-md hover:bg-green-700 active:bg-green-800 transition-colors"
                >
                  📥 Export CSV
                </button>
              )}
            </div>

            <DataTable data={capturedData} />
          </>
        ) : (
          <CameraCapture
            onDataExtracted={handleDataExtracted}
            onCancel={() => setShowCamera(false)}
          />
        )}
      </main>
    </div>
  );
}
