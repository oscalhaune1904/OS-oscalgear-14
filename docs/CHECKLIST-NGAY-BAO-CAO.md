# Việc cần làm ngày báo cáo

> **08/12/2026** — Mở file này ra làm theo từ trên xuống. Xong mục nào thì đánh dấu mục đó.

## A. Trước khi vào phòng (khoảng 30 phút)

### 1. Kiểm tra Vercel đã nối GitHub chưa (quan trọng nhất)

1. Vercel → project `oscalgear-store` → **Deployments**.
2. Thấy bản deploy mới nhất hôm nay → đã nối, bỏ qua bước 3.
3. Không thấy → **Settings → Git → Connect Git Repository** → chọn `oscalhaune1904/oscalgear-store` → branch `main` → Save.

> Vì sao quan trọng: phần thao tác sống là "sửa trên GitHub → web tự đổi". Chưa nối là demo sẽ hỏng.

### 2. Kích hoạt plugin WordPress local + chụp 3 ảnh

1. wp-admin → Plugins → bấm **Kích hoạt** dòng "OSCAL GEAR SEO, Analytics & Related Posts Toolkit".
2. Bấm **Đang bật** ở đầu trang → chụp ảnh.
3. Cài đặt → **OSCAL SEO & Analytics** → thấy `G-BK349MGZC8` và mã GSC → chụp ảnh.
4. Local chưa có bài viết? Tạo 2 bài ngắn 3 dòng → Publish → mở 1 bài → chụp khối "Bài viết liên quan".

### 3. Chụp PageSpeed hôm nay

1. Mở `pagespeed.web.dev`.
2. Nhập `https://www.phamnguyenduchau.id.vn/` → chọn **Mobile** → Analyze.
3. Chụp ảnh kết quả (Hiệu năng, Trợ năng, Best Practices, SEO) để dùng khi mất mạng.

### 4. Chép bản sao lưu ra ngoài máy

1. Copy `backup/oscalgear-full-site-2026-12-07.zip` và `backup/OSCAL-GEAR-TOAN-BO-WEBSITE-2026-12-07.html` sang USB hoặc Google Drive.
2. Double-click file HTML một lần để chắc chắn mở được khi không có mạng.

### 5. Mở sẵn các tab

- Tab 1: `https://www.phamnguyenduchau.id.vn/`
- Tab 2: 1 trang sản phẩm (Viper X Pro)
- Tab 3: 1 bài đánh giá
- Tab 4: `sitemap.xml`
- Tab 5: `robots.txt`
- Tab 6: GA4 → Realtime
- Tab 7: GSC → Pages
- Tab 8: GitHub → Commits + Insights → Contributors
- Cửa sổ WordPress local: Plugins + Cài đặt → OSCAL SEO & Analytics

### 6. Tập nói 1 lần, bấm giờ 10 phút

Đọc chậm. Chỗ nào vấp thì đánh dấu lại để đọc lại.

### 7. Sau 15:00 mới làm (nếu báo cáo xong)

GSC → URL Inspection → request indexing các bài còn thiếu. Quota reset 15:00 giờ Việt Nam.

### 8. Chuẩn bị đồ

Điện thoại im lặng, sạc dự phòng, USB, in sẵn kịch bản 1 bản giấy.

## B. Báo cáo gì — nói câu nào, chỉ vào đâu

| Tiêu chí | Em nói (ngắn, tự nhiên) | Mở cho thầy xem |
| --- | --- | --- |
| Giao diện, responsive | "Web tự co theo màn hình, mặc định nền tối, có nút đổi sáng/tối ạ." | Kéo nhỏ cửa sổ trình duyệt |
| Chức năng | "Có giỏ hàng, mã OSCAL10 và ESPORTS200, thanh toán COD với VietQR, form liên hệ, nút Zalo/Facebook ạ." | Thêm vào giỏ → nhập mã |
| Nội dung | "26 sản phẩm chia 5 nhóm và 26 bài đánh giá, bài nào cũng có bảng đo kiểm ạ." | 1 sản phẩm + 1 bài viết |
| Theme và plugin | "Giao diện em tự viết bằng CSS; plugin oscalgear-seo-toolkit em tự làm, đang bật trên WordPress local ạ." | wp-admin → Plugins → Cài đặt |
| Tên miền, HTTPS | "Tên miền riêng, có HTTPS; gõ http:// tự chuyển sang https://www ạ." | Gõ `http://phamnguyenduchau.id.vn` |
| Git, GitHub | "Code nằm trên GitHub, có README, LICENSE, .gitignore ạ." | Commits + Contributors |
| Giấy phép, nguồn | "Theme MIT, plugin GPL, font OFL; 26 bài đều ghi nguồn ảnh ở cuối ạ." | README mục 7 + cuối bài |
| Bảo mật, sao lưu | "Có header bảo mật, .gitignore chặn file mật khẩu; em có 3 bản sao lưu ạ." | `vercel.json` + thư mục backup |
| SEO, tốc độ | "Sitemap 56 link, robots cho bot AI, llms.txt, dữ liệu JSON-LD, GA4 và Search Console; PageSpeed mobile 75 ạ." | sitemap.xml, robots.txt, F12 |
| Nhật ký AI | "Nhóm em có nhật ký AI ghi 6 lần dùng, ghi cả lỗi và cách sửa ạ." | `docs/NHAT-KY-AI.md` |
| Đối đáp | Trả lời trực tiếp, không cần mở gì. | |
| Thao tác tại chỗ | "Em thử sửa 1 chữ, commit, chờ Vercel Ready rồi tải lại web ạ." | Làm luôn trước mặt thầy |

> Nguyên tắc khi nói: nói thật, không nói quá, nói tới đâu chỉ tay tới đó.

## C. Câu hỏi khó — trả lời thật

### "Đánh giá 4.9 sao, 148 lượt lấy ở đâu?"

> "Dạ đó là dữ liệu mẫu để thử rich results, chưa phải đánh giá thật; khi bán thật em sẽ thay bằng đánh giá thật ạ."

### "Sao 26 trang sản phẩm không ghi nguồn ảnh?"

> "Dạ nguồn ghi tập trung ở README mục 7 và cuối cả 26 bài đánh giá; ảnh là tư liệu hãng và render dùng cho đồ án ạ."

### "Sao chỉ có 1 người commit?"

> "Dạ nhóm mới bắt đầu, em phụ trách code nên commit chính; kế hoạch chia việc có trong docs ạ."
>
> Chỉ nói "các bạn sẽ commit" nếu các bạn thật sự đã nhận việc.

### "Google index được bao nhiêu trang?"

> "Dạ 28 URL đã lập chỉ mục, 12 URL bị loại trừ đúng loại redirect/canonical; phần còn lại Google đang xử lý dần, nhóm gửi sitemap và request indexing mỗi ngày ạ."

### "Plugin này lấy ở đâu?"

> "Dạ nhóm em tự viết, mã nằm trong repo thư mục `wp-plugin/`, README giải thích từng hàm ạ."

### "Dùng AI làm gì?"

> "Dạ em dùng AI để viết code mẫu và soát lỗi, có ghi lại trong nhật ký; phần kiểm tra và sửa là em làm ạ."

### "Hai file `oscalgear-wordpress*.html` để làm gì?"

> "Dạ đó là bản để dán vào WordPress khi demo plugin; không khai báo trong sitemap nên không ảnh hưởng SEO ạ."

## D. Nếu có sự cố

### Mất mạng

Mở file `OSCAL-GEAR-TOAN-BO-WEBSITE-2026-12-07.html` trên máy, nói: "Nhóm em có bản gộp cả web trong 1 file, ảnh nhúng sẵn nên không cần mạng vẫn xem được ạ."

### Vercel không tự cập nhật

Vẫn demo bản local, nói thật: "Phần tự động đang lỗi, em deploy tay ạ." Rồi làm tiếp bình tĩnh.

### Quên bài

Mở kịch bản giấy, đọc chậm từng dòng.

### Bị hỏi cái chưa biết

> "Phần này em chưa nắm kỹ, em xin phép ghi lại để về kiểm tra ạ." — không đoán bừa.