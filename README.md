This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Database (MySQL)

โปรเจกต์นี้ใช้ MySQL/MariaDB ฐานข้อมูลชื่อ `triple2`

### โครงสร้างตาราง

| ตาราง | หน้าที่ |
|---|---|
| `employees` | ข้อมูลพนักงานและอัตราค่าแรง |
| `work_logs` | บันทึกงาน / OT (1 พนักงาน ต่อ 1 วัน) |
| `advances` | เบิกเงินล่วงหน้า |

`work_logs.emp_id` และ `advances.emp_id` เป็น Foreign Key ชี้ไปที่ `employees.id`
โดยใช้ `ON DELETE RESTRICT` (ลบพนักงานที่มีประวัติไม่ได้)

> ระบบจ่ายค่าแรงเป็นงวด (1–15 / 16–สิ้นเดือน) จึงไม่มีคอลัมน์ `paid` ใน `work_logs` และ `advances`
> หากฐานข้อมูลเดิมยังมีคอลัมน์นี้ ให้รัน [`db/migrations/001_remove_paid.sql`](db/migrations/001_remove_paid.sql)

### วิธีสร้างตาราง

เปิด phpMyAdmin เลือกฐานข้อมูล `triple2` → แท็บ SQL → วางไฟล์ [`db/schema.sql`](db/schema.sql) → Run

หรือใช้ MySQL client:

```bash
mysql -u root -p < db/schema.sql
```

### ข้อมูลตัวอย่าง

รัน [`db/seed.sql`](db/seed.sql) ผ่าน phpMyAdmin (แท็บ SQL) เพื่อเพิ่มข้อมูลทดสอบ:

- พนักงาน 5 คน (ชื่อเล่น/ชื่อจริง/เลขเอกสาร/อัตราค่าแรง)
- บันทึกงาน 13 รายการ (พ.ย.–ธ.ค. 2026)
- เบิกเงินล่วงหน้า 6 รายการ

> `id_card` เก็บเป็น `VARCHAR(20)` รองรับทั้งเลขบัตรประชาชน พาสปอร์ต และใบอนุญาตทำงาน
> ไม่บังคับ 13 หลัก และรักษาเลข 0 นำหน้าได้

## API Routes

ทุก endpoint อยู่ใต้ `/api` และตอบกลับเป็น JSON (UTF-8)
request body รับได้ทั้ง camelCase และ snake_case แต่ response ใช้ camelCase

| Method | Path | หน้าที่ |
|---|---|---|
| `GET` | `/api/payroll` | ดึง `employees` + `workLogs` + `advances` ทั้งหมด |
| `POST` | `/api/work-logs` | บันทึก/อัปเดตงาน (upsert ตาม `emp_id` + `work_date`) |
| `POST` | `/api/advances` | เพิ่มรายการเบิกเงิน |
| `POST` | `/api/employees` | เพิ่มพนักงาน |
| `PUT` | `/api/items/{type}/{id}` | แก้ไข work / advance / employee |
| `DELETE` | `/api/items/{type}/{id}` | ลบ work / advance / employee |

`{type}` รับค่า `work` | `advance` | `employee`

### ตัวอย่าง

```bash
# ดึงข้อมูลทั้งหมด
curl http://localhost:3000/api/payroll

# บันทึกงาน (ถ้ามี emp_id + date เดิม จะอัปเดตแถวเดิม)
curl -X POST http://localhost:3000/api/work-logs \
  -H "Content-Type: application/json" \
  -d '{"empId":"emp_1765000000001","date":"2026-12-06","location":"bkk","normalAmount":600,"otAmount":0,"workType":"full","site":"คอนโดพระราม 2"}'

# แก้ไขหมายเหตุของรายการงาน
curl -X PUT http://localhost:3000/api/items/work/w_20261201_001 \
  -H "Content-Type: application/json" \
  -d '{"note":"แก้ไขหมายเหตุ"}'
```

### กฎสำคัญ

- `POST /api/work-logs` คืน `isUpdate: true` เมื่ออัปเดตแถวเดิม (ไม่สร้างแถวซ้ำ)
- `POST /api/advances` ซ้ำ (`emp_id` + `date` + `amount`) → `409 { success: false, duplicate: true }`
- `POST /api/employees` ชื่อเล่นซ้ำ (ไม่สนตัวพิมพ์เล็ก-ใหญ่) หรือเลขเอกสารซ้ำ → `409`
- `idCard` ต้องส่งเป็น **string** เพื่อรักษาเลข 0 นำหน้า; ส่ง `""` หรือไม่ส่ง = เก็บ `NULL`
- `DELETE` พนักงานที่มีประวัติงาน/เบิกเงิน → `409` (FK `ON DELETE RESTRICT`)
- รหัสใหม่ (`emp_...`, `w_...`, `adv_...`) generate ฝั่งเซิร์ฟเวอร์ ไม่รับ `id` จาก client

### Status codes

| Code | ความหมาย |
|---|---|
| `200` | สำเร็จ (GET / PUT / DELETE / POST work-logs) |
| `201` | สร้างใหม่ (advance / employee) |
| `400` | ข้อมูลไม่ถูกต้อง |
| `404` | ไม่พบข้อมูล |
| `409` | ข้อมูลซ้ำ หรือลบไม่ได้เพราะมีข้อมูลอ้างอิง |
| `503` | เชื่อมต่อฐานข้อมูลไม่ได้ |
| `500` | ข้อผิดพลาดภายในเซิร์ฟเวอร์ |

### Environment variables

คัดลอก `.env.example` เป็น `.env.local` แล้วแก้ค่าให้ตรงกับเครื่อง:

```bash
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=triple2
DB_POOL_LIMIT=5
DB_SSL=false
```

### การเชื่อมต่อในโค้ด

ใช้ connection pool จาก `lib/db.ts` (lazy singleton เหมาะกับ Vercel Serverless):

```ts
import { getPool } from "@/lib/db";

const [rows] = await getPool().query("SELECT * FROM employees");
```

> **Deploy บน Vercel:** Vercel มองไม่เห็น MySQL บน `localhost` ของเครื่องคุณ
> ต้องใช้ MySQL ที่เข้าถึงจากอินเทอร์เน็ตได้ (managed MySQL หรือ VPS)
> ดูขั้นตอนทั้งหมดที่หัวข้อ [Deploy บน Vercel](#deploy-บน-vercel) ด้านล่าง

## หน้าจอการใช้งาน (Phase 3 UI)

หน้า `/` เป็นแอปบันทึกค่าแรงแบบ client-side (ดึงข้อมูลจาก `GET /api/payroll`
ครั้งแรกแล้ว refetch หลังทุกครั้งที่มีการแก้ไข) รองรับทั้งมือถือ (การ์ด)
และเดสก์ท็อป (ตาราง) ธีมสีชมพู Bloom / เลมอน / พื้นหลังครีม ฟอนต์ Kanit

### โครงสร้างคอมโพเนนต์

| ไฟล์ | หน้าที่ |
|---|---|
| `components/payroll/PayrollApp.tsx` | orchestrator: state, fetch, mutation, toast, modal, export |
| `components/payroll/AppHeader.tsx` | หัวแอป + ปุ่มเพิ่มพนักงาน + ตัวเลือกงวด |
| `components/payroll/PeriodDropdown.tsx` | เลือกงวด (1–15 / 16–สิ้นเดือน) และ "แสดงทุกงวด" |
| `components/payroll/QuickActions.tsx` | ปุ่ม "บันทึกงาน / OT" และ "เบิกเงินล่วงหน้า" |
| `components/payroll/EmployeeFilter.tsx` | กรองดูพนักงานรายคน / ทุกคน |
| `components/payroll/EmployeeCard.tsx` | การ์ดต่อพนักงาน + สรุปรายได้/เบิก/สุทธิ |
| `components/payroll/WorkLogTable.tsx` | ตารางงาน (เดสก์ท็อป) พร้อมแถวรวม |
| `components/payroll/WorkLogMobileList.tsx` | การ์ดงาน (มือถือ) |
| `components/payroll/ExportSheet.tsx` | เลย์เอาต์สำหรับจับภาพเป็น `.jpg` |
| `components/payroll/modals/*` | Modal บันทึก/แก้ไขงาน, เบิกเงิน, พนักงาน, ประวัติเบิก |
| `components/payroll/Toast.tsx` | แจ้งเตือนสถานะสำเร็จ / ผิดพลาด / คำเตือน |
| `components/payroll/ConfirmDialog.tsx` | ยืนยันการลบ (แทน `window.confirm`) |

### ตรรกะการคำนวณ (`lib/payroll-calc.ts`)

- **ค่าแรงปกติ**: เต็มวัน = เรทตามสถานที่ (กทม. / ต่างจังหวัด), ครึ่งวัน = 50% ของเรท,
  ระบุเอง (manual) หรือไม่มี (0)
- **OT**: `(เรทเต็มวัน ÷ 8) × 1.5` ต่อชั่วโมง คิดตามชั่วโมง + นาที ปัดทศนิยม 2 ตำแหน่ง
  หรือระบุจำนวนเงินเอง / ไม่มี OT
- **หมายเหตุ OT อัตโนมัติ**: ถ้าไม่ได้กรอกหมายเหตุ ระบบสร้างข้อความ เช่น `OT 2 ชม. 30 นาที`
- **ตัดงวด**: วันที่ 1–15 และ 16–สิ้นเดือน (ปี พ.ศ. +543)
- **สุทธิต้องจ่ายจริง** = `max(0, รายได้รวม − เบิกเงินล่วงหน้ารวม)`
- หลังบันทึกงาน/เบิกเงิน ระบบสลับไปยังงวดของวันที่บันทึกให้อัตโนมัติ

### การบันทึกรูปภาพ

ปุ่ม "บันทึกรูป" ในแต่ละการ์ดจะจับภาพ `ExportSheet` (เฉพาะพนักงาน + งวดที่เลือก)
ด้วย [`html-to-image`](https://github.com/bubkoo/html-to-image) (`toJpeg`, `pixelRatio 2`,
quality 0.95) แล้วดาวน์โหลดเป็นไฟล์ `payroll_<ชื่อเล่น>_<งวด>.jpg`
โดยรอ `document.fonts.ready` ก่อนจับภาพเพื่อให้ฟอนต์ Kanit โหลดครบ

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy บน Vercel

แอปนี้ใช้ MySQL ภายนอก Vercel จึงต้องมี **MySQL บน cloud** ก่อน deploy
(ฐานข้อมูลบน `127.0.0.1` ของเครื่องคุณ Vercel เชื่อมต่อไม่ได้)

### ตัวเลือกฐานข้อมูล cloud

| ผู้ให้บริการ | ค่าใช้จ่าย | จุดเด่น | ข้อควรรู้ |
|---|---|---|---|
| **TiDB Cloud Starter** (แนะนำ) | ฟรี 5 GiB + 50M RU/เดือน | MySQL-compatible, มี region Singapore, scale to zero | ไม่มี SLA สำหรับ free tier, ต้องเปิด TLS |
| Railway MySQL | เครดิตฟรี $5/เดือน | ตั้งง่าย เป็น MySQL 8 จริง | service sleep เมื่อไม่มีคนใช้, อาจมี cold start |
| Aiven MySQL | $5/เดือน (Developer) | managed, มี backup | ไม่มี free tier สำหรับ MySQL |

> หมายเหตุ: Vercel **Hobby** อนุญาตให้ใช้ส่วนตัว/ไม่ใช่เชิงพาณิชย์เท่านั้น
> ถ้าระบบนี้ใช้งานจริงในธุรกิจ ควรอัปเกรดเป็น Vercel **Pro**

### 1) สร้างฐานข้อมูล cloud

**TiDB Cloud Starter**

1. สมัคร/ล็อกอินที่ <https://tidbcloud.com> → Create Cluster → **Starter**
2. เลือก region **Singapore (ap-southeast-1)** เพื่อให้ใกล้ Vercel `sin1` และผู้ใช้ในไทย
3. สร้างเสร็จ กด **Connect** แล้วจดค่า:
   - Host (`gateway01.ap-southeast-1.prod.aws.tidbcloud.com`)
   - Port (`4000`)
   - User (`xxxxxxxx.root`)
   - Password
   - Database (`triple2` — สร้างใหม่ได้จาก SQL editor)

**Railway MySQL**

1. <https://railway.com> → New Project → Deploy MySQL
2. เปิด service → Variables/Connect → จด `MYSQLHOST`, `MYSQLPORT`, `MYSQLUSER`, `MYSQLPASSWORD`, `MYSQLDATABASE`
3. เปิด Public Networking ถ้าจะเชื่อมจาก Vercel

### 2) สร้างตารางและนำเข้าข้อมูล

รัน `db/schema.sql` กับฐานข้อมูล cloud (สร้าง database `triple2` ให้อัตโนมัติ):

```bash
mysql -h <HOST> -P <PORT> -u <USER> -p < db/schema.sql
```

ถ้าต้องการย้ายข้อมูลจริงจากเครื่องLocal (XAMPP) ขึ้น cloud:

```powershell
# 1) dump ข้อมูลจากเครื่องนี้ (ไม่รวม CREATE DATABASE เพื่อ import เข้า DB ปลายทาง)
C:\xampp\mysql\bin\mysqldump.exe -h 127.0.0.1 -u root --single-transaction `
  --default-character-set=utf8mb4 --no-tablespaces triple2 > triple2-data.sql

# 2) import เข้า cloud
C:\xampp\mysql\bin\mysql.exe -h <HOST> -P <PORT> -u <USER> -p triple2 < triple2-data.sql
```

หรือจะเริ่มจากข้อมูลตัวอย่าง `db/seed.sql` แทนก็ได้ (อย่ารัน `seed.sql` ทับข้อมูลจริง)

### 3) ตั้งค่า Environment Variables บน Vercel

ตั้งค่าชุดเดียวกับ `.env.local` แต่เปลี่ยนเป็นค่าของ cloud:

```bash
DB_HOST=<cloud host>
DB_PORT=4000                 # TiDB; Railway ใช้ค่าจาก MYSQLPORT
DB_USER=<cloud user>
DB_PASSWORD=<cloud password>
DB_NAME=triple2
DB_POOL_LIMIT=2              # serverless ควรใช้ pool เล็ก
DB_SSL=true                  # TiDB/PlanetScale; Railway ใช้ require
```

ผ่าน CLI (ต้อง login ก่อน):

```bash
vercel login
vercel link
vercel env add DB_HOST production
vercel env add DB_PORT production
vercel env add DB_USER production
vercel env add DB_PASSWORD production
vercel env add DB_NAME production
vercel env add DB_POOL_LIMIT production
vercel env add DB_SSL production
```

หรือตั้งผ่าน Dashboard: **Project → Settings → Environment Variables**
(ใส่ทั้ง Production / Preview ตามต้องการ)

### 4) Deploy

**ทาง CLI**

```bash
vercel --prod
```

**ทาง Git (auto-deploy)**

1. <https://vercel.com/new> → Import Git Repository → เลือก `pangpond3289-art/triple2`
2. ใส่ env ตามข้อ 3 → Deploy
3. หลังจากนี้ทุกครั้งที่ `git push` Vercel จะ deploy ให้อัตโนมัติ

ไฟล์ `vercel.json` ตั้ง region เป็น `sin1` (Singapore) ไว้แล้ว
ถ้าเปลี่ยน region ของฐานข้อมูล ควรแก้ค่านี้ให้ตรงกัน

### ตรวจสอบหลัง deploy

- เปิด `https://<project>.vercel.app` แล้วเพิ่ม/แก้ข้อมูลทดสอบ 1 รายการ
- เปิด `https://<project>.vercel.app/api/payroll` ต้องได้ JSON
  `{ "employees": [...], "workLogs": [...], "advances": [...] }`
- ถ้าได้ `503` ให้ตรวจ `DB_HOST`, `DB_PORT`, `DB_SSL` และ Public Networking ของ DB

### 5) สำรองข้อมูลอัตโนมัติ (Vercel Cron + Blob)

โปรเจกต์นี้มี backup อัตโนมัติของฐานข้อมูล TiDB เพิ่มจาก native backup:

- **เวลา:** ทุกวัน 19:00 UTC = **02:00 น. เวลาไทย** (`vercel.json` → `crons`)
- **ปลายทาง:** Vercel Blob store `triple2-backups` (private, region `sin1`)
- **รูปแบบ:** ไฟล์ SQL (schema + ข้อมูล 3 ตาราง) `backups/triple2-<timestamp>.sql`
- **เก็บย้อนหลัง:** 90 วัน (Vercel Blob ลบให้อัตโนมัติด้วย `ttlDays`)
- **ความปลอดภัย:** route ต้องมี `Authorization: Bearer <CRON_SECRET>`; Blob เป็น private

ตัวแปรที่ใช้:

```bash
CRON_SECRET=...              # ตั้งใน Vercel Production แล้ว
BLOB_READ_WRITE_TOKEN=...    # Vercel CLI เพิ่มให้เมื่อเชื่อม Blob store
```

ทดสอบเรียก backup เอง (ไม่ต้องรอ cron):

```bash
curl -H "Authorization: Bearer <CRON_SECRET>" \
  https://triple2.vercel.app/api/cron/backup
```

ผลลัพธ์ที่ดี:

```json
{ "success": true, "filename": "backups/triple2-....sql", "bytes": 12345,
  "counts": { "employees": 6, "work_logs": 13, "advances": 7 } }
```

ดูรายการ/ดาวน์โหลด backup:

- Vercel Dashboard → Project `triple2` → **Storage** → `triple2-backups`
- หรือ CLI: `vercel blob list` แล้ว `vercel blob get backups/<file>.sql`

วิธี restore:

1. ดาวน์โหลดไฟล์ `.sql` จาก Blob
2. สร้างฐานข้อมูลใหม่ (เช่น `triple2_restore`) — **อย่า import ทับฐานข้อมูลจริง**
3. import ด้วย MySQL client ที่รองรับ TLS:

```bash
mysql --ssl-mode=REQUIRED -h <HOST> -P 4000 -u <USER> -p \
  triple2_restore < triple2-....sql
```

4. ตรวจจำนวนแถวให้ตรงกับตอน backup แล้วจึงสลับ `DB_NAME` มาใช้ฐานข้อมูลที่ restore

> **TiDB native backup:** Starter (free) มี automatic backup วันละครั้ง แต่เก็บเพียง **1 วัน**
> ถ้าต้องการเก็บ 30 วัน ให้ตั้ง spending limit > 0 ใน TiDB Console → Data → Backup
> (อาจมีค่าใช้จ่ายเพิ่มเติม) — backup ผ่าน Vercel Blob ข้างต้นเก็บได้ 90 วันและอยู่คนละที่กับ TiDB

### ข้อควรระวัง

- `.env.local` ถูก `.gitignore` ไว้ ไม่ถูก push ขึ้น GitHub — ต้องตั้ง env บน Vercel แยก
- รหัสผ่านที่มีอักขระพิเศษ (`@`, `#`, `:`) ควรใส่ใน Dashboard หรือ `vercel env add` แบบ interactive
- ไฟล์ backup มีเลขบัตรประชาชน/ค่าแรง ต้องเก็บเป็น private และห้ามแชร์
- TiDB free tier มี native backup 1 วัน; โปรเจกต์นี้เพิ่ม backup 90 วันผ่าน Vercel Blob
- หลังเปลี่ยน schema ต้องรัน migration กับฐานข้อมูล cloud ด้วย ไม่ใช่แค่เครื่อง local

