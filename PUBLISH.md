# Chuẩn bị phát hành Crate Crew

Cập nhật 22/12/2026. Quy định của các sàn thay đổi thường xuyên, hãy mở link gốc trước khi nộp.

## 1. Bắt buộc xong trước khi phát hành

- [x] **Nguồn tileset.** `game/assets/tiles.png` là gói [Sokoban – Free Tileset](https://dani-maccari.itch.io/sokoban-tileset) của Dani Maccari, chủ dự án đã xác nhận. Gói miễn phí, dùng thương mại được với điều kiện ghi tên tác giả. Tên đã nằm trong màn hình *Cách chơi*: đừng xóa dòng đó, và ghi thêm trên trang bán.
- [ ] **Lưu bằng chứng giấy phép.** Chụp lại trang itch.io của gói, phòng khi tác giả đổi điều khoản.
- [ ] **Nối quảng cáo thật.** Hiện game chiếu "Quảng cáo thử nghiệm" 5 giây. Chỉ có một chỗ cần sửa: hàm `showRewardedAd()` trong `game/game.js`. Xem mục 2.
- [ ] **Chính sách quyền riêng tư.** Mạng quảng cáo thu thập dữ liệu, nên cần một trang chính sách công khai và khai báo dữ liệu trên từng sàn. Người chơi ở châu Âu phải được hỏi đồng ý trước khi hiện quảng cáo.
- [ ] **Tra tên "Crate Crew".** Tìm nhanh không thấy game trùng tên, nhưng chưa tra cơ sở dữ liệu nhãn hiệu. Không dùng chữ "Sokoban" trong tên: đó là [nhãn hiệu đã đăng ký của Falcon](https://en.wikipedia.org/wiki/Sokoban).
- [ ] **Chơi thử trên máy thật.** Mới kiểm tra bằng Chromium tự động. Cần thử iPhone, Android tầm thấp và tay cầm thật.
- [ ] **Cho 5–10 người chơi thử.** Độ khó hiện do máy chấm. Xem họ kẹt ở màn nào rồi đổi thứ tự.
- [ ] **Không đóng gói `New folder/`.** Thư mục đó chứa khung bài tập và 20 map của môn học, bạn không giữ bản quyền. Game không dùng map nào trong đó.

## 2. Lượt giải hộ và quảng cáo theo từng sàn

Mỗi người chơi có 1 lượt miễn phí. Hết lượt thì xem một quảng cáo để nhận thêm 1. Đóng quảng cáo sớm không được lượt. Lượt chỉ bị trừ khi tìm ra lời giải. Số lượt lưu trên máy người chơi, xóa dữ liệu trình duyệt sẽ có lại 1 lượt; muốn chặn hẳn thì phải có tài khoản và máy chủ.

| Sàn | Quảng cáo đổi lượt | Việc cần làm |
| --- | --- | --- |
| CrazyGames | Được | Code đã viết theo [tài liệu SDK v3](https://docs.crazygames.com/sdk/video-ads/) nhưng chưa thử với SDK thật. Thêm thẻ script của SDK vào `index.html`, trước `game.js` |
| Google Play, App Store | Được | Bọc game bằng Capacitor, cài plugin AdMob, gọi nó trong `showRewardedAd()` |
| itch.io | Không có mạng quảng cáo sẵn | Chọn cách khác, ví dụ tặng 1 lượt sau mỗi màn qua được |
| Steam | **Cấm** | [Steam không cho thưởng người chơi vì xem quảng cáo](https://partner.steamgames.com/doc/marketing/advertising). Bán đứt và tặng lượt theo số màn đã qua |

## 3. Yêu cầu của từng sàn

| Sàn | Phí | Điều kiện chính |
| --- | --- | --- |
| [itch.io](https://itch.io/docs/creators/html5) | Miễn phí | ZIP có `index.html` ở gốc, tối đa 1.000 file và 500 MB. Bản hiện tại đạt |
| [CrazyGames](https://docs.crazygames.com/requirements/technical/) | Miễn phí | Tải lần đầu ≤ 50 MB (≤ 20 MB để lên trang chủ di động). Basic Launch không cần SDK nhưng cũng chưa bật quảng cáo; Full Launch bắt buộc có SDK |
| [Google Play](https://support.google.com/googleplay/android-developer/answer/14151465) | 25 USD một lần | Tài khoản cá nhân mới: thử kín với ít nhất 12 người trong 14 ngày liên tục. App mới phải nhắm tới [Android 16, API 36](https://support.google.com/googleplay/android-developer/answer/11926878) |
| [App Store](https://developer.apple.com/programs/enroll/) | 99 USD mỗi năm | Cần máy Mac để đóng gói. [Mục 4.2](https://developer.apple.com/app-store/review/guidelines/) có thể từ chối app chỉ là trang web bọc lại |
| [Steam](https://partner.steamgames.com/doc/gettingstarted/onboarding) | 100 USD mỗi game, hoàn lại khi đạt 1.000 USD doanh thu | Chờ 21 ngày sau khi đóng phí (bản tài liệu cũ ghi 30). Trang *Coming Soon* mở ít nhất 2 tuần. Duyệt trang 3–5 ngày làm việc. Cần bản chạy trên máy tính (Electron hoặc Tauri) |

**Khai báo AI trên Steam:** [bảng khảo sát nội dung](https://partner.steamgames.com/doc/gettingstarted/contentsurvey) hỏi về nội dung làm bằng AI. Hình robot, icon, chữ và mã nguồn của game này được làm với AI, nên cần khai.

**Phát hành tại Việt Nam:** [Nghị định 147/2024](https://kpmg.com/vn/en/insights/2025/02/understanding-vietnam-new-internet-regulations.html) yêu cầu giấy phép với trò chơi điện tử trên mạng. Chưa tìm được câu trả lời rõ ràng cho game một người chơi, không cần mạng. Nên hỏi luật sư hoặc cơ quan quản lý trước khi thu tiền trong nước.

## 4. Hình ảnh cho trang bán

`node game/tools/check.js --pictures store` xuất icon 192 và 512 px cùng ảnh chụp ngang, dọc. Còn thiếu:

- [ ] Ảnh bìa itch.io
- [ ] Ảnh nổi bật Google Play
- [ ] Bộ ảnh Steam: [header 920×430, small 462×174](https://partner.steamgames.com/doc/store/assets/standard), main 1232×706, vertical 748×896, [library 600×900](https://partner.steamgames.com/doc/store/assets/libraryassets)
- [ ] Video giới thiệu 20–40 giây

Ảnh bìa quyết định phần lớn lượt bấm. Đây là khoản đáng thuê họa sĩ nhất.

## 5. Nên thêm, xếp theo mức đáng làm

1. **Nhạc nền.** Game mới có tiếng động, chưa có nhạc. Cần 2–3 bản lặp có giấy phép thương mại.
2. **Cơ chế mới cho các chương sau.** Tileset có sẵn nút bấm, gai và thùng sắt mà game chưa dùng. Làm thì phải dạy cả bộ giải hiểu luật mới.
3. **Màn mỗi ngày.** Bộ sinh màn đã có, đây là lý do rẻ nhất để người chơi quay lại.
4. **Đo lường.** Biết người chơi bỏ ở màn nào. Phải ghi trong chính sách quyền riêng tư.
5. **Lưu tiến độ trên mây và thành tích.** Chỉ cần khi lên Steam hoặc điện thoại.
6. **Thêm ngôn ngữ.** Đang có tiếng Việt và tiếng Anh, toàn bộ chữ nằm ở đầu `game.js`.

## 6. Thứ tự gợi ý

itch.io (miễn phí, lấy phản hồi) → CrazyGames (thử quảng cáo thật) → Google Play → Steam, khi đã có thêm nội dung và nhạc.
