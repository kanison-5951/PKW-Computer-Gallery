// ตั้งค่าการเชื่อมต่อ Supabase
// ดูค่าได้ที่ Supabase Dashboard > Project Settings > API
// - SUPABASE_URL      = Project URL
// - SUPABASE_ANON_KEY = anon / public key (เปิดเผยในหน้าเว็บได้ เพราะสิทธิ์ถูกควบคุมด้วย RLS)
// ห้ามใส่ service_role key ในไฟล์นี้เด็ดขาด
window.PKW_CONFIG = {
  SUPABASE_URL: "https://cbczyjamwzfdotruxqot.supabase.co/",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNiY3p5amFtd3pmZG90cnV4cW90Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5NTYyMjAsImV4cCI6MjExMjUzMjIyMH0.AA_Oe-yM_WrmSPBG-BbQm656ImPTcuvTQ_ZLuKsb-Qw",

  // URL ของ Google Apps Script เดิม ใช้สำหรับปุ่ม "นำเข้าข้อมูลจากระบบเดิม" (ลบทิ้งได้หลังย้ายข้อมูลเสร็จ)
  LEGACY_WEB_APP_URL: "https://script.google.com/macros/s/AKfycbym6EQUCilB2h-MkhMxeP1o_xcTCZFQ8i5SN7pWUJXlrd5WDLCs4PzcuPY5yjwEElNNmA/exec"
};
