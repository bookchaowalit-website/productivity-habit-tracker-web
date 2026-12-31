# 01 — Business process (As-Is / To-Be)

productivity-habit-tracker-web (Habit Patchbay) คือตารางนิสัย 14 วันฝั่งเบราว์เซอร์ ผู้ใช้เพิ่ม/เปลี่ยนชื่อ/ลบเลน กดติ๊กรายวัน และดู streak โดยข้อมูลอยู่ใน `localStorage` (`habit-tracker-v2`) เท่านั้น ลบแล้วมี Undo (6 วินาทีนับจากการลบล่าสุด หยุดนับขณะโฟกัสอยู่ใน toast) มี `/api/mcp` แบบ stateless ที่ให้เลนเริ่มต้นและคำนวณ streak จากวันที่ผู้เรียกส่งมา

Last reviewed: 2026-11-28 · commit `6e9aef9`

## As-Is (จากโค้ดวันนี้)

```mermaid
flowchart LR
  V["Visitor opens /"] --> SRV["server and static build render without a date"]
  SRV --> TODAY["todayStore: local date in browser, refreshed every 60 s"]
  TODAY --> LOAD["habitStore: read localStorage habit-tracker-v2"]
  LOAD --> PARSE{"parseHabits: usable array?"}
  PARSE -->|"nothing saved or wrong shape"| SEED["3 starter lanes"]
  PARSE -->|yes| KEEP["keep valid lanes; ignore bad lanes and bad check keys"]
  SEED --> GRID["grid of last 14 days, Today and 14-day signals, streaks"]
  KEEP --> GRID
  GRID --> TICK["tap a cell in the 14 days: set that day to the state chosen from the screen"]
  GRID --> TODAYBOX["Today checkbox: reads the date at the tap, a box still showing yesterday only ticks the new day"]
  GRID --> ADD["add lane: max 60 chars; blank, duplicate, or a name waiting in Undo is refused"]
  GRID --> REN["rename lane, history kept; same name rules"]
  GRID --> REM["remove lane: Undo toast 6 s from the latest removal, paused while focused; one batch restores all with check-ins"]
  TICK --> SAVE
  TODAYBOX --> SAVE["write on latest saved data + storage event to other tabs"]
  ADD --> SAVE
  REN --> SAVE
  REM --> SAVE
  SAVE -->|"storage blocked or full"| MEM["kept in memory for this tab, lost on reload"]
  MCP["POST /api/mcp"] --> RPC["JSON-RPC initialize, tools/list, tools/call"]
  RPC --> T1["get_starter_lanes"]
  RPC --> T2["streak(checked days, today) with the page's streak rule"]
  RPC -->|"bad JSON, unknown method or tool, bad date format"| E["400 JSON-RPC error"]
```

Sources: `app/page.tsx`, `lib/habits.ts`, `lib/local-store.ts`, `app/api/mcp/route.ts`, `lib/sentry.ts`, `PRODUCT.md`

ข้อเท็จจริงจากโค้ด:

- เซิร์ฟเวอร์อ่าน `localStorage` ของผู้ใช้ไม่ได้ แต่ `streak` ประมวลผลวันที่ที่ผู้เรียกส่งมาใน request ได้ ตรวจเพียงรูปแบบ `YYYY-MM-DD` ไม่ตรวจว่าเป็นวันจริง (เช่น `2026-02-30` ผ่าน)
- ล้าง site data แล้วข้อมูลหาย แต่ถ้าล้างขณะแท็บที่โหลดนิสัยแล้วยังเปิดอยู่ แท็บนั้นยังถือข้อมูลเดิมในหน่วยความจำและการติ๊กหรือแก้ไขครั้งถัดไปอาจเขียนกลับลง storage ได้ ไม่มีบัญชี ซิงก์ การเตือน หรือกราฟ
- ข้อมูลนิสัยไม่ออกจากเบราว์เซอร์ ยกเว้นรายงาน error ไป Sentry เมื่อมี `NEXT_PUBLIC_SENTRY_DSN` (`beforeSend` ลบ request, user, breadcrumbs, extra, ตัด query/hash ใน URL และข้อความ error, ไม่ส่ง performance transaction)
- เช็กที่เก่ากว่า 14 วันยังถูกเก็บแต่ไม่แสดง
- ความไม่ตรงกันชั่วคราวระหว่างหลายแท็บ และกรณี Undo ที่ชื่อชนกัน เป็นข้อจำกัดที่รับไว้แล้วใน `PRODUCT.md` §Known limits
- Vercel Git link ของโปรเจกต์ `bookchaowalit-habit-tracker-frontend` ชี้ repo นี้ branch production `main` (ตรวจผ่าน Vercel API 2026-11-28) push ไป main จึง deploy; production = `6e9aef9` ส่วน main HEAD `d7fc4ee` ล้ำหน้าเฉพาะ commit ใน `docs/`

## To-Be (ไม่มี)

ไม่มี To-Be ที่เขียนไว้ `PRODUCT.md` §Known limits เป็นรายการข้อจำกัดที่รับไว้ (รวมถึงการตัดสินใจ 2026-11-18 ว่าไม่ทำถังขยะ) ไม่ได้เป็นสถานะเป้าหมาย

## Gap

| ID | As-Is → To-Be | Status | Owner | Evidence |
|---|---|---|---|---|
| G1 | push ไป main ไม่ deploy (Vercel Git link ชี้ repo เก่า ตาม PRODUCT.md 2026-10-23) → push = deploy | done | owner | `PRODUCT.md` §Live URL and deploy state, owner action D9; Vercel API 2026-11-28: project `bookchaowalit-habit-tracker-frontend` Git link → `bookchaowalit-website/productivity-habit-tracker-web`, production branch `main` |
| G2 | ไม่มี To-Be ของกระบวนการ (เช่น การเตือน ประวัติเกิน 14 วัน กราฟ) → owner กำหนด | decide | owner | `PRODUCT.md` §What does not work |

## Open questions

- ไม่มีคำถามค้างเรื่อง deploy (production ตรงกับ commit ที่ review)
