# DayTale — Mỗi ngày là một câu chuyện

**Demo:** https://daytale-five.vercel.app

Phiên bản lấy cảm hứng từ DailyFlow, kể việc quản lý lịch trình như một câu chuyện trong ngày:
bầu trời đổi từ bình minh → đêm khi cuộn, mỗi việc là một "chương", mỗi việc xong thành một vì sao.

## Chạy
```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Tính năng
- Phần mở đầu cuộn kể chuyện (4 chương) với bầu trời, mặt trời/mặt trăng, sao chạy theo thanh cuộn
- Trang ngày: thêm/sửa/xóa (có hoàn tác) chương, lịch ngày/tuần, tìm kiếm, lọc, đánh dấu quá giờ/sắp tới
- Vòng cung thời gian trong ngày, vòng tiến độ, biểu đồ dự định/hoàn thành
- Bầu trời mỗi ngày: một trong 12 chòm sao hoàng đạo thật (toạ độ J2000 làm tròn, `src/lib/zodiac.ts`) kèm thông điệp; mỗi việc xong thắp một ngôi sao, sáng nhất trước. Thông điệp chỉ mang tính truyền cảm hứng
- Phiên tập trung 25/5/15 phút, lưu theo mốc thời gian, chuông bằng Web Audio
- Tôn trọng `prefers-reduced-motion`

## Giới hạn so với DailyFlow
Dữ liệu lưu trong `localStorage` (không có MySQL, đăng nhập, không gian nhóm, thông báo trình duyệt).
