# Nhật ký dùng AI

Em ghi lại mấy lần em với nhóm nhờ AI trong lúc làm đồ án, để giảng viên biết nhóm có kiểm tra lại chứ không copy nguyên. Mỗi mục em ghi: hỏi AI cái gì, AI làm gì, AI sai chỗ nào, em sửa thế nào.

Công cụ: AI chat (em dùng Qoder và ChatGPT) và AI viết code trong editor. Thời gian: 01/12 – 07/12/2026.

## 1. Đổi tên miền cho cả 54 trang

- **Việc cần làm:** web cũ ghi `oscalgear.vn`, nhóm mới mua tên miền thật `phamnguyenduchau.id.vn` nên phải thay ở mọi file.
- **Em hỏi AI:** thay hết trong 54 file HTML, giữ nguyên file gốc phòng khi sai.
- **AI làm:** viết một đoạn script tự tìm và thay, chạy một lần là xong.
- **AI sai chỗ nào:** lần đầu thay ra `https://phamnguyenduchau.id.vn`, nhưng web chạy bằng `www.` nên phải thay thêm. Lần sau thì có nguy cơ thành `www.www...`, em grep thử mới phát hiện.
- **Em kiểm tra lại:** grep `oscalgear.vn` còn 0 chỗ, grep `www.www` còn 0 chỗ. Em mở đại 3 trang xem thẻ canonical, rồi đếm trong sitemap đủ 56 đường dẫn. Cuối cùng AI phải thêm điều kiện chặn để không bị lặp www.

## 2. Google Search Console báo lỗi schema sản phẩm

- **Việc:** GSC báo "Product snippets" có vấn đề, em không hiểu lỗi nằm ở đâu.
- **Em hỏi AI:** vì sao bị, sửa kiểu gì.
- **AI làm:** nói thiếu mấy trường như image, description, url trong phần JSON-LD, rồi viết script bổ sung.
- **AI sai chỗ nào:** lần đầu chạy xong AI bảo xong rồi, nhưng em đếm lại chỉ có 4 trang được sửa. Lý do là mấy trang sản phẩm gốc thiếu ảnh nên script không lấy được gì.
- **Em sửa:** bắt AI sửa trang sản phẩm trước, xong mới chép sang 26 bài viết theo mã SKU. Em đếm lại bằng script thì 52/52 sản phẩm đủ trường. Em vào Rich Results Test nhập thử 2 URL, báo 0 lỗi.

## 3. Số sản phẩm trên giao diện bị cũ

- **Việc:** nhóm thêm sản phẩm lên 26 nhưng trang chủ vẫn ghi "15", có chỗ ghi "20".
- **Em hỏi AI:** tìm giúp mấy chỗ ghi số cũ.
- **AI làm:** tìm được một chỗ ở sidebar và sửa.
- **AI sai chỗ nào:** AI không tự thấy mấy chỗ khác vì số nằm rải trong câu chữ (hero, FAQ, đoạn giới thiệu).
- **Em kiểm tra:** em mở web bấm Ctrl+F gõ "15", "20" mới thấy còn. Em chỉ cho AI từng chỗ, sửa xong em Ctrl+F lại lần nữa, còn 0 chỗ. Sau đó deploy lại, mở web bấm Ctrl+F5 xem đúng chưa.

## 4. Ảnh minh họa và chuyện bản quyền

- **Việc:** web cần ảnh sản phẩm, nhưng nhóm không có máy ảnh, cũng không có ảnh của hãng.
- **Em hỏi AI:** lấy ảnh trên mạng được không.
- **AI trả lời:** lấy được nhưng coi chừng bản quyền, nên ghi nguồn, và khi chạy thật thì nên thay bằng ảnh tự chụp.
- **Em quyết định:** giữ ảnh tham khảo nhưng cuối mỗi bài phải có dòng "Nguồn ảnh", trong README cũng ghi rõ ảnh lấy từ tư liệu hãng và các trang bán lẻ, chỉ dùng cho đồ án.
- **Em kiểm tra:** đếm lại thì 26/26 bài đều có dòng nguồn ảnh. Em cũng tự đọc lại vài dòng xem có ghi đúng trang không, chứ không để AI ghi bừa.

## 5. Plugin WordPress

- **Việc:** môn yêu cầu có plugin nhóm tự làm, em nhờ AI viết khung.
- **AI làm:** plugin `oscalgear-seo-toolkit`, gồm chèn mã GA4, mã xác minh GSC, schema Article, thời gian đọc và bài viết liên quan.
- **AI sai chỗ nào:** trong code để mặc định mã giả `G-XXXXXXXXXX`. Nếu cài lên là chạy sai ngay.
- **Em sửa:** bắt AI thay bằng mã thật `G-BK349MGZC8` và mã GSC của nhóm. Em cài thử lên WordPress trên máy (Local), bấm kích hoạt, mở trang Cài đặt xem mã đã điền sẵn chưa. Em cũng đọc phần README của plugin để hiểu từng phần làm gì, vì lúc bảo vệ giảng viên sẽ hỏi.

## 6. Bản HTML gộp bị ép vào giữa khi dán vào WordPress

- **Việc:** nhóm gộp cả web thành 1 file HTML để dự phòng, dán vào trang WordPress thì thấy nội dung bị bóp vào một cột giữa.
- **Em hỏi AI:** vì sao bị, sửa sao cho tràn hết bề ngang mà không đổi gì khác.
- **AI làm:** giải thích là do theme WordPress giới hạn cột nội dung (khoảng 840px), rồi thêm mấy dòng CSS bỏ giới hạn đó.
- **Em kiểm tra:** em không tin ngay, mở trình duyệt bấm F12 xem `max-width` đã thành `none` chưa, rồi mới dán vào WordPress thử. Lần đầu vẫn bị hẹp vì em dán nối vào mã cũ, sau đó em xóa hết dán lại thì đúng.

## Bài học của em

- AI làm nhanh nhưng rất hay nói "xong rồi" khi chưa xong, nên lần nào em cũng phải tự đếm lại hoặc mở web xem.
- Mấy việc đụng tới hàng loạt file thì AI làm tốt, nhưng phải sao lưu trước.
- Phần nào định đem đi bảo vệ thì phải tự đọc hiểu, vì giảng viên hỏi lại là biết ngay.
