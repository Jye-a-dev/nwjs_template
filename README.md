# NW.js Desktop Template

Mẫu khởi tạo ứng dụng desktop đa nền tảng sử dụng **NW.js**, **Vite**, **React 19**, **TypeScript Strict** và **Tailwind CSS v4** theo kiến trúc tách biệt Background Node Script và Renderer UI với lớp IPC Bridge được kiểm chứng bằng **Zod**.

## 1. Công nghệ & Phiên bản đã cài đặt

- **Desktop Runtime & Packaging:** `nw` (`0.122.0`), `nw-builder` (`4.28.0`)
- **Frontend:** `react` (`19.3.1`), `react-dom` (`19.3.1`), `vite` (`8.4.4`), `@vitejs/plugin-react` (`6.3.1`)
- **Styling & Icons:** `tailwindcss` (`4.3.5`), `@tailwindcss/vite` (`4.3.5`), `clsx` (`2.1.1`), `tailwind-merge` (`3.7.3`), `lucide-react` (`1.94.0`)
- **Validation & Type Safety:** `zod` (`4.6.7`), `typescript` (`6.0.3`), `@types/node` (`26.6.12`), `@types/react` (`19.3.4`), `@types/react-dom` (`19.3.0`)
- **Code Quality & Git Hooks:** `eslint` (`10.17.0`), `@eslint/js` (`10.0.1`), `typescript-eslint` (`8.76.0`), `eslint-plugin-react-hooks` (`7.1.1`), `eslint-config-prettier` (`10.2.0`), `prettier` (`3.10.3`), `prettier-plugin-tailwindcss` (`0.8.1`), `husky` (`9.1.7`), `lint-staged` (`17.7.1`), `@commitlint/cli` (`21.3.0`), `@commitlint/config-conventional` (`21.3.0`)

## 2. Cấu trúc thư mục

```text
nwjs_template/
├── .github/pull_request_template.md
├── .husky/
│   ├── commit-msg
│   └── pre-commit
├── .vscode/
│   ├── extensions.json
│   └── settings.json
├── scripts/
│   └── package.mjs                # Đóng gói NW.js bằng nw-builder (hỗ trợ --dry-run)
├── src/
│   ├── shared/
│   │   └── ipc-contracts.ts       # Zod schemas & interface dùng chung cho IPC
│   ├── main/
│   │   ├── bg-script.ts           # Entrypoint background Node script của NW.js
│   │   └── services/
│   │       └── system.service.ts  # Tầng dịch vụ Node (os, fs, process)
│   └── renderer/
│       ├── features/example/      # Feature-Based Hybrid (components, ipc, schemas, services, types)
│       ├── lib/ipc-bridge.ts      # Lớp IPC Bridge duy nhất phía Renderer
│       ├── utils/cn.ts            # Tiện ích gộp class Tailwind
│       ├── App.tsx
│       ├── index.css
│       └── main.tsx
├── .env.example
├── eslint.config.mjs
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.main.json
└── vite.config.ts
```

## 3. Kiến trúc & Bảo mật IPC

- **Tách biệt ngữ cảnh:** Toàn bộ lời gọi Node.js (`node:os`, `node:fs`, `node:path`) chỉ nằm trong `src/main/services/` và được đăng ký qua `src/main/bg-script.ts`.
- **Cấm gọi trực tiếp trong UI:** ESLint (`eslint.config.mjs`) chặn import các module Node trong `src/renderer/App.tsx` và `src/renderer/features/**/components/**`.
- **Zod Validation:** Mọi payload gửi/nhận giữa Renderer và Background script qua `src/renderer/lib/ipc-bridge.ts` đều được parse qua schema của `zod` trong `src/shared/ipc-contracts.ts` (minh họa qua 2 lệnh `getSystemInfo` và `ping`).

## 4. Cài đặt & Biến môi trường

1. Sử dụng Node.js phiên bản `22` (xem `.nvmrc`).
2. Sao chép `.env.example` thành `.env` (mặc định `PORT=7000`):
   ```bash
   cp .env.example .env
   ```
3. Cài đặt thư viện:
   ```bash
   npm install
   ```

## 5. Các lệnh phát triển & Đóng gói

- `npm run dev` — Chạy Vite dev server tại `http://localhost:7000` (đọc `PORT` từ `.env` qua `loadEnv`).
- `npm run type-check` — Kiểm tra TypeScript Strict cho cả Renderer (`tsconfig.json`) và Main (`tsconfig.main.json`).
- `npm run lint` — Kiểm tra ESLint Flat Config.
- `npm run format` — Định dạng mã nguồn bằng Prettier + `prettier-plugin-tailwindcss`.
- `npm run build` — Biên dịch Background script (`dist/main/`) và Renderer (`dist/renderer/`).
- `npm run package` — Đóng gói ứng dụng desktop NW.js vào thư mục `build/` bằng `nw-builder`.

## 6. Quy chuẩn Git & AI Context

- Repository tích hợp sẵn **Husky**, **lint-staged** (tự động lint & format khi commit) và **Commitlint** theo chuẩn **Conventional Commits**.
- Quy tắc dành cho AI Assistant được định nghĩa tập trung trong `AGENTS.md` (và `CLAUDE.md` tham chiếu `@AGENTS.md`).
