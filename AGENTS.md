# Quy tắc AI Agent — NW.js Desktop Template

## 1. Ngôn ngữ & Phạm vi

- Mọi giao tiếp, comment giải thích phức tạp và tài liệu đều sử dụng Tiếng Việt chuẩn kỹ thuật.
- Chỉ chỉnh sửa trong phạm vi dự án `nwjs_template`, không tạo thêm file `.md`, `.log` hoặc `.txt` thừa.

## 2. Kiến trúc & Bảo mật IPC (Bắt buộc)

- Tách biệt hoàn toàn **Background Node Script** (`src/main/`) và **Renderer UI** (`src/renderer/`).
- Tuyệt đối KHÔNG gọi `require('fs')`, `node:fs`, `node:os`, `node:path`, `child_process` hoặc `nw.Window` trực tiếp trong UI components (`src/renderer/App.tsx`, `src/renderer/features/**/components/**`).
- Mọi giao tiếp giữa Renderer và Node/NW.js PHẢI đi qua lớp Bridge/IPC duy nhất tại `src/renderer/lib/ipc-bridge.ts` và được validate đầu vào/đầu ra bằng **Zod** từ `src/shared/ipc-contracts.ts`.

## 3. Quy chuẩn Code & Styling

- Tuân thủ **TypeScript Strict** (`strict: true`, `noUncheckedIndexedAccess: true`), sử dụng path alias `@/*`.
- Giao diện dùng **React 19** + **Tailwind CSS v4** (`@import 'tailwindcss';`), gộp class bằng `cn()` (`src/renderer/utils/cn.ts`) và icon từ `lucide-react`.
- Cấu trúc feature theo mô hình Feature-Based Hybrid trong `src/renderer/features/<feature>/` (`components/`, `ipc/`, `schemas/`, `services/`, `types/`).
- Không hardcode cổng server; luôn đọc `PORT` từ `.env` qua `loadEnv` trong `vite.config.ts` (mặc định `7000`).

## 4. Kiểm thử & Chất lượng trước khi bàn giao

- Luôn chạy lần lượt và đảm bảo pass 100%:
  1. `npm run format`
  2. `npm run type-check`
  3. `npm run lint`
  4. `npm run build`
- Tuân thủ Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`).
