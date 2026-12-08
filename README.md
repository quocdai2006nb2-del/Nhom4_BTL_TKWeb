# BTL_TKWeb
## I. MÔ TẢ CHUNG VỀ DỰ ÁN (PROJECT OVERVIEW)

### 1. Bối cảnh & Lý do ra đời
Trong đời sống sinh viên, chi phí ăn uống luôn chiếm tỷ trọng lớn nhất trong ngân sách hàng tháng. Tuy nhiên, phần lớn sinh viên thường gặp phải các vấn đề:
- Chi tiêu cảm tính: Ăn uống tự do vào đầu tháng, chọn các món đắt đỏ hoặc đặt app không kiểm soát dẫn đến tình trạng "vỡ quỹ" và "cháy túi" vào cuối tháng.
- Rào cản phí giao hàng (Phí ship)* Phí ship đơn lẻ cao khiến chi phí một bữa ăn bị đội lên đáng kể.
- Khó khăn khi đặt chung nhóm: Việc gom đơn đặt cơm/trà sữa chung phòng trọ hay nhóm học bài để chia ship thường gây rắc rối khi phải tính toán tiền món lẻ, mã giảm giá và phí ship thủ công cho từng người.

### 2. Sứ mệnh & Giải pháp của LumiFood
LumiFood là website dành cho sinh viên Học viện Ngân hàng và giới trẻ. Dự án kết hợp thực đơn với công cụ quản lý ngân sách ăn uống, giúp sinh viên:
1. Duy trì thói quen chi tiêu kỷ luật: Tự động tính toán hạn mức tiền ăn mỗi ngày dựa trên số dư thực tế.
2. Gợi ý món ăn thông minh: Tự động đề xuất các món ăn ngon - bổ - rẻ nằm đúng trong tầm giá sinh viên được phép chi tiêu.
3. Tối ưu chi phí nhóm: Cung cấp công cụ tính chia tiền bill và phí ship đơn nhóm nhanh chóng, chính xác đến từng đồng.

> **Ghi chú:** Dự án là Bài tập lớn thuộc học phần **Thiết kế Web (IS19A)** - Học viện Ngân hàng. Toàn bộ dữ liệu món ăn, ngân sách và trạng thái đơn hàng là dữ liệu mô phỏng Front-End phục vụ học tập.
## II. DANH SÁCH CHI TIẾT CÁC CHỨC NĂNG (FEATURE LIST)

### 1. Khung Giao Diện & Điều Hướng Chung (Global UI & Navigation)
- **Điều hướng:** Các trang chính dùng chung đầu trang và chân trang. Mục đang mở được đánh dấu bằng `aria-current`.
- **Bố cục đáp ứng:** Các trang chính dùng CSS Grid và Flexbox. `DEMO.html` dùng thêm Bootstrap 4.

### 2. Trang Chủ (`index.html`)
- **Khuyến mãi:** Popup giới thiệu mã `LUMI30`, giảm 30% tiền món khi thanh toán.
- **Món nổi bật:** Khách có thể mở chi tiết món hoặc đi đến thực đơn từ trang chủ.

### 3. Trang Thực Đơn & Lọc Món Thông Minh (`pages/products.html`)
- **Dữ liệu:** 30 món được khai báo trong `pages/products.html`. JavaScript lọc và sắp xếp các thẻ món có sẵn trong HTML.
- **Tìm kiếm và lọc:** Tìm tên món có dấu hoặc không dấu, lọc theo danh mục và món yêu thích.
- **Sắp xếp giá:** Sắp xếp tăng hoặc giảm trên toàn bộ kết quả đang lọc, kể cả khi chọn tất cả danh mục.
- **Gợi ý theo ngân sách (US01):** Liên kết từ trang Tính ngân sách truyền hạn mức một bữa qua URL. Thực đơn chỉ hiển thị món có giá trong hạn mức đó.

### 4. Trang Chi Tiết Món Ăn (`pages/product_detail.html`)
- **Trình Bày Món Ăn Chi Tiết:** Hiển thị hình ảnh chất lượng cao, giá tiền và mô tả thành phần món ăn.
- **Tùy chọn món:** Khách chọn số lượng, thêm topping ở món có hỗ trợ và chọn đồ uống đi kèm cho Combo Cơm Sườn hoặc Combo Mì Cay + Nước.
- **Dinh dưỡng:** Một số món có bảng giá trị dinh dưỡng.

### 5. Trang Quản Lý Ngân Sách & Chia Ship (`pages/calculator.html`)
- **Tab 1 - Tính Hạn Mức Tiền Ăn Cá Nhân:** 
  - Nhập tổng tiền ăn còn lại + số ngày còn lại + số bữa/ngày.
  - Tính toán hạn mức tối đa cho từng bữa ăn và hiển thị thanh Progress Bar % quỹ tiền còn lại.
  - Lưu hạn mức vào `localStorage` và cung cấp nút "Gợi ý thực đơn hôm nay" chuyển trực tiếp qua trang Thực đơn.
- **Tab 2 - Công Cụ Chia Tiền Bill Nhóm (Split Ship - US06):**
  - Nhập tổng tiền món lẻ từng người + phí ship chung + tiền voucher giảm giá.
  - Chia phí giao hàng theo tiền món, sau đó phân bổ voucher theo số tiền của mỗi người trước khi giảm. Tổng các phần khớp với hóa đơn đến từng đồng.

### 6. Giỏ Hàng, Thanh Toán & Đơn Hàng
- **Giỏ hàng (`pages/giohang.html`):** Xem món, đổi số lượng, sửa tùy chọn món hoặc xóa món trước khi thanh toán.
- **Thanh toán (`pages/thanhtoan.html`):** Đăng nhập, nhập thông tin giao hàng, áp dụng mã giảm giá và xác nhận đơn. Có lựa chọn trả khi nhận hàng hoặc VNPAY mô phỏng.
- **Ngân sách (US05):** Hiển thị cảnh báo khi đơn vượt hạn mức. Khi đặt thành công, ngân sách đang dùng của tài khoản được cập nhật trên trình duyệt.
- **Đơn hàng (`pages/donhang.html`):** Xem chi tiết đơn và theo dõi bốn trạng thái mô phỏng từ chờ xác nhận đến đã giao.
- **Tài khoản (`pages/account.html`):** Cập nhật thông tin nhận hàng và xem lại các đơn đã đặt trên trình duyệt.

### 7. Trang Giới Thiệu & Hồ Sơ Nhóm (`pages/about.html`)
- **Nghiên Cứu Người Dùng:** Trình bày chi tiết 03 Persona (An - Quản lý quỹ, Bình - Tìm quán rẻ, Cường - Gom đơn chia ship) và 08 User Story.
- **Thông tin nhóm:** Hiển thị thành viên và phân công của nhóm. Nhật ký sử dụng AI nằm ở [`docs/AI.md`](docs/AI.md).

---

## III. DANH SÁCH THÀNH VIÊN & PHÂN CÔNG THỰC HIỆN

Việc phát triển LumiFood được quản lý tập trung trên GitHub của nhóm (`quocdai2006nb2-del/BTL_TKWeb`). Nhóm phân chia công việc theo từng phân hệ giao diện và tệp xử lý nghiệp vụ, đồng thời phối hợp ghép nối và kiểm thử toàn bộ website.

| STT | Thành viên (Mã sinh viên) | Công việc thực hiện | File minh chứng chính |
| :---: | :--- | :--- | :--- |
| 1 | **Trịnh Quốc Đại** (27A4043282) | Khởi tạo kho lưu trữ Git, cấu trúc thư mục dự án; xây dựng Trang chủ, header và footer dùng chung; định hướng hệ màu và triển khai bản chạy thử. | `index.html`, `assets/css/main.css`, `assets/css/home.css`, `assets/css/site-layout.css`, `assets/js/home-banner.js` |
| 2 | **Đoàn Thị Minh Ánh** (27A4043271) | Xây dựng dữ liệu 30 món ăn; giao diện Thực đơn, Chi tiết món; lập trình tìm kiếm không dấu, sắp xếp giá và lọc theo ngân sách. | `pages/products.html`, `pages/product_detail.html`, `assets/js/products.js`, `assets/js/product-detail.js` |
| 3 | **Nguyễn Thị Thảo Ly** (27A4043313) | Thiết kế và lập trình Giỏ hàng, Thanh toán; tính phí giao hàng, áp dụng mã giảm giá, hiển thị mã QR VNPAY và kiểm tra dữ liệu biểu mẫu. | `pages/giohang.html`, `pages/thanhtoan.html`, `assets/css/thanhtoan.css`, `assets/js/cart.js`, `assets/js/thanhtoan.js` |
| 4 | **Nguyễn Thị Kim Huệ** (27A4043296) | Xây dựng trang Liên hệ; công cụ tính hạn mức ngân sách cá nhân và chia tiền bill nhóm; tham gia hoàn thiện nội dung trang Chi tiết món. | `pages/calculator.html`, `pages/contact.html`, `assets/css/calculator.css`, `assets/css/contact.css`, `assets/js/calculator.js` |
| 5 | **Nguyễn Quốc Khánh** (27A4043304) | Xây dựng trang Giới thiệu, trang Chính sách; thiết kế wireframe; tổng hợp và biên soạn báo cáo bài tập lớn. | `pages/about.html`, `pages/chinh-sach.html`, `assets/css/about.css`, `assets/css/policy.css`, `README.md` |

Phân công trên được thống nhất theo **mục 2.2 – Phân công và minh chứng** trong tài liệu báo cáo của nhóm. Các thành viên có thể phối hợp chỉnh sửa và kiểm thử các phân hệ khác khi tích hợp dự án.

---

## IV. CÔNG NGHỆ SỬ DỤNG (TECH STACK)

- **Front-End Core:** HTML5 Semantic, CSS3 (Flexbox/CSS Grid), JavaScript (ES6+).
- **Framework & Thư viện:** Bootstrap 4, jQuery.
- **Xử lý dữ liệu & Lưu trữ:** HTML, JavaScript và dữ liệu JSON lưu trong `localStorage` hoặc `sessionStorage`.
- **Công cụ quản lý & Triển khai:** Git, GitHub, VS Code, Live Server.
