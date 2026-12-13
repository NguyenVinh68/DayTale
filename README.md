# DayTale — Mỗi ngày là một câu chuyện

**Demo:** https://daytale-five.vercel.app

DayTale biến lịch trình thành một câu chuyện. Khi bạn cuộn trang, bầu trời chuyển từ bình minh sang đêm. Mỗi việc là một chương, mỗi chương hoàn thành thắp sáng một ngôi sao.

## Chạy
```bash
npm ci
npm run dev      # http://localhost:5173
npm run build
npm run lint     # oxlint, mục tiêu 0 lỗi và 0 cảnh báo
npm test         # node --test: logic đồng hồ tập trung với đồng hồ giả (Node ≥ 22.18)
```

## Tính năng
- Phần mở đầu cuộn kể chuyện (4 chương) với bầu trời, mặt trời/mặt trăng, sao chạy theo thanh cuộn
- Trang ngày: thêm/sửa/xóa (có hoàn tác) chương, lịch ngày/tuần, tìm kiếm, lọc, đánh dấu quá giờ/sắp tới
- Vòng cung thời gian trong ngày, vòng tiến độ, biểu đồ dự định/hoàn thành
- Bầu trời mỗi ngày: một trong 12 chòm sao hoàng đạo thật (toạ độ J2000 làm tròn, `src/lib/zodiac.ts`) kèm thông điệp; mỗi việc xong thắp một ngôi sao, sáng nhất trước. Thông điệp chỉ mang tính truyền cảm hứng
- Đồng hồ tập trung chạy theo phiên 25 phút. Mỗi lần nghỉ kéo dài 5 phút, riêng sau phiên thứ tư là 15 phút. Trình duyệt lưu mốc kết thúc để khôi phục đồng hồ khi tải lại trang.
- Tôn trọng `prefers-reduced-motion`

## Dữ liệu và âm thanh

Lịch trình và bộ đếm được lưu trong `localStorage` của trình duyệt đang dùng. Dữ liệu chưa đồng bộ giữa các thiết bị. Trình duyệt có thể yêu cầu bạn tương tác với trang trước khi cho phép phát chuông.

DayTale lấy cảm hứng từ DailyFlow.
