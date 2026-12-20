## Mô tả thay đổi

<!-- Tóm tắt ngắn gọn mục đích của PR này -->

## Loại thay đổi

- [ ] `feat`: Tính năng mới
- [ ] `fix`: Sửa lỗi
- [ ] `refactor`: Tái cấu trúc mã nguồn
- [ ] `docs`: Cập nhật tài liệu
- [ ] `chore`: Bảo trì / cấu hình

## Checklist kiểm tra

- [ ] Đã chạy `npm run format`
- [ ] Đã chạy `npm run type-check` (0 lỗi)
- [ ] Đã chạy `npm run lint` (0 lỗi, 0 cảnh báo)
- [ ] Đã chạy `npm run build` thành công
- [ ] Không gọi trực tiếp Node API (`fs`, `os`, `nw.Window`) trong UI components; mọi IPC đều qua Zod Bridge
