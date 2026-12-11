# PKW-Computer-Gallery
เว็บไซต์รวบรวมและแสดงผลงานคอมพิวเตอร์ ครูคณิศร เสมพืช โรงเรียนภูเก็ตวิทยาลัย

ฐานข้อมูล: **Supabase** (PostgreSQL + Auth + Storage) เว็บเป็นไฟล์ static ทั้งหมด ไม่ต้องมีเซิร์ฟเวอร์

## ไฟล์สำคัญ
| ไฟล์ | หน้าที่ |
|---|---|
| `index.html` | หน้าเว็บทั้งหมด |
| `config.js` | URL และ anon key ของ Supabase |
| `supabase/schema.sql` | สร้างตาราง, สิทธิ์ (RLS) และ bucket เก็บรูปปก |

## ตั้งค่าครั้งแรก
1. สร้างโปรเจกต์ใหม่ที่ https://supabase.com
2. **SQL Editor** → วางเนื้อหา `supabase/schema.sql` ทั้งไฟล์ → **Run**
3. **Authentication → Users → Add user** สร้างบัญชีครู (อีเมล + รหัสผ่าน, ติ๊ก Auto Confirm)
4. กลับไปที่ **SQL Editor** แล้วรัน (เปลี่ยนเป็นอีเมลที่สร้างในข้อ 3):
   ```sql
   insert into public.admins (email) values ('อีเมลครู');
   ```
5. (แนะนำ) **Authentication → Sign In / Providers** ปิด *Allow new users to sign up*
6. **Project Settings → API** คัดลอก *Project URL* และ *anon public key* มาใส่ใน `config.js`
   (ห้ามใช้ `service_role` key)

## ย้ายข้อมูลจาก Google Sheets เดิม
เปิดเว็บ → **สำหรับครู** → เข้าสู่ระบบ → แท็บ **📥 นำเข้าข้อมูลเดิม** → **เริ่มนำเข้าข้อมูล**
ระบบจะข้ามรายการที่มีอยู่แล้ว จึงกดซ้ำได้ เมื่อย้ายเสร็จลบ `LEGACY_WEB_APP_URL` ใน `config.js` ได้

## กันโปรเจกต์ถูกหยุด และสำรองข้อมูลอัตโนมัติ (GitHub Actions)
| Workflow | ทำอะไร | เมื่อไร |
|---|---|---|
| `supabase-keepalive.yml` | เรียกข้อมูลจาก Supabase 1 ครั้ง เพื่อไม่ให้โปรเจกต์ฟรีถูกหยุด | ทุก 3 วัน |
| `supabase-backup.yml` | สำรองตาราง `subjects`, `projects` (JSON + CSV) และรูปปกทั้งหมด เก็บเป็น Artifact 90 วัน แล้วบันทึก `backups/status.json` ลง repo | ทุกวันอาทิตย์ 03:00 |

การ commit `backups/status.json` ทุกสัปดาห์ช่วยให้ repo มีความเคลื่อนไหว เพราะ GitHub จะปิด workflow แบบตั้งเวลาเองถ้า repo เงียบเกิน 60 วัน

### ตั้งค่า (ครั้งเดียว)
1. อัปโหลดโฟลเดอร์ `.github/` และ `scripts/` ขึ้น repo บน GitHub
2. ใน repo ไปที่ **Settings → Secrets and variables → Actions → New repository secret** เพิ่ม 2 ค่า (ค่าเดียวกับใน `config.js`):
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
3. **Settings → Actions → General → Workflow permissions** เลือก *Read and write permissions* แล้ว Save
4. แท็บ **Actions** → เลือก *Supabase keep-alive* → **Run workflow** แล้วทำแบบเดียวกันกับ *Supabase backup* เพื่อทดสอบ

ถ้า workflow ล้มเหลว GitHub จะส่งอีเมลแจ้งเจ้าของ repo (เช่น โปรเจกต์ถูกหยุดไปแล้ว ให้เข้า Supabase Dashboard แล้วกด Restore)

### ดาวน์โหลดและกู้คืนข้อมูลสำรอง
ดาวน์โหลด: แท็บ **Actions** → *Supabase backup* → เลือกรอบที่ต้องการ → ส่วน **Artifacts** ด้านล่าง

ในไฟล์ zip มี `data.json`, `subjects.csv`, `projects.csv` และโฟลเดอร์ `covers/` (CSV เปิดดูด้วย Google Sheets ได้ภาษาไทยไม่เพี้ยน)

กู้คืน (เช่น เมื่อสร้างโปรเจกต์ Supabase ใหม่):
1. รัน `supabase/schema.sql` และตั้งค่าตามหัวข้อ "ตั้งค่าครั้งแรก"
2. **Table Editor** → ตาราง `subjects` → **Insert → Import data from CSV** เลือก `subjects.csv` แล้วทำแบบเดียวกันกับ `projects` และ `projects.csv`
3. รันใน SQL Editor เพื่อให้ id ถัดไปต่อจากข้อมูลที่นำเข้า:
   ```sql
   select setval(pg_get_serial_sequence('public.subjects', 'id'), coalesce((select max(id) from public.subjects), 1));
   select setval(pg_get_serial_sequence('public.projects', 'id'), coalesce((select max(id) from public.projects), 1));
   ```
4. **Storage → covers** อัปโหลดไฟล์ในโฟลเดอร์ `covers/` โดยคงโฟลเดอร์ย่อยเดิม (เช่น `2026/...`) ลิงก์รูปในข้อมูลจะใช้ได้ทันที
   ถ้า Project URL ใหม่ต่างจากเดิม ต้องแทนที่ URL เดิมในคอลัมน์ `cover` ด้วย

## อัปเดตฐานข้อมูล (เมื่อโค้ดเพิ่มความสามารถใหม่)
รัน `supabase/schema.sql` ทั้งไฟล์อีกครั้งใน SQL Editor ได้เสมอ ไฟล์นี้รันซ้ำได้โดยไม่กระทบข้อมูลเดิม
(รุ่น v2 เพิ่ม `subject_id`, ยอดเข้าชม, ยอดถูกใจ และจับคู่ผลงานเดิมกับรายวิชาให้อัตโนมัติ)

## ลิงก์แชร์
- ผลงาน: `https://ที่อยู่เว็บ/?id=123` (ปุ่ม "🔗 คัดลอกลิงก์" ในหน้ารายละเอียดผลงาน)
- พอร์ตโฟลิโอนักเรียน: `https://ที่อยู่เว็บ/?student=ชื่อนักเรียน` (ปุ่มด้านบนรายการผลงานของนักเรียน)

ภาพตัวอย่างเวลาแชร์ใน LINE / Facebook มาจาก meta `og:*` ใน `index.html` ซึ่งเป็นภาพเดียวกันทั้งเว็บ (เว็บ static สร้างภาพแยกต่อผลงานไม่ได้)
ต้องแก้ `https://SITE-URL/` ใน `index.html` เป็นที่อยู่เว็บจริงก่อน

## Tailwind CSS
หน้าเว็บใช้ไฟล์ `assets/tailwind.css` ที่ build แล้ว (Tailwind v3.4) แทน CDN
**ทุกครั้งที่เพิ่มหรือเปลี่ยนคลาส Tailwind ใน `index.html` ต้อง build ใหม่** ไม่งั้นคลาสใหม่จะไม่มีผล

แบบไม่ต้องมี Node.js: ดาวน์โหลด `tailwindcss-windows-x64.exe` จาก
https://github.com/tailwindlabs/tailwindcss/releases/tag/v3.4.17 แล้วรันในโฟลเดอร์โปรเจกต์:
```powershell
.\tailwindcss-windows-x64.exe -c .\tailwind.config.js -i .\src\tailwind.css -o .\assets\tailwind.css --minify
```

แบบมี [Node.js](https://nodejs.org):
```powershell
npm install
npm run build:css
```

## การทำงาน
- ทุกคนอ่านผลงานและรายวิชาได้
- เพิ่ม/แก้ไข/ลบ ได้เฉพาะบัญชีที่อยู่ในตาราง `admins` (บังคับด้วย Row Level Security ฝั่งฐานข้อมูล)
- รูปปกอัปโหลดไปที่ Storage bucket `covers` แล้วเก็บเป็น URL ในตาราง `projects`
