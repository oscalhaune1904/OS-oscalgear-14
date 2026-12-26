# Kịch bản trình bày (khoảng 10 phút)

> **Trước khi vào:** mở sẵn 8 tab — web thật, 1 trang sản phẩm, 1 bài viết, sitemap.xml, robots.txt, GA4 Realtime, GSC Pages, GitHub Commits. Mở thêm 1 cửa sổ WordPress local (wp-admin → Plugins + Cài đặt → OSCAL SEO & Analytics). Điện thoại để chế độ im lặng, tắt thông báo.

Chia người nói: A nói phần 1–2, B nói phần 3–4, C nói phần 5, D nói phần 6–7. Ai không nói thì đứng cạnh chuẩn bị bấm Next hoặc chuyển tab.

## 1. Mở đầu (1 phút) — A

- Bấm mở `www.phamnguyenduchau.id.vn`.
- Nói: "Dạ em chào thầy/cô. Nhóm em làm web OSCAL GEAR, bán gaming gear, có 26 sản phẩm và 26 bài viết đánh giá. Web chạy trên tên miền riêng, có HTTPS, ạ."
- Kéo chuột chậm qua menu để thấy menu rõ ràng, rồi thu nhỏ cửa sổ lại một chút để thấy web tự co lại trên màn hình nhỏ (chứng minh responsive).

## 2. Chức năng bán hàng (2 phút) — A

- Bấm vào 1 sản phẩm, ví dụ chuột Viper X Pro.
- Nói: "Trang này có giá, thông số, nút thêm vào giỏ. Giỏ hàng lưu trên máy nên tải lại trang không mất ạ."
- Bấm "Thêm vào giỏ" → mở giỏ → nhập mã `OSCAL10` → nói: "Mã này giảm 10%, nhóm em còn mã ESPORTS200 giảm 200 nghìn."
- Bấm sang bước thanh toán → nói: "Nhóm em làm 2 cách thanh toán: COD và chuyển khoản VietQR, đây là chế độ thử nên chưa trừ tiền thật ạ."
- Cuộn xuống cuối trang nhấn vào nút Zalo, Facebook và form liên hệ: "Mọi trang đều có nút liên hệ nhanh ạ."

## 3. Bài viết và SEO (2 phút) — B

- Mở 1 bài đánh giá.
- Nói: "Bài viết có 6 phần, có bảng đo kiểm, cuối bài có dòng Nguồn ảnh."
- Cuộn xuống cuối: "Đây là phần Bài viết liên quan, bấm vào là qua bài khác ạ."
- Bấm F12 → tab Elements → Ctrl+F gõ `ld+json` → nói: "Đây là dữ liệu có cấu trúc, giúp Google hiểu đây là bài đánh giá. Mỗi trang sản phẩm cũng có schema Product đầy đủ giá và tình trạng còn hàng ạ."
- Mở `sitemap.xml`: "Sitemap khai báo 56 đường dẫn, nhóm em đã gửi lên Google Search Console."
- Mở `robots.txt`: "File này cho bot vào đọc, chặn mấy link lọc gây trùng nội dung, và cho cả bot AI đọc ạ."

## 4. Tốc độ và số liệu (1,5 phút) — B

- Chuyển sang ảnh chụp PageSpeed: "Điểm mobile của nhóm em 75, trên mức 50 của yêu cầu ạ." (Nếu mạng ok thì mở PageSpeed thật.)
- Mở GSC: "Đây là số trang Google đã index. Mấy trang còn lại nhóm em đang gửi yêu cầu index thêm ạ." (Nói thật con số đang có, không nói quá.)
- Mở GA4 → Realtime: "Đây là mã GA4 đang chạy thật, bấm vào web là thấy 1 người đang truy cập ạ."

## 5. Plugin WordPress (1,5 phút) — C

- Chuyển sang cửa sổ WordPress local.
- Nói: "Nhóm em làm 1 plugin tên oscalgear-seo-toolkit. Plugin gồm 4 phần: chèn mã GA4, mã xác minh Search Console, schema cho bài viết, và khối bài viết liên quan ạ."
- Mở Plugins: "Plugin đang bật, không lỗi ạ."
- Mở Cài đặt → OSCAL SEO & Analytics: "Mã GA4 và mã GSC đã điền sẵn, nhưng vẫn đổi được ạ."
- (Nếu kịp) mở 1 bài viết: "Cuối bài tự hiện Bài viết liên quan ạ."

## 6. GitHub và làm việc nhóm (1 phút) — D

- Chuyển sang GitHub repo.
- Nói: "Repo có README, LICENSE và .gitignore. File .gitignore chặn không cho đẩy file mật khẩu và file cấu hình lên ạ."
- Mở Commits: "Đây là lịch sử commit. Em là người commit chính vì em phụ trách phần code ạ."
- Mở Insights → Contributors: "Biểu đồ mới có 1 người vì nhóm mới bắt đầu; kế hoạch chia việc và cách commit nằm trong `docs/KE-HOACH-COMMIT-HANG-TUAN.md` ạ."
- Nói thêm nếu bị hỏi: "Nhóm em có file kế hoạch commit hằng tuần trong thư mục docs ạ."

## 7. Thao tác tại chỗ + câu hỏi (1–2 phút) — người được gọi

Chuẩn bị trước 2 bài thao tác, tập thuộc:

### Bài 1 — sửa chữ trên web

1. GitHub → mở 1 bài viết → bút chì.
2. Ctrl+F tìm 1 câu → sửa 1 chữ.
3. Commit → message `sua loi chinh ta`.
4. Chờ Vercel báo Ready → mở web Ctrl+F5 → chỉ chỗ vừa sửa.

### Bài 2 — đổi màu (nếu giảng viên yêu cầu đổi giao diện)

1. Mở `css/styles.css` → Ctrl+F tìm `--pink:`.
2. Đổi mã màu → commit → chờ Vercel → F5 thấy đổi màu.

Nếu bị hỏi "em làm phần nào": trả lời đúng việc mình đã commit, mở đúng file đó ra cho thầy/cô xem.

## Câu hỏi lý thuyết hay bị hỏi

### Giấy phép MIT khác GPL thế nào?

> "MIT thì được sửa và dùng tự do, chỉ cần giữ dòng bản quyền gốc. GPL thì nếu mình sửa rồi phát hành thì phải mở mã nguồn. Plugin WordPress thường dùng GPL ạ."

### Sitemap để làm gì, khác robots.txt chỗ nào?

> "Sitemap là danh sách đường dẫn để Google biết cần đọc trang nào. Robots.txt là luật cho bot, cái nào được vào cái nào không ạ."

### DNS là gì?

> "DNS giống danh bạ, đổi tên miền thành địa chỉ IP để máy tìm được server ạ."

### Canonical để làm gì?

> "Để báo Google trang nào là bản chính, tránh bị coi là trùng nội dung ạ."

### Vì sao không dùng WordPress cho web chính?

> "Vì web tĩnh nhẹ hơn, không có trang quản trị nên khó bị dò mật khẩu, lại miễn phí host. Nhóm em vẫn làm plugin WordPress để chứng minh phần tùy biến ạ."

### Schema JSON-LD là gì?

> "Là đoạn dữ liệu ẩn trong trang để Google hiểu nội dung, ví dụ đây là sản phẩm giá bao nhiêu, còn hàng không ạ."

## Đối đáp theo 12 tiêu chí (thầy hỏi mục nào, mở đúng chỗ đó)

| Tiêu chí | Em nói (ngắn) | Mở cho thầy xem |
| --- | --- | --- |
| Giao diện, responsive | "Web tự co theo màn hình, mặc định nền tối, có nút đổi sáng/tối ạ." | Kéo nhỏ cửa sổ |
| Chức năng | "Có giỏ hàng, mã OSCAL10 và ESPORTS200, COD với VietQR, form liên hệ, Zalo/Facebook ạ." | Thêm giỏ + nhập mã |
| Nội dung | "26 sản phẩm chia 5 nhóm và 26 bài đánh giá, bài nào cũng có bảng đo kiểm ạ." | 1 sản phẩm + 1 bài |
| Theme và plugin | "Giao diện em tự viết bằng CSS; plugin oscalgear-seo-toolkit em tự làm ạ." | wp-admin → Plugins → Cài đặt |
| Tên miền, HTTPS | "Tên miền riêng, HTTPS; gõ http:// tự chuyển sang https://www ạ." | Gõ `http://phamnguyenduchau.id.vn` |
| Git, GitHub | "Code trên GitHub, có README, LICENSE, .gitignore ạ." | Commits + Contributors |
| Giấy phép, nguồn | "Theme MIT, plugin GPL, font OFL; 26 bài đều ghi nguồn ảnh ở cuối ạ." | README mục 7 + cuối bài |
| Bảo mật, sao lưu | "Có header bảo mật, .gitignore chặn file mật khẩu; em có 3 bản sao lưu ạ." | `vercel.json` + thư mục backup |
| SEO, tốc độ | "Sitemap 56 link, robots cho bot AI, llms.txt, JSON-LD, GA4 và Search Console; PageSpeed mobile 75 ạ." | sitemap.xml, robots.txt, F12 |
| Nhật ký AI | "Nhóm em có nhật ký AI ghi 6 lần dùng, cả lỗi và cách sửa ạ." | `docs/NHAT-KY-AI.md` |
| Đối đáp | Trả lời trực tiếp. | |
| Thao tác tại chỗ | "Em thử sửa 1 chữ, commit, chờ Vercel Ready rồi tải lại ạ." | Làm luôn |

## Câu hỏi khó — trả lời thật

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

## Phòng khi mất mạng

Mở file `OSCAL-GEAR-TOAN-BO-WEBSITE-2026-12-07.html` trên máy. Nói: "Nhóm em có bản gộp cả web trong 1 file, ảnh nhúng sẵn nên không cần mạng vẫn xem được ạ."

## Câu nói khi bị hỏi cái chưa biết

"Phần này em chưa nắm kỹ, em xin phép ghi lại để về kiểm tra ạ." — đừng đoán bừa, giảng viên thấy đoán sai còn trừ nặng hơn.
