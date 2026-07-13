import React, { useState, useEffect, useMemo } from 'react';
import { 
  ArrowLeft, 
  Car, 
  FileText, 
  History, 
  Gauge, 
  Fuel, 
  Check, 
  AlertTriangle, 
  Upload, 
  Camera, 
  Image as ImageIcon, 
  RotateCw, 
  User, 
  MapPin, 
  Activity, 
  FileCheck, 
  Wrench, 
  ShieldAlert, 
  X, 
  Plus, 
  Edit3, 
  Info,
  Building,
  Navigation,
  Compass,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { dbApi, GasReportData, VehicleInspectionData } from './lib/api';

export default function App() {
  // Navigation state
  const [currentView, setCurrentView] = useState<'dashboard' | 'gas-form' | 'vehicle-form' | 'history'>('dashboard');
  const [historyTab, setHistoryTab] = useState<'gas' | 'vehicle'>('gas');
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('Memproses Data...');

  // Success & Error notifications
  const [gasNotification, setGasNotification] = useState<{ type: 'success' | 'error' | 'warning', message: string } | null>(null);
  const [vehicleNotification, setVehicleNotification] = useState<{ type: 'success' | 'error' | 'warning', message: string } | null>(null);

  // Quick select pills data
  const driverPills = ["Budi Santoso", "Andi Wijaya", "Hendra Pratama", "Doni Setiawan"];
  const sppgPills = [
    { name: "Malang Utama", addr: "Klojen" },
    { name: "Sidoarjo Indah", addr: "Sidoarjo" },
    { name: "Surabaya Hub", addr: "Rungkut" },
    { name: "Pasuruan Jaya", addr: "Gempol" }
  ];
  const platePills = ["N 8153 BG", "N 8245 AA", "N 8104 BG", "L 9021 CG"];

  // ================= STATE FOR GAS FORM =================
  const [gasEditId, setGasEditId] = useState<string | null>(null);
  const [gasForm, setGasForm] = useState({
    driverName: '',
    sppgName: '',
    sppgAddress: '',
    meterNumber: '',
    fullKirim: 0,
    kosongAmbil: 0,
    loading: 0,
    fullSisa: 0
  });
  const [fotoMeteran, setFotoMeteran] = useState<string | null>(null);
  const [fotoSuratJalan, setFotoSuratJalan] = useState<string | null>(null);

  // Live total dapur calculation: Kirim + Loading + Sisa Full
  const totalDapur = useMemo(() => {
    return Number(gasForm.fullKirim) + Number(gasForm.loading) + Number(gasForm.fullSisa);
  }, [gasForm.fullKirim, gasForm.loading, gasForm.fullSisa]);

  // ================= STATE FOR VEHICLE INSPECTION FORM =================
  const [vehicleEditId, setVehicleEditId] = useState<string | null>(null);
  const [vehicleForm, setVehicleForm] = useState({
    driverName: '',
    plateNumber: '',
    kmAwal: 0,
    bbmAwal: '1/2',
    kmAkhir: 0,
    bbmAkhir: '1/2',
    cekRem: 'Aman' as 'Aman' | 'Bermasalah',
    cekBan: 'Aman' as 'Aman' | 'Bermasalah',
    cekLampu: 'Aman' as 'Aman' | 'Bermasalah',
    cekCairan: 'Aman' as 'Aman' | 'Bermasalah',
    cekAksesoris: 'Aman' as 'Aman' | 'Bermasalah',
    cekDarurat: 'Aman' as 'Aman' | 'Bermasalah',
    catatanMasalah: '',
    mesinAwal: 'NORMAL',
    fisikAwal: 'MULUS',
    mesinAkhir: 'NORMAL',
    fisikAkhir: 'MULUS'
  });

  // Calculate Jarak Tempuh
  const jarakTempuh = useMemo(() => {
    const diff = Number(vehicleForm.kmAkhir) - Number(vehicleForm.kmAwal);
    return isNaN(diff) ? 0 : diff;
  }, [vehicleForm.kmAwal, vehicleForm.kmAkhir]);

  // Determine if any vehicle item is marked "Bermasalah" to trigger URGENT response
  const hasVehicleDefect = useMemo(() => {
    return (
      vehicleForm.cekRem === 'Bermasalah' ||
      vehicleForm.cekBan === 'Bermasalah' ||
      vehicleForm.cekLampu === 'Bermasalah' ||
      vehicleForm.cekCairan === 'Bermasalah' ||
      vehicleForm.cekAksesoris === 'Bermasalah' ||
      vehicleForm.cekDarurat === 'Bermasalah'
    );
  }, [
    vehicleForm.cekRem,
    vehicleForm.cekBan,
    vehicleForm.cekLampu,
    vehicleForm.cekCairan,
    vehicleForm.cekAksesoris,
    vehicleForm.cekDarurat
  ]);

  // ================= HISTORY DATA STATE =================
  const [gasHistory, setGasHistory] = useState<any[]>([]);
  const [vehicleHistory, setVehicleHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Load history based on active tab
  const fetchHistory = async () => {
    setLoadingHistory(true);
    try {
      if (historyTab === 'gas') {
        const data = await dbApi.getRecentGasReports();
        setGasHistory(data);
      } else {
        const data = await dbApi.getRecentInspectionReports();
        setVehicleHistory(data);
      }
    } catch (e) {
      console.error("Gagal menarik data riwayat", e);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (currentView === 'history') {
      fetchHistory();
    }
  }, [currentView, historyTab]);

  // Handle local file read to Base64
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'meteran' | 'surat') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          if (field === 'meteran') {
            setFotoMeteran(event.target.result as string);
          } else {
            setFotoSuratJalan(event.target.result as string);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Clear Image helper
  const clearImage = (field: 'meteran' | 'surat') => {
    if (field === 'meteran') setFotoMeteran(null);
    else setFotoSuratJalan(null);
  };

  // Handle Gas Form Submit
  const handleGasSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingText(gasEditId ? 'Menyimpan Perubahan Laporan...' : 'Mengunggah Laporan Pengiriman...');
    setLoading(true);

    const payload: GasReportData = {
      driverName: gasForm.driverName,
      sppgName: gasForm.sppgName,
      sppgAddress: gasForm.sppgAddress,
      meterNumber: gasForm.meterNumber,
      fullKirim: Number(gasForm.fullKirim),
      kosongAmbil: Number(gasForm.kosongAmbil),
      loading: Number(gasForm.loading),
      fullSisa: Number(gasForm.fullSisa),
      totalDapur: totalDapur,
      fotoMeteran: fotoMeteran,
      fotoSuratJalan: fotoSuratJalan
    };

    try {
      if (gasEditId) {
        await dbApi.updateGasReport(gasEditId, payload);
        setGasNotification({ type: 'success', message: 'Perubahan Data Pengiriman Berhasil Disimpan!' });
        resetGasForm();
        setTimeout(() => {
          setHistoryTab('gas');
          setCurrentView('history');
          setGasNotification(null);
        }, 1500);
      } else {
        const response: any = await dbApi.processGasDelivery(payload);
        if (response?.status === "success" || response?.message?.toLowerCase().includes("sukses") || response?.message?.toLowerCase().includes("berhasil")) {
          setGasNotification({ type: 'success', message: response.message || 'Laporan Pengiriman Berhasil Dikirim ke Spreadsheet!' });
          resetGasForm();
          setTimeout(() => {
            setHistoryTab('gas');
            setCurrentView('history');
            setGasNotification(null);
          }, 2000);
        } else {
          setGasNotification({ type: 'error', message: response?.message || 'Gagal menyimpan data.' });
        }
      }
    } catch (err: any) {
      setGasNotification({ type: 'error', message: `Gagal mengirim data: ${err.message || err}` });
    } finally {
      setLoading(false);
    }
  };

  const resetGasForm = () => {
    setGasForm({
      driverName: '',
      sppgName: '',
      sppgAddress: '',
      meterNumber: '',
      fullKirim: 0,
      kosongAmbil: 0,
      loading: 0,
      fullSisa: 0
    });
    setFotoMeteran(null);
    setFotoSuratJalan(null);
    setGasEditId(null);
  };

  // Handle Vehicle Form Submit
  const handleVehicleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (jarakTempuh < 0) {
      setVehicleNotification({ type: 'warning', message: 'KM Akhir tidak boleh kurang dari KM Awal!' });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setLoadingText(vehicleEditId ? 'Menyimpan Perubahan Inspeksi...' : 'Mengunggah Laporan Inspeksi...');
    setLoading(true);

    const payload: VehicleInspectionData = {
      driverName: vehicleForm.driverName,
      plateNumber: vehicleForm.plateNumber,
      kmAwal: Number(vehicleForm.kmAwal),
      bbmAwal: vehicleForm.bbmAwal,
      kmAkhir: Number(vehicleForm.kmAkhir),
      bbmAkhir: vehicleForm.bbmAkhir,
      cekRem: vehicleForm.cekRem,
      cekBan: vehicleForm.cekBan,
      cekLampu: vehicleForm.cekLampu,
      cekCairan: vehicleForm.cekCairan,
      cekAksesoris: vehicleForm.cekAksesoris,
      cekDarurat: vehicleForm.cekDarurat,
      catatanMasalah: vehicleForm.catatanMasalah,
      mesinAwal: vehicleForm.mesinAwal,
      fisikAwal: vehicleForm.fisikAwal,
      mesinAkhir: vehicleForm.mesinAkhir,
      fisikAkhir: vehicleForm.fisikAkhir
    };

    try {
      if (vehicleEditId) {
        await dbApi.updateInspectionReport(vehicleEditId, payload);
        setVehicleNotification({ type: 'success', message: 'Laporan Inspeksi Berhasil Diperbarui!' });
        resetVehicleForm();
        setTimeout(() => {
          setHistoryTab('vehicle');
          setCurrentView('history');
          setVehicleNotification(null);
        }, 1500);
      } else {
        const response: any = await dbApi.processVehicleInspection(payload);
        if (response?.status === "success" || response?.message?.toLowerCase().includes("sukses") || response?.message?.toLowerCase().includes("berhasil")) {
          setVehicleNotification({ type: 'success', message: response.message || 'Laporan Inspeksi Kendaraan Berhasil Terkirim!' });
          resetVehicleForm();
          setTimeout(() => {
            setHistoryTab('vehicle');
            setCurrentView('history');
            setVehicleNotification(null);
          }, 2000);
        } else {
          setVehicleNotification({ type: 'error', message: response?.message || 'Gagal menyimpan data.' });
        }
      }
    } catch (err: any) {
      setVehicleNotification({ type: 'error', message: `Gagal mengirim data: ${err.message || err}` });
    } finally {
      setLoading(false);
    }
  };

  const resetVehicleForm = () => {
    setVehicleForm({
      driverName: '',
      plateNumber: '',
      kmAwal: 0,
      bbmAwal: '1/2',
      kmAkhir: 0,
      bbmAkhir: '1/2',
      cekRem: 'Aman',
      cekBan: 'Aman',
      cekLampu: 'Aman',
      cekCairan: 'Aman',
      cekAksesoris: 'Aman',
      cekDarurat: 'Aman',
      catatanMasalah: '',
      mesinAwal: 'NORMAL',
      fisikAwal: 'MULUS',
      mesinAkhir: 'NORMAL',
      fisikAkhir: 'MULUS'
    });
    setVehicleEditId(null);
  };

  // Load selected gas item back for editing
  const loadGasEdit = (item: any) => {
    setGasEditId(item['ID Laporan'] || item['id'] || '');
    setGasForm({
      driverName: item['Nama Driver'] || '',
      sppgName: item['Nama SPPG'] || '',
      sppgAddress: item['Alamat SPPG'] || '',
      meterNumber: item['Nomor Meter'] || '',
      fullKirim: Number(item['Full Kirim'] || 0),
      kosongAmbil: Number(item['Kosong Ambil'] || 0),
      loading: Number(item['Loading'] || 0),
      fullSisa: Number(item['Sisa Full'] || 0)
    });
    // Set placeholder image or keep empty as it is optional during edits
    setFotoMeteran(null);
    setFotoSuratJalan(null);

    setGasNotification({
      type: 'warning',
      message: `Mode Edit Aktif! Mengubah Laporan ID: ${item['ID Laporan'] || item['id']}`
    });
    setCurrentView('gas-form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Load selected vehicle item back for editing
  const loadVehicleEdit = (item: any) => {
    setVehicleEditId(item['ID Inspeksi'] || item['id'] || '');
    setVehicleForm({
      driverName: item['Nama Driver'] || '',
      plateNumber: item['No Plat Kendaraan'] || '',
      kmAwal: Number(item['KM Odometer Awal'] || 0),
      bbmAwal: item['BBM Awal'] || '1/2',
      kmAkhir: Number(item['KM Odometer Akhir'] || 0),
      bbmAkhir: item['BBM Akhir'] || '1/2',
      cekRem: (item['Cek Rem'] as any) || 'Aman',
      cekBan: (item['Cek Ban'] as any) || 'Aman',
      cekLampu: (item['Cek Lampu'] as any) || 'Aman',
      cekCairan: (item['Cek Cairan Mesin'] as any) || 'Aman',
      cekAksesoris: (item['Cek Spion & Wiper'] as any) || 'Aman',
      cekDarurat: (item['Cek Alat Darurat'] as any) || 'Aman',
      catatanMasalah: item['Catatan Kerusakan/Masalah'] || '',
      mesinAwal: item['Kondisi Mesin/Rem Awal'] || 'NORMAL',
      fisikAwal: item['Fisik Kendaraan Awal'] || 'MULUS',
      mesinAkhir: item['Kondisi Mesin/Rem Akhir'] || 'NORMAL',
      fisikAkhir: item['Fisik Kendaraan Akhir'] || 'MULUS'
    });

    setVehicleNotification({
      type: 'warning',
      message: `Mode Edit Aktif! Mengubah Inspeksi ID: ${item['ID Inspeksi'] || item['id']}`
    });
    setCurrentView('vehicle-form');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-slate-50 min-h-screen text-slate-800 pb-24 antialiased font-sans">
      
      {/* Header App dengan Navigasi Dinamis */}
      <header className="bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-700 text-white p-5 sticky top-0 z-30 shadow-lg rounded-b-3xl flex items-center justify-between transition-all">
        <div className="flex items-center">
          {currentView !== 'dashboard' && (
            <button 
              id="btnBack" 
              onClick={() => {
                if (currentView === 'gas-form') resetGasForm();
                if (currentView === 'vehicle-form') resetVehicleForm();
                setCurrentView('dashboard');
                setGasNotification(null);
                setVehicleNotification(null);
              }} 
              className="mr-3 bg-white/20 hover:bg-white/30 p-2 rounded-full transition-all active:scale-90"
            >
              <ArrowLeft className="h-5 w-5 stroke-[2.5]" />
            </button>
          )}
          <div>
            <h1 className="text-base font-extrabold tracking-tight uppercase leading-tight">
              {currentView === 'dashboard' ? 'PT BARA GEMILANG' : 
               currentView === 'gas-form' ? 'LAPORAN GAS' : 
               currentView === 'vehicle-form' ? 'INSPEKSI MOBIL' : 'RIWAYAT DATA'}
            </h1>
            <p className="text-[10px] opacity-80 font-medium tracking-wide">
              {currentView === 'dashboard' ? 'Sistem Pelaporan Driver' : 
               currentView === 'gas-form' ? 'Data Pengiriman Tabung' : 
               currentView === 'vehicle-form' ? 'Kondisi Kendaraan Operasional' : 'Kumpulan Data Terkirim'}
            </p>
          </div>
        </div>
        
        <div className="bg-white/20 p-2 rounded-full shrink-0">
          <Activity className="h-5 w-5 stroke-[2]" />
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-md mx-auto p-4 space-y-6 relative z-10">

        <AnimatePresence mode="wait">
          
          {/* ================= VIEW 1: DASHBOARD UTAMA ================= */}
          {currentView === 'dashboard' && (
            <motion.section
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-6"
            >
              {/* Kartu Selamat Datang */}
              <div className="bg-white rounded-3xl p-6 shadow-xl shadow-slate-200/60 border border-slate-100 flex items-center space-x-4">
                <div className="w-14 h-14 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-full flex items-center justify-center shadow-md text-white font-black text-xl">
                  DR
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">PT BARA GEMILANG MULIA</p>
                  <h2 className="text-lg font-black text-slate-800 leading-tight">Driver Operasional</h2>
                  <p className="text-[10px] text-emerald-600 font-bold mt-1 bg-emerald-50 px-2 py-0.5 rounded-full inline-block">
                    Status Server: Terkoneksi
                  </p>
                </div>
              </div>

              {/* Grid Menu Pilihan */}
              <div className="grid grid-cols-1 gap-4">
                
                {/* Menu Laporan Pengiriman */}
                <button 
                  onClick={() => setCurrentView('gas-form')} 
                  className="w-full bg-white rounded-3xl p-5 shadow-md shadow-emerald-100/40 border-2 border-transparent hover:border-emerald-500 active:scale-[0.98] transition-all text-left flex items-center group cursor-pointer"
                >
                  <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center mr-4 group-hover:bg-emerald-500 transition-colors">
                    <FileText className="h-7 w-7 text-emerald-600 group-hover:text-white transition-colors" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-base font-extrabold text-slate-800">Laporan Pengiriman</h3>
                    <p className="text-[10px] text-slate-400 font-medium mt-1 leading-tight">
                      Input tabung gas, lokasi SPPG, nomor meteran, &amp; upload foto bukti.
                    </p>
                  </div>
                </button>

                {/* Menu Inspeksi Kendaraan Lengkap */}
                <button 
                  onClick={() => setCurrentView('vehicle-form')} 
                  className="w-full bg-white rounded-3xl p-5 shadow-md shadow-indigo-100/40 border-2 border-transparent hover:border-indigo-500 active:scale-[0.98] transition-all text-left flex items-center group cursor-pointer"
                >
                  <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mr-4 group-hover:bg-indigo-500 transition-colors">
                    <Car className="h-7 w-7 text-indigo-600 group-hover:text-white transition-colors" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-base font-extrabold text-slate-800">Inspeksi Kendaraan</h3>
                    <p className="text-[10px] text-slate-400 font-medium mt-1 leading-tight">
                      Pengecekan fisik komprehensif ban, rem, lampu, BBM, &amp; kelayakan jalan.
                    </p>
                  </div>
                </button>

                {/* Menu Riwayat Pelaporan */}
                <button 
                  onClick={() => {
                    setCurrentView('history');
                    setHistoryTab('gas');
                  }} 
                  className="w-full bg-white rounded-3xl p-5 shadow-md shadow-blue-100/40 border-2 border-transparent hover:border-blue-500 active:scale-[0.98] transition-all text-left flex items-center group cursor-pointer"
                >
                  <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mr-4 group-hover:bg-blue-500 transition-colors">
                    <History className="h-7 w-7 text-blue-600 group-hover:text-white transition-colors" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-base font-extrabold text-slate-800">Riwayat Laporan</h3>
                    <p className="text-[10px] text-slate-400 font-medium mt-1 leading-tight">
                      Lihat, pantau, dan perbarui data laporan yang sudah terkirim hari ini.
                    </p>
                  </div>
                </button>

              </div>
            </motion.section>
          )}

          {/* ================= VIEW 2: FORM L-1 (PENGIRIMAN GAS) ================= */}
          {currentView === 'gas-form' && (
            <motion.section
              key="gas-form"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white rounded-3xl shadow-xl p-6 border border-slate-100 space-y-6"
            >
              {/* Info Status Banner */}
              {gasNotification && (
                <div className={`p-4 rounded-2xl text-xs font-bold border-l-4 flex items-start gap-2.5 transition-all ${
                  gasNotification.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-500' :
                  gasNotification.type === 'warning' ? 'bg-amber-50 text-amber-800 border-amber-500 animate-pulse' :
                  'bg-rose-50 text-rose-800 border-rose-500'
                }`}>
                  {gasNotification.type === 'success' ? <Check className="h-4 w-4 shrink-0 text-emerald-600" /> : <AlertTriangle className="h-4 w-4 shrink-0" />}
                  <div>{gasNotification.message}</div>
                </div>
              )}

              <form onSubmit={handleGasSubmit} className="space-y-6">
                
                {/* Bagian 1: Identitas & Lokasi */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b pb-1">
                    <h3 className="text-xs font-extrabold text-emerald-600 uppercase tracking-widest">
                      Bagian 1: Identitas &amp; Lokasi
                    </h3>
                    {gasEditId && (
                      <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full uppercase">
                        Mode Edit
                      </span>
                    )}
                  </div>

                  {/* Nama Driver input & pills */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Nama Driver / Pengirim</label>
                    <input 
                      type="text" 
                      required 
                      placeholder="Masukkan Nama Lengkap Anda" 
                      value={gasForm.driverName}
                      onChange={(e) => setGasForm({ ...gasForm, driverName: e.target.value })}
                      className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none transition-all font-semibold text-slate-800"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {driverPills.map((name) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => setGasForm({ ...gasForm, driverName: name })}
                          className="px-2.5 py-1 bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 text-slate-600 text-[10px] font-bold rounded-lg transition-all"
                        >
                          + {name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* SPPG Details with Quick Pills */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Nama SPPG</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="Contoh: Malang" 
                        value={gasForm.sppgName}
                        onChange={(e) => setGasForm({ ...gasForm, sppgName: e.target.value })}
                        className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:border-emerald-500 outline-none transition-all text-sm font-semibold text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Kab/Kota</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="Contoh: Pasuruan" 
                        value={gasForm.sppgAddress}
                        onChange={(e) => setGasForm({ ...gasForm, sppgAddress: e.target.value })}
                        className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:border-emerald-500 outline-none transition-all text-sm font-semibold text-slate-800"
                      />
                    </div>
                  </div>

                  {/* Info Tip untuk Manual Input */}
                  <p className="text-[10px] text-slate-400 italic">
                    *Harap masukkan Nama SPPG dan Kabupaten/Kota tujuan secara manual sesuai surat jalan.
                  </p>

                  {/* Nomor Meteran SPPG */}
                  <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 shadow-sm">
                    <label className="block text-xs font-bold text-blue-700 mb-2 uppercase tracking-wide flex items-center gap-1.5">
                      <Gauge className="h-4 w-4 text-blue-600" />
                      Nomor Meteran SPPG
                    </label>
                    <input 
                      type="text" 
                      required 
                      placeholder="Contoh: 01534275" 
                      value={gasForm.meterNumber}
                      onChange={(e) => setGasForm({ ...gasForm, meterNumber: e.target.value })}
                      className="w-full p-3.5 bg-white border border-blue-200 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-extrabold text-xl tracking-widest text-blue-950 text-center"
                    />
                    <p className="text-[9px] text-blue-400 mt-2 italic text-center">*Ketik deretan angka yang ada di panel meteran</p>
                  </div>
                </div>

                {/* Bagian 2: Pelaporan Tabung Gas */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-extrabold text-emerald-600 uppercase tracking-widest border-b pb-1">
                    Bagian 2: Pelaporan Tabung Gas
                  </h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-emerald-600 mb-1.5 uppercase tracking-wide">Full Kirim</label>
                      <input 
                        type="number" 
                        min="0"
                        value={gasForm.fullKirim || ''}
                        onChange={(e) => setGasForm({ ...gasForm, fullKirim: Number(e.target.value) })}
                        className="w-full p-3.5 bg-emerald-50/30 border border-emerald-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 outline-none font-bold text-lg text-emerald-800 text-center"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-500 mb-1.5 uppercase tracking-wide">Kosong Ambil</label>
                      <input 
                        type="number" 
                        min="0"
                        value={gasForm.kosongAmbil || ''}
                        onChange={(e) => setGasForm({ ...gasForm, kosongAmbil: Number(e.target.value) })}
                        className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:border-slate-400 outline-none font-bold text-lg text-slate-700 text-center"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-teal-600 mb-1.5 uppercase tracking-wide">Loading</label>
                      <input 
                        type="number" 
                        min="0"
                        value={gasForm.loading || ''}
                        onChange={(e) => setGasForm({ ...gasForm, loading: Number(e.target.value) })}
                        className="w-full p-3.5 bg-teal-50/30 border border-teal-100 rounded-2xl focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 outline-none font-bold text-lg text-teal-800 text-center"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-blue-600 mb-1.5 uppercase tracking-wide">Sisa Full</label>
                      <input 
                        type="number" 
                        min="0"
                        value={gasForm.fullSisa || ''}
                        onChange={(e) => setGasForm({ ...gasForm, fullSisa: Number(e.target.value) })}
                        className="w-full p-3.5 bg-blue-50/30 border border-blue-100 rounded-2xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none font-bold text-lg text-blue-800 text-center"
                      />
                    </div>
                  </div>

                  {/* Total di Dapur visual panel */}
                  <motion.div 
                    layout
                    className="bg-gradient-to-r from-emerald-50 to-teal-50 p-4 rounded-2xl flex justify-between items-center border border-emerald-100"
                  >
                     <div className="flex flex-col">
                        <span className="font-bold text-emerald-800 text-sm">Total di Dapur:</span>
                        <span className="text-[9px] text-emerald-600 font-medium italic">(Kirim + Loading + Sisa Full)</span>
                     </div>
                     <motion.span 
                       key={totalDapur}
                       initial={{ scale: 0.8 }}
                       animate={{ scale: 1 }}
                       className="text-3xl font-black text-emerald-950"
                     >
                       {totalDapur}
                     </motion.span>
                  </motion.div>
                </div>

                {/* Bagian 3: Bukti Foto */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-extrabold text-slate-500 uppercase tracking-widest border-b pb-1">
                    Bagian 3: Bukti Foto {gasEditId && <span className="text-slate-400 text-[10px] font-normal lowercase">(opsional saat edit)</span>}
                  </h3>
                  
                  {/* Foto Meteran */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <label className="block text-[10px] font-extrabold text-slate-400 mb-3 uppercase tracking-wider">
                      1. Foto Panel Meteran SPPG
                    </label>
                    <div className="flex items-center space-x-3">
                      <div className="flex-1 grid grid-cols-2 gap-2">
                        <label className="flex flex-col items-center justify-center p-3 bg-white border border-emerald-200 rounded-xl text-[10px] font-bold text-emerald-700 shadow-sm hover:bg-emerald-50 cursor-pointer active:scale-95 transition-all text-center">
                           <Camera className="h-4 w-4 mb-1 text-emerald-600" />
                           📷 KAMERA
                           <input 
                             type="file" 
                             accept="image/*" 
                             capture="environment" 
                             onChange={(e) => handleFileChange(e, 'meteran')}
                             className="hidden" 
                           />
                        </label>
                        <label className="flex flex-col items-center justify-center p-3 bg-white border border-slate-200 rounded-xl text-[10px] font-bold text-slate-600 shadow-sm hover:bg-slate-50 cursor-pointer active:scale-95 transition-all text-center">
                           <Upload className="h-4 w-4 mb-1 text-slate-500" />
                           📁 GALERI
                           <input 
                             type="file" 
                             accept="image/*" 
                             onChange={(e) => handleFileChange(e, 'meteran')}
                             className="hidden" 
                           />
                        </label>
                      </div>
                      
                      <div className="w-16 h-16 bg-slate-100 rounded-xl border-2 border-dashed border-slate-300 flex items-center justify-center text-[8px] overflow-hidden text-slate-400 text-center font-bold shrink-0 relative">
                        {fotoMeteran ? (
                          <>
                            <img src={fotoMeteran} className="w-full h-full object-cover" />
                            <button 
                              type="button" 
                              onClick={() => clearImage('meteran')}
                              className="absolute top-0.5 right-0.5 bg-red-600 text-white rounded-full p-0.5"
                            >
                              <X className="h-2 w-2" />
                            </button>
                          </>
                        ) : 'PREVIEW'}
                      </div>
                    </div>
                  </div>

                  {/* Foto Surat Jalan */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    <label className="block text-[10px] font-extrabold text-slate-400 mb-3 uppercase tracking-wider">
                      2. Foto Surat Jalan Resmi
                    </label>
                    <div className="flex items-center space-x-3">
                      <div className="flex-1 grid grid-cols-2 gap-2">
                        <label className="flex flex-col items-center justify-center p-3 bg-white border border-emerald-200 rounded-xl text-[10px] font-bold text-emerald-700 shadow-sm hover:bg-emerald-50 cursor-pointer active:scale-95 transition-all text-center">
                           <Camera className="h-4 w-4 mb-1 text-emerald-600" />
                           📷 KAMERA
                           <input 
                             type="file" 
                             accept="image/*" 
                             capture="environment" 
                             onChange={(e) => handleFileChange(e, 'surat')}
                             className="hidden" 
                           />
                        </label>
                        <label className="flex flex-col items-center justify-center p-3 bg-white border border-slate-200 rounded-xl text-[10px] font-bold text-slate-600 shadow-sm hover:bg-slate-50 cursor-pointer active:scale-95 transition-all text-center">
                           <Upload className="h-4 w-4 mb-1 text-slate-500" />
                           📁 GALERI
                           <input 
                             type="file" 
                             accept="image/*" 
                             onChange={(e) => handleFileChange(e, 'surat')}
                             className="hidden" 
                           />
                        </label>
                      </div>
                      
                      <div className="w-16 h-16 bg-slate-100 rounded-xl border-2 border-dashed border-slate-300 flex items-center justify-center text-[8px] overflow-hidden text-slate-400 text-center font-bold shrink-0 relative">
                        {fotoSuratJalan ? (
                          <>
                            <img src={fotoSuratJalan} className="w-full h-full object-cover" />
                            <button 
                              type="button" 
                              onClick={() => clearImage('surat')}
                              className="absolute top-0.5 right-0.5 bg-red-600 text-white rounded-full p-0.5"
                            >
                              <X className="h-2 w-2" />
                            </button>
                          </>
                        ) : 'PREVIEW'}
                      </div>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full text-white font-black py-4.5 rounded-2xl shadow-xl active:scale-95 hover:brightness-105 bg-gradient-to-br from-emerald-600 to-teal-700 transition-all text-sm uppercase tracking-widest mt-4 cursor-pointer"
                >
                  {gasEditId ? 'Simpan Perubahan' : 'Kirim Laporan Pengiriman'}
                </button>
              </form>
            </motion.section>
          )}

          {/* ================= VIEW 3: FORM L-2 (INSPEKSI LENGKAP KENDARAAN) ================= */}
          {currentView === 'vehicle-form' && (
            <motion.section
              key="vehicle-form"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-white rounded-3xl shadow-xl p-6 border border-slate-100 space-y-6"
            >
              {/* Alert status notifications */}
              {vehicleNotification && (
                <div className={`p-4 rounded-2xl text-xs font-bold border-l-4 flex items-start gap-2.5 transition-all ${
                  vehicleNotification.type === 'success' ? 'bg-indigo-50 text-indigo-800 border-indigo-500' :
                  vehicleNotification.type === 'warning' ? 'bg-amber-50 text-amber-800 border-amber-500 animate-pulse' :
                  'bg-rose-50 text-rose-800 border-rose-500'
                }`}>
                  {vehicleNotification.type === 'success' ? <Check className="h-4 w-4 shrink-0 text-indigo-600" /> : <AlertTriangle className="h-4 w-4 shrink-0" />}
                  <div>{vehicleNotification.message}</div>
                </div>
              )}

              <form onSubmit={handleVehicleSubmit} className="space-y-6">
                
                {/* Bagian 1: Identitas */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center border-b pb-1">
                    <h3 className="text-xs font-extrabold text-indigo-600 uppercase tracking-widest">
                      1. Identitas Driver &amp; Kendaraan
                    </h3>
                    {vehicleEditId && (
                      <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full uppercase">
                        Mode Edit
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wide">Nama Pemeriksa</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="Nama Budi" 
                        value={vehicleForm.driverName}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, driverName: e.target.value })}
                        className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:border-indigo-500 outline-none transition-all text-xs font-semibold"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 mb-1.5 uppercase tracking-wide">Plat Nomor Mobil</label>
                      <input 
                        type="text" 
                        required 
                        placeholder="Contoh: N 8153 BG" 
                        value={vehicleForm.plateNumber}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, plateNumber: e.target.value.toUpperCase() })}
                        className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:border-indigo-500 outline-none transition-all text-xs font-semibold uppercase"
                      />
                    </div>
                  </div>

                  {/* Plate number quick selector */}
                  <div className="bg-slate-50 p-2 rounded-xl border border-slate-100 space-y-1">
                    <span className="text-[9px] text-slate-400 font-bold uppercase block">Pilih Cepat Plat Mobil:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {platePills.map((plate) => (
                        <button
                          key={plate}
                          type="button"
                          onClick={() => setVehicleForm({ ...vehicleForm, plateNumber: plate })}
                          className="px-2 py-0.5 bg-white hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 text-[9px] font-extrabold rounded-md border border-slate-200 transition-all"
                        >
                          🚚 {plate}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Bagian 2: Catatan Odometer & BBM */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-extrabold text-teal-700 uppercase tracking-widest border-b pb-1">
                    2. Catatan Odometer &amp; BBM
                  </h3>
                  
                  {/* Kondisi Berangkat */}
                  <div className="bg-emerald-50/20 p-4 rounded-2xl border border-emerald-100/50 space-y-3">
                    <span className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider block">
                      📌 Keberangkatan (KM Awal)
                    </span>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-bold text-emerald-700 mb-1 uppercase">Odometer (KM)</label>
                        <input 
                          type="number" 
                          required 
                          placeholder="KM Awal" 
                          value={vehicleForm.kmAwal || ''}
                          onChange={(e) => setVehicleForm({ ...vehicleForm, kmAwal: Number(e.target.value) })}
                          className="w-full p-3 bg-white border border-emerald-100 rounded-xl outline-none font-bold text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-emerald-700 mb-1 uppercase">BBM Awal</label>
                        <select 
                          value={vehicleForm.bbmAwal}
                          onChange={(e) => setVehicleForm({ ...vehicleForm, bbmAwal: e.target.value })}
                          className="w-full p-3 bg-white border border-emerald-100 rounded-xl outline-none font-extrabold text-xs"
                        >
                          <option value="FULL">FULL</option>
                          <option value="3/4">3/4 BAR</option>
                          <option value="1/2">1/2 BAR</option>
                          <option value="1/4">1/4 BAR</option>
                          <option value="LOW">LOW</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Kondisi Kembali */}
                  <div className="bg-rose-50/20 p-4 rounded-2xl border border-rose-100/50 space-y-3">
                    <span className="text-[10px] font-extrabold text-rose-800 uppercase tracking-wider block">
                      📌 Kepulangan (KM Akhir)
                    </span>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-bold text-rose-700 mb-1 uppercase">Odometer (KM)</label>
                        <input 
                          type="number" 
                          required 
                          placeholder="KM Akhir" 
                          value={vehicleForm.kmAkhir || ''}
                          onChange={(e) => setVehicleForm({ ...vehicleForm, kmAkhir: Number(e.target.value) })}
                          className="w-full p-3 bg-white border border-rose-100 rounded-xl outline-none font-bold text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-rose-700 mb-1 uppercase">BBM Akhir</label>
                        <select 
                          value={vehicleForm.bbmAkhir}
                          onChange={(e) => setVehicleForm({ ...vehicleForm, bbmAkhir: e.target.value })}
                          className="w-full p-3 bg-white border border-rose-100 rounded-xl outline-none font-extrabold text-xs"
                        >
                          <option value="FULL">FULL</option>
                          <option value="3/4">3/4 BAR</option>
                          <option value="1/2">1/2 BAR</option>
                          <option value="1/4">1/4 BAR</option>
                          <option value="LOW">LOW</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Live Jarak Tempuh Counter */}
                  {jarakTempuh > 0 && (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-center text-xs">
                      Jarak Tempuh Operasional Hari Ini: <span className="font-extrabold text-blue-700">{jarakTempuh} KM</span>
                    </div>
                  )}
                </div>

                {/* Bagian 3: Checklist Pemeriksaan Detail */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <div>
                    <h3 className="text-xs font-extrabold text-blue-700 uppercase tracking-widest border-b pb-1">
                      3. Checklist Pemeriksaan Detail
                    </h3>
                    <p className="text-[9px] text-slate-400 mt-1 leading-relaxed">
                      Pilih kondisi komponen. Jika &quot;Bermasalah&quot;, wajib isi catatan kerusakan di bawah agar bisa ditangani tim mekanik!
                    </p>
                  </div>

                  <div className="space-y-3">
                    
                    {/* Item Checklist Helper Component */}
                    {[
                      { key: 'cekRem', title: 'Sistem Pengereman', desc: 'Rem kaki pakem, rem tangan mengunci kuat.' },
                      { key: 'cekBan', title: 'Kondisi Ban & Tekanan', desc: 'Kondisi ban tebal, angin cukup, ban serep aman.' },
                      { key: 'cekLampu', title: 'Semua Lampu & Sein', desc: 'Lampu depan, sein, lampu mundur & rem menyala.' },
                      { key: 'cekCairan', title: 'Oli & Air Radiator', desc: 'Oli mesin tidak bocor, air radiator penuh.' },
                      { key: 'cekAksesoris', title: 'Spion, Wiper & Klakson', desc: 'Kaca spion utuh, karet wiper bagus, klakson nyaring.' },
                      { key: 'cekDarurat', title: 'APAR, STNK & Buku KIR', desc: 'Tabung APAR isi penuh, dokumen mobil lengkap.' }
                    ].map((item) => {
                      const val = vehicleForm[item.key as keyof typeof vehicleForm];
                      return (
                        <div key={item.key} className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl border border-slate-150 transition-all">
                          <div className="pr-2">
                            <p className="text-xs font-extrabold text-slate-700 leading-tight">{item.title}</p>
                            <p className="text-[9px] text-slate-400 mt-0.5 leading-snug">{item.desc}</p>
                          </div>
                          
                          <div className="flex space-x-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => setVehicleForm({ ...vehicleForm, [item.key]: 'Aman' })}
                              className={`px-3 py-1.5 text-[9px] font-black rounded-lg transition-all ${
                                val === 'Aman' 
                                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-100' 
                                  : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                              }`}
                            >
                              AMAN
                            </button>
                            <button
                              type="button"
                              onClick={() => setVehicleForm({ ...vehicleForm, [item.key]: 'Bermasalah' })}
                              className={`px-3 py-1.5 text-[9px] font-black rounded-lg transition-all ${
                                val === 'Bermasalah' 
                                  ? 'bg-rose-600 text-white shadow-md shadow-rose-100 animate-pulse' 
                                  : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                              }`}
                            >
                              MASALAH
                            </button>
                          </div>
                        </div>
                      );
                    })}

                  </div>
                </div>

                {/* Masalah / Catatan Respons Cepat */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <div className="flex items-center justify-between">
                    <label className={`block text-xs font-bold uppercase tracking-wide flex items-center gap-1 ${
                      hasVehicleDefect ? 'text-rose-600 animate-pulse' : 'text-slate-500'
                    }`}>
                      ⚠️ Catatan Kerusakan &amp; Masalah Kendaraan
                    </label>
                    {hasVehicleDefect && (
                      <span className="px-2 py-0.5 bg-rose-100 text-rose-700 text-[8px] font-black rounded-full animate-bounce uppercase tracking-wider">
                        RESPON CEPAT
                      </span>
                    )}
                  </div>
                  <textarea 
                    rows={3} 
                    placeholder="Tuliskan jika ada ban kurang angin, lampu mati, wiper seret, atau masalah mesin lainnya..." 
                    value={vehicleForm.catatanMasalah}
                    onChange={(e) => setVehicleForm({ ...vehicleForm, catatanMasalah: e.target.value })}
                    required={hasVehicleDefect}
                    className={`w-full p-4 border rounded-2xl outline-none transition-all text-xs font-semibold leading-relaxed ${
                      hasVehicleDefect 
                        ? 'bg-rose-50/50 border-rose-300 focus:border-rose-600 focus:ring-4 focus:ring-rose-500/10' 
                        : 'bg-slate-50 border-slate-200 focus:border-indigo-500'
                    }`}
                  />
                  {hasVehicleDefect && (
                    <p className="text-[9px] text-rose-500 italic font-medium">
                      *Wajib mengisi catatan karena ada komponen yang ditandai Bermasalah!
                    </p>
                  )}
                </div>

                {/* Kondisi Mesin & Fisik Awal / Akhir */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                    4. Kondisi Mesin &amp; Fisik Ringkas
                  </span>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 mb-1 uppercase">Mesin Berangkat</label>
                      <select 
                        value={vehicleForm.mesinAwal}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, mesinAwal: e.target.value })}
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
                      >
                        <option value="NORMAL">NORMAL / SEHAT</option>
                        <option value="BERMASALAH">ADA KENDALA</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 mb-1 uppercase">Fisik Berangkat</label>
                      <select 
                        value={vehicleForm.fisikAwal}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, fisikAwal: e.target.value })}
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
                      >
                        <option value="MULUS">MULUS / AMAN</option>
                        <option value="ADA MINUS">ADA LECET/PENYOK</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 mb-1 uppercase">Mesin Kembali</label>
                      <select 
                        value={vehicleForm.mesinAkhir}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, mesinAkhir: e.target.value })}
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
                      >
                        <option value="NORMAL">TETAP SEHAT</option>
                        <option value="BERMASALAH">TIMBUL KENDALA</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-500 mb-1 uppercase">Fisik Kembali</label>
                      <select 
                        value={vehicleForm.fisikAkhir}
                        onChange={(e) => setVehicleForm({ ...vehicleForm, fisikAkhir: e.target.value })}
                        className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
                      >
                        <option value="MULUS">TETAP AMAN</option>
                        <option value="ADA MINUS">ADA BENTURAN BARU</option>
                      </select>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-indigo-600 to-indigo-800 text-white font-black py-4.5 rounded-2xl shadow-xl active:scale-95 hover:brightness-105 transition-all text-sm uppercase tracking-widest mt-4 cursor-pointer"
                >
                  {vehicleEditId ? 'Simpan Perubahan' : 'Kirim Laporan Inspeksi'}
                </button>
              </form>
            </motion.section>
          )}

          {/* ================= VIEW 4: RIWAYAT LAPORAN (TABBED) ================= */}
          {currentView === 'history' && (
            <motion.section
              key="history"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="space-y-4"
            >
              {/* Kontrol Tab */}
              <div className="bg-white p-1.5 rounded-2xl shadow-md border border-slate-100 flex">
                <button 
                  onClick={() => setHistoryTab('gas')} 
                  className={`flex-1 text-center py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    historyTab === 'gas' 
                      ? 'bg-emerald-600 text-white shadow-md' 
                      : 'text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  Laporan Gas
                </button>
                <button 
                  onClick={() => setHistoryTab('vehicle')} 
                  className={`flex-1 text-center py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    historyTab === 'vehicle' 
                      ? 'bg-indigo-600 text-white shadow-md' 
                      : 'text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  Inspeksi Mobil
                </button>
              </div>

              {/* Title & Refresh Button */}
              <div className="flex justify-between items-center px-2 mb-2">
                <h3 className="font-extrabold text-slate-700 flex items-center text-xs uppercase tracking-wider">
                  {historyTab === 'gas' ? '📂 Riwayat Pengiriman Gas' : '🚚 Riwayat Inspeksi Kendaraan'}
                </h3>
                <button 
                  onClick={fetchHistory} 
                  disabled={loadingHistory}
                  className="text-blue-600 text-[10px] font-black hover:bg-blue-50 px-3 py-2 rounded-full transition-all tracking-wide flex items-center gap-1 cursor-pointer active:scale-95"
                >
                  <RotateCw className={`h-3 w-3 ${loadingHistory ? 'animate-spin' : ''}`} />
                  REFRESH
                </button>
              </div>

              {/* History list content */}
              <div className="space-y-4">
                {loadingHistory ? (
                  <div className="text-center py-16 bg-white rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center justify-center space-y-3">
                    <RotateCw className="h-7 w-7 animate-spin text-blue-600" />
                    <p className="animate-pulse text-slate-400 font-bold tracking-widest text-[10px] uppercase">
                      Menarik Data Server...
                    </p>
                  </div>
                ) : historyTab === 'gas' ? (
                  gasHistory.length === 0 ? (
                    <div className="text-center bg-white p-12 rounded-3xl border border-slate-100 shadow-sm text-slate-400 italic text-sm">
                      Belum ada riwayat laporan gas hari ini.
                    </div>
                  ) : (
                    gasHistory.map((item, idx) => (
                      <div 
                        key={item['ID Laporan'] || idx} 
                        className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4 relative overflow-hidden transition-all hover:shadow-md"
                      >
                        {/* Header Kartu */}
                        <div className="flex justify-between items-start pb-3 border-b border-slate-100">
                          <div>
                            <h4 className="font-extrabold text-slate-800 text-base tracking-tight leading-none">
                              {item['Nama Driver'] || 'Tidak Ada Nama'}
                            </h4>
                            <p className="text-[9px] text-slate-400 mt-1.5 font-bold uppercase tracking-wider">
                              🕒 {item['Timestamp'] || '-'}
                            </p>
                          </div>
                          <button 
                            onClick={() => loadGasEdit(item)}
                            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3 py-1.5 rounded-xl text-[10px] font-black border border-emerald-200 transition-colors uppercase tracking-wider cursor-pointer"
                          >
                            EDIT
                          </button>
                        </div>

                        {/* Lokasi & Meteran Row */}
                        <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs">
                          <div>
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Lokasi SPPG</p>
                            <p className="font-bold text-slate-700 mt-0.5">
                              {item['Nama SPPG'] || '-'} <span className="font-normal text-slate-500">({item['Alamat SPPG'] || '-'})</span>
                            </p>
                          </div>
                          <div>
                            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Nomor Meter</p>
                            <p className="font-black text-blue-700 mt-0.5 tracking-widest text-sm">
                              {item['Nomor Meter'] || '-'}
                            </p>
                          </div>
                        </div>

                        {/* Breakdown Tabung */}
                        <div className="space-y-1.5 text-xs pt-1">
                          <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-100">
                            <span className="text-slate-500 font-semibold">Full Kirim</span>
                            <span className="font-extrabold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                              {item['Full Kirim'] || '0'} Tabung
                            </span>
                          </div>
                          <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-100">
                            <span className="text-slate-500 font-semibold">Kosong Ambil</span>
                            <span className="font-extrabold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                              {item['Kosong Ambil'] || '0'} Tabung
                            </span>
                          </div>
                          <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-100">
                            <span className="text-slate-500 font-semibold">Loading</span>
                            <span className="font-extrabold text-teal-600 bg-teal-50 px-2 py-0.5 rounded-md">
                              {item['Loading'] || '0'} Tabung
                            </span>
                          </div>
                          <div className="flex justify-between items-center py-1 border-b border-dashed border-slate-100">
                            <span className="text-slate-500 font-semibold">Sisa Full</span>
                            <span className="font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                              {item['Sisa Full'] || '0'} Tabung
                            </span>
                          </div>
                          
                          <div className="flex justify-between items-center pt-2.5 mt-2 border-t-2 border-slate-100 font-extrabold text-slate-800 text-sm">
                            <span className="text-emerald-800">TOTAL DI DAPUR:</span>
                            <span className="text-emerald-700 bg-emerald-100/60 border border-emerald-250 px-3 py-1 rounded-lg text-sm font-black">
                              {item['Total Dapur'] || '0'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )
                ) : (
                  vehicleHistory.length === 0 ? (
                    <div className="text-center bg-white p-12 rounded-3xl border border-slate-100 shadow-sm text-slate-400 italic text-sm">
                      Belum ada riwayat inspeksi kendaraan hari ini.
                    </div>
                  ) : (
                    vehicleHistory.map((item, idx) => {
                      const hasDefect = (
                        item['Cek Rem'] === 'Bermasalah' ||
                        item['Cek Ban'] === 'Bermasalah' ||
                        item['Cek Lampu'] === 'Bermasalah' ||
                        item['Cek Cairan Mesin'] === 'Bermasalah' ||
                        item['Cek Spion & Wiper'] === 'Bermasalah' ||
                        item['Cek Alat Darurat'] === 'Bermasalah'
                      );

                      return (
                        <div 
                          key={item['ID Inspeksi'] || idx} 
                          className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 space-y-4 relative overflow-hidden transition-all hover:shadow-md"
                        >
                          {/* Header Kartu */}
                          <div className="flex justify-between items-start pb-3 border-b border-slate-100">
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="font-extrabold text-slate-800 text-base tracking-tight leading-none">
                                  {item['No Plat Kendaraan'] || '-'}
                                </h4>
                                {hasDefect ? (
                                  <span className="bg-rose-100 border border-rose-200 text-rose-700 text-[8px] font-black px-2 py-0.5 rounded-full animate-pulse shrink-0">
                                    BUTUH TINDAKAN
                                  </span>
                                ) : (
                                  <span className="bg-emerald-100 border border-emerald-200 text-emerald-700 text-[8px] font-black px-2 py-0.5 rounded-full shrink-0">
                                    KONDISI BAIK
                                  </span>
                                )}
                              </div>
                              <p className="text-[9px] text-slate-400 mt-1.5 font-bold uppercase tracking-wider">
                                🕒 {item['Timestamp'] || '-'}
                              </p>
                            </div>
                            <button 
                              onClick={() => loadVehicleEdit(item)}
                              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 px-3 py-1.5 rounded-xl text-[10px] font-black border border-indigo-200 transition-colors uppercase tracking-wider cursor-pointer"
                            >
                              EDIT
                            </button>
                          </div>

                          <p className="text-xs text-slate-500 font-medium">
                            Driver Pemeriksa: <span className="font-extrabold text-slate-800">{item['Nama Driver'] || '-'}</span>
                          </p>

                          {/* Grid Odometer */}
                          <div className="grid grid-cols-2 gap-4 text-xs">
                            <div className="bg-slate-50/50 border border-slate-100 p-3 rounded-xl space-y-1">
                              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200 pb-0.5">
                                1. Berangkat
                              </p>
                              <p className="font-semibold text-slate-700">KM: <span className="font-extrabold text-slate-900">{item['KM Odometer Awal'] || '0'}</span></p>
                              <p className="font-semibold text-slate-700">BBM: <span className="font-extrabold text-slate-900">{item['BBM Awal'] || '-'}</span></p>
                              <p className="text-[9px] text-slate-400 leading-tight pt-1">
                                Fisik: <span className="font-bold text-slate-700">{item['Fisik Kendaraan Awal'] || '-'}</span>
                              </p>
                            </div>

                            <div className="bg-slate-50/50 border border-slate-100 p-3 rounded-xl space-y-1">
                              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider border-b border-slate-200 pb-0.5">
                                2. Kembali
                              </p>
                              <p className="font-semibold text-slate-700">KM: <span className="font-extrabold text-slate-900">{item['KM Odometer Akhir'] || '0'}</span></p>
                              <p className="font-semibold text-slate-700">BBM: <span className="font-extrabold text-slate-900">{item['BBM Akhir'] || '-'}</span></p>
                              <p className="text-[9px] text-slate-400 leading-tight pt-1">
                                Fisik: <span className="font-bold text-slate-700">{item['Fisik Kendaraan Akhir'] || '-'}</span>
                              </p>
                            </div>
                          </div>

                          {/* Hasil Checklist Detail */}
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs space-y-1.5">
                            <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-wider border-b pb-1">
                              Kelayakan Komponen Kendaraan
                            </p>
                            <div className="grid grid-cols-2 gap-y-1 gap-x-3 text-[10px]">
                              <div className="flex justify-between items-center py-0.5 border-b border-slate-100">
                                <span className="text-slate-500">Sistem Rem:</span>
                                <span className={`font-bold ${item['Cek Rem'] === 'Aman' ? 'text-emerald-600' : 'text-rose-600'}`}>{item['Cek Rem'] || 'Aman'}</span>
                              </div>
                              <div className="flex justify-between items-center py-0.5 border-b border-slate-100">
                                <span className="text-slate-500">Kondisi Ban:</span>
                                <span className={`font-bold ${item['Cek Ban'] === 'Aman' ? 'text-emerald-600' : 'text-rose-600'}`}>{item['Cek Ban'] || 'Aman'}</span>
                              </div>
                              <div className="flex justify-between items-center py-0.5 border-b border-slate-100">
                                <span className="text-slate-500">Lampu &amp; Sein:</span>
                                <span className={`font-bold ${item['Cek Lampu'] === 'Aman' ? 'text-emerald-600' : 'text-rose-600'}`}>{item['Cek Lampu'] || 'Aman'}</span>
                              </div>
                              <div className="flex justify-between items-center py-0.5 border-b border-slate-100">
                                <span className="text-slate-500">Cairan Mesin:</span>
                                <span className={`font-bold ${item['Cek Cairan Mesin'] === 'Aman' ? 'text-emerald-600' : 'text-rose-600'}`}>{item['Cek Cairan Mesin'] || 'Aman'}</span>
                              </div>
                              <div className="flex justify-between items-center py-0.5 border-b border-slate-100">
                                <span className="text-slate-500">Spion &amp; Wiper:</span>
                                <span className={`font-bold ${item['Cek Spion & Wiper'] === 'Aman' ? 'text-emerald-600' : 'text-rose-600'}`}>{item['Cek Spion & Wiper'] || 'Aman'}</span>
                              </div>
                              <div className="flex justify-between items-center py-0.5 border-b border-slate-100">
                                <span className="text-slate-500">APAR &amp; Dokumen:</span>
                                <span className={`font-bold ${item['Cek Alat Darurat'] === 'Aman' ? 'text-emerald-600' : 'text-rose-600'}`}>{item['Cek Alat Darurat'] || 'Aman'}</span>
                              </div>
                            </div>
                          </div>

                          {/* Catatan Kerusakan */}
                          {item['Catatan Kerusakan/Masalah'] && (
                            <div className="bg-rose-50 border border-rose-100 p-3 rounded-xl text-xs space-y-1">
                              <p className="text-[9px] text-rose-700 font-extrabold uppercase tracking-wide">
                                ⚠️ LAPORAN KENDALA OPERASIONAL:
                              </p>
                              <p className="font-semibold text-rose-950 leading-relaxed italic">
                                &quot;{item['Catatan Kerusakan/Masalah']}&quot;
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )
                )}
              </div>
            </motion.section>
          )}

        </AnimatePresence>

      </main>

      {/* Overlay Loading Modal */}
      {loading && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex flex-col items-center justify-center">
          <div className="bg-white p-7 rounded-3xl shadow-2xl flex flex-col items-center max-w-[220px] border border-slate-100">
            <div className="w-10 h-10 border-4 border-slate-100 border-l-emerald-600 rounded-full animate-spin mb-4" />
            <p className="font-extrabold text-slate-800 text-center text-xs tracking-tight">
              {loadingText}
            </p>
            <p className="text-[8px] text-slate-400 mt-2 text-center uppercase font-black tracking-widest animate-pulse">
              Mohon Tunggu Sebentar
            </p>
          </div>
        </div>
      )}

      {/* Bottom Floating Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-150 z-20 px-6 py-2.5 shadow-xl max-w-md mx-auto rounded-t-3xl">
        <div className="flex justify-between items-center gap-1">
          <button 
            onClick={() => {
              setCurrentView('dashboard');
              setGasNotification(null);
              setVehicleNotification(null);
            }} 
            className={`flex flex-col items-center space-y-1 px-3 py-1.5 rounded-2xl transition-all cursor-pointer ${
              currentView === 'dashboard' ? 'text-emerald-600 bg-emerald-50 font-bold' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Compass className="h-5 w-5" />
            <span className="text-[9px] tracking-tight">Dashboard</span>
          </button>

          <button 
            onClick={() => {
              setCurrentView('gas-form');
              setGasNotification(null);
            }} 
            className={`flex flex-col items-center space-y-1 px-3 py-1.5 rounded-2xl transition-all cursor-pointer ${
              currentView === 'gas-form' ? 'text-emerald-600 bg-emerald-50 font-bold' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <FileText className="h-5 w-5" />
            <span className="text-[9px] tracking-tight">Kirim Gas</span>
          </button>

          <button 
            onClick={() => {
              setCurrentView('vehicle-form');
              setVehicleNotification(null);
            }} 
            className={`flex flex-col items-center space-y-1 px-3 py-1.5 rounded-2xl transition-all cursor-pointer ${
              currentView === 'vehicle-form' ? 'text-indigo-600 bg-indigo-50 font-bold' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Car className="h-5 w-5" />
            <span className="text-[9px] tracking-tight">Inspeksi</span>
          </button>

          <button 
            onClick={() => {
              setCurrentView('history');
              setHistoryTab('gas');
            }} 
            className={`flex flex-col items-center space-y-1 px-3 py-1.5 rounded-2xl transition-all cursor-pointer ${
              currentView === 'history' ? 'text-blue-600 bg-blue-50 font-bold' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <History className="h-5 w-5" />
            <span className="text-[9px] tracking-tight">Riwayat</span>
          </button>
        </div>
      </nav>

    </div>
  );
}
