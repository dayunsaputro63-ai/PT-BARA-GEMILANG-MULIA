// API client for communicating with Google Apps Script Web App database via Express Proxy

export interface GasReportData {
  id?: string;
  driverName: string;
  sppgName: string;
  sppgAddress: string;
  meterNumber: string;
  fullKirim: number;
  kosongAmbil: number;
  loading: number;
  fullSisa: number;
  totalDapur: number;
  fotoMeteran?: string | null;
  fotoSuratJalan?: string | null;
}

export interface VehicleInspectionData {
  id?: string;
  driverName: string;
  plateNumber: string;
  kmAwal: number;
  bbmAwal: string;
  kmAkhir: number;
  bbmAkhir: string;
  cekRem: "Aman" | "Bermasalah";
  cekBan: "Aman" | "Bermasalah";
  cekLampu: "Aman" | "Bermasalah";
  cekCairan: "Aman" | "Bermasalah";
  cekAksesoris: "Aman" | "Bermasalah";
  cekDarurat: "Aman" | "Bermasalah";
  catatanMasalah: string;
  mesinAwal: string;
  fisikAwal: string;
  mesinAkhir: string;
  fisikAkhir: string;
}

async function fetchFromProxy(payload: any) {
  try {
    const response = await fetch("/api/proxy", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error("API call failed:", error);
    throw error;
  }
}

export const dbApi = {
  // Gas Report APIs
  async processGasDelivery(data: GasReportData) {
    return fetchFromProxy({
      action: "processGasDelivery",
      ...data
    });
  },

  async updateGasReport(id: string, data: GasReportData) {
    return fetchFromProxy({
      action: "updateGasReport",
      id,
      ...data
    });
  },

  async getRecentGasReports(): Promise<any[]> {
    const res = await fetchFromProxy({
      action: "getRecentGasReports"
    });
    // Ensure we always return an array
    if (Array.isArray(res)) return res;
    if (res && Array.isArray(res.data)) return res.data;
    return [];
  },

  // Vehicle Inspection APIs
  async processVehicleInspection(data: VehicleInspectionData) {
    return fetchFromProxy({
      action: "processVehicleInspection",
      ...data
    });
  },

  async updateInspectionReport(id: string, data: VehicleInspectionData) {
    return fetchFromProxy({
      action: "updateInspectionReport",
      id,
      ...data
    });
  },

  async getRecentInspectionReports(): Promise<any[]> {
    const res = await fetchFromProxy({
      action: "getRecentInspectionReports"
    });
    if (Array.isArray(res)) return res;
    if (res && Array.isArray(res.data)) return res.data;
    return [];
  }
};
