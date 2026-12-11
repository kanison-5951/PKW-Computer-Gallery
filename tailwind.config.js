/** @type {import('tailwindcss').Config} */
// Tailwind v3 (รุ่นเดียวกับ cdn.tailwindcss.com ที่ใช้อยู่เดิม หน้าตาเว็บจึงไม่เปลี่ยน)
module.exports = {
  // คลาสทั้งหมดอยู่ใน index.html (รวมถึงใน template string ของ JavaScript)
  content: ['./index.html'],
  theme: { extend: {} },
  plugins: []
};
