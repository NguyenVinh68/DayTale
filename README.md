# 🌌 DayTale – Lên kế hoạch mỗi ngày

<p align="center">
  <strong>Viết từng chương · Tập trung theo phiên · Thắp sáng chòm sao</strong><br>
  Sổ kế hoạch cá nhân bằng React và TypeScript, lưu ngay trong trình duyệt.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white" alt="TypeScript 7">
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white" alt="Vite 8">
  <img src="https://img.shields.io/badge/Storage-localStorage-7056A6" alt="Storage localStorage">
</p>

<p align="center"><a href="https://daytale-five.vercel.app"><strong>Xem bản demo ↗</strong></a></p>

## 📖 Giới thiệu

DayTale gọi mỗi việc cần làm là một **chương**. Bạn có thể lên lịch theo ngày hoặc tuần, dành một phiên tập trung cho việc đang làm rồi đánh dấu hoàn thành. Mỗi chương đã xong thắp sáng thêm một ngôi sao trên bầu trời của ngày đó.

Khi bạn cuộn qua bốn chương mở đầu, bầu trời chuyển từ bình minh đến đêm. Ở phần lịch, màu trời thay đổi theo giờ trên thiết bị.

> Bạn có thể dùng ngay mà không cần tài khoản. Lịch trên bản demo và lịch khi chạy ở máy cá nhân được lưu riêng.

## 🧭 Mục lục

- [Tính năng](#-tính-năng)
- [Luồng lập kế hoạch](#-luồng-lập-kế-hoạch)
- [Công nghệ](#-công-nghệ)
- [Cấu trúc thư mục](#-cấu-trúc-thư-mục)
- [Cài đặt và chạy](#-cài-đặt-và-chạy)
- [Cấu hình và an toàn](#-cấu-hình-và-an-toàn)
- [Giới hạn hiện tại](#-giới-hạn-hiện-tại)
- [Tác giả](#-tác-giả)

## ✨ Tính năng

| Khu vực | Chức năng |
| --- | --- |
| Lịch ngày và tuần | Chọn ngày, chuyển tuần, quay về hôm nay và xem các việc đã lên lịch |
| Quản lý chương | Tạo, sửa, xóa và hoàn tác khi xóa nhầm. Mỗi việc có giờ, nhóm, mức ưu tiên và ghi chú |
| Tìm kiếm | Tìm trong lịch, lọc công việc và nhận biết việc sắp tới hoặc quá giờ |
| Tiến độ | Xem vòng cung thời gian, số việc đã xong và biểu đồ so sánh kế hoạch với kết quả trong tuần |
| Tập trung | Chạy, tạm dừng và tiếp tục phiên làm việc. Có chuông báo khi hết giờ |
| Chòm sao | Hiển thị một trong 12 chòm sao hoàng đạo và thắp sáng các sao theo tiến độ |

### 🔄 Luồng lập kế hoạch

1. Chọn ngày trong tuần và thêm một chương, chẳng hạn “Ôn bài lúc 19 giờ”.
2. Mở đồng hồ **Lặn sâu** để bắt đầu phiên tập trung 25 phút.
3. Khi hết giờ, nghỉ 5 phút. Sau phiên thứ tư, thời gian nghỉ tăng lên 15 phút.
4. Đánh dấu chương đã xong để cập nhật vòng tiến độ và chòm sao.
5. Mở chế độ tuần để so sánh số chương dự định làm với số chương đã hoàn thành.

Đồng hồ lưu mốc kết thúc của phiên đang chạy. Khi bạn tải lại trang, DayTale dùng mốc này và giờ hiện tại để tính thời gian còn lại.

## 🧰 Công nghệ

- **React 19 và TypeScript** quản lý lịch, bộ lọc và trạng thái của đồng hồ.
- **Motion và CSS** điều khiển bầu trời khi cuộn và chuyển cảnh.
- **Web Audio API** tạo tiếng chuông ngay trong trình duyệt.
- **Vite 8, Oxlint và Node.js Test Runner** phục vụ phát triển, kiểm tra mã và chạy kiểm thử.

## 🗂 Cấu trúc thư mục

~~~text
DayTale/
├── src/
│   ├── App.tsx                         # Kết nối phần mở đầu với lịch
│   ├── components/
│   │   ├── Planner.tsx                 # Lịch ngày, tuần và bộ lọc
│   │   ├── Composer.tsx                # Biểu mẫu tạo và sửa chương
│   │   ├── Constellation.tsx           # Bầu trời theo tiến độ
│   │   ├── FocusTimer.tsx              # Đồng hồ và chuông báo
│   │   └── focusTimerLogic.ts          # Chuyển phiên và khôi phục thời gian
│   ├── lib/store.ts                    # Lưu và đọc công việc
│   ├── lib/zodiac.ts                   # Tọa độ, tên và thứ tự sao
│   └── story/narrator.ts               # Nội dung dẫn chuyện
├── tests/focusTimer.test.ts            # Kiểm thử đồng hồ
└── package.json
~~~

## 🚀 Cài đặt và chạy

### Yêu cầu

Dùng Node.js 22.18 trở lên và npm để chạy cả ứng dụng lẫn bộ kiểm thử TypeScript.

### 1. Tải mã nguồn và cài thư viện

~~~bash
git clone https://github.com/NguyenVinh68/DayTale.git
cd DayTale
npm ci
~~~

### 2. Mở lịch

~~~bash
npm run dev
~~~

Mở [http://localhost:5173](http://localhost:5173) hoặc địa chỉ Vite in ra. Tạo một chương rồi tải lại trang để kiểm tra dữ liệu đã lưu.

### 3. Kiểm tra và xem bản dựng

~~~bash
npm run lint
npm test
npm run build
npm run preview
~~~

`npm test` kiểm tra logic đồng hồ bằng thời gian giả lập. Vite tạo bản tĩnh trong `dist/` khi chạy `npm run build`.

## ⚙ Cấu hình và an toàn

- Dự án chạy hoàn toàn trên trình duyệt, không cần tệp `.env` hay máy chủ cơ sở dữ liệu.
- `daytale-tasks-v1` lưu lịch và `daytale-focus-v1` lưu phiên tập trung trong `localStorage`.
- Tránh ghi thông tin nhạy cảm nếu dùng chung hồ sơ trình duyệt. Xóa dữ liệu trang có thể làm mất cả lịch và phiên đang chạy.
- Bật chế độ giảm chuyển động của hệ điều hành nếu bạn muốn giảm hiệu ứng cuộn.

## 🧩 Giới hạn hiện tại

- Lịch chưa đồng bộ giữa thiết bị hoặc trình duyệt. Chế độ riêng tư có thể chặn lưu dữ liệu.
- Trình duyệt có thể yêu cầu tương tác với trang trước khi phát chuông.
- Kiểm thử tự động hiện tập trung vào đồng hồ. Phần lịch và hiệu ứng vẫn cần kiểm tra trực tiếp.
- Tọa độ sao J2000 đã được làm tròn. Thông điệp mỗi ngày chỉ mang tính gợi ý.

## 👤 Tác giả

**Nguyễn Quang Vinh** · [GitHub](https://github.com/NguyenVinh68)

DayTale lấy cảm hứng từ DailyFlow.

---

<p align="center"><sub>DayTale · Mỗi ngày là một câu chuyện</sub></p>
