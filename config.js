// ตั้งค่าการเชื่อมต่อ Supabase
// ดูค่าได้ที่ Supabase Dashboard > Project Settings > API
// - SUPABASE_URL      = Project URL
// - SUPABASE_ANON_KEY = anon / public key (เปิดเผยในหน้าเว็บได้ เพราะสิทธิ์ถูกควบคุมด้วย RLS)
// ห้ามใส่ service_role key ในไฟล์นี้เด็ดขาด
window.PKW_CONFIG = {
  SUPABASE_URL: "https://YOUR-PROJECT-REF.supabase.co",
  SUPABASE_ANON_KEY: "YOUR-ANON-KEY",

  // URL ของ Google Apps Script เดิม ใช้สำหรับปุ่ม "นำเข้าข้อมูลจากระบบเดิม" (ลบทิ้งได้หลังย้ายข้อมูลเสร็จ)
  LEGACY_WEB_APP_URL: "https://script.google.com/macros/s/AKfycbym6EQUCilB2h-MkhMxeP1o_xcTCZFQ8i5SN7pWUJXlrd5WDLCs4PzcuPY5yjwEElNNmA/exec"
};
