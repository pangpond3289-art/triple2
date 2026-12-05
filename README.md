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
> และตั้งค่า env ชุดเดียวกันใน Vercel Project → Settings → Environment Variables
> พร้อม `DB_SSL=true` หากผู้ให้บริการบังคับ TLS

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

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
