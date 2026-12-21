BoxGrid — CAD PRO
========================
BoxGrid hosting riêng xác thực email qua tài khoản Google. Không lưu mật khẩu Google.
Quản trị viên vào Tài khoản & phân quyền, đăng ký email và vai trò, rồi gửi đường dẫn ứng dụng cho thành viên. Thành viên đăng nhập bằng email đã được mời. Quyền được kiểm tra bởi Node.js và SQLite. Hồ sơ kỹ thuật vẫn lưu cục bộ theo tài khoản; thư mục Drive cần được phân quyền bằng Google Drive. Không phải kho đồng bộ tập trung. Khi offline chỉ dùng kho offline riêng, không quản trị thành viên.


CHỨC NĂNG
- Chuyển hai thuật toán hình học và kế hoạch giấy từ CAI 2 DAU.jsx và DAY CHEO.jsx: tạo mẫu cài hai đầu, đáy chéo, lồng tai hoặc đối đầu, 1–120 bát, hàng/cột, xoay, tối ưu tiêu hao giấy mẹ, thành phẩm phẳng, lề nhíp, mượn nhíp, xén, khe xả, hướng sóng, bồi, khổ giấy in và khổ mẹ.
- Ba khung desktop; mobile gộp chiều dọc, nút nhảy tới bản vẽ/thông số/dàn trang. Bật/tắt CUT, CREASE, BLEED, MARK, DIM và tờ in. Nền sáng/tối, phóng to/thu nhỏ, sơ đồ xả giấy mẹ/sóng, báo cáo định mức.
- Hồ sơ theo kích thước, lưu lịch sử, sao lưu/nhập JSON. Kho quản lý mã và vị trí, mở lại thiết kế lưu trước đó. Nhập SVG cơ bản tại Mẫu cơ bản / SVG nhập.
- SVG giữ Bézier, lớp kỹ thuật và đơn vị mm. Khi bật DIM, SVG có lề ngoài cho nhãn; tắt DIM để lấy khổ tờ in. PDF vector có TrimBox đúng khổ tờ in, spot CUT/CREASE CMYK mô phỏng theo tên đã nhập, Registration và overprint. PDF nhãn không dấu vì dùng font chuẩn; SVG/JSX giữ Unicode.
- DXF đơn vị mm, LINE/SPLINE, lớp CUT/CREASE/MARK/DIM; không xuất offset bleed. JSX tạo tài liệu Illustrator mới, spot, overprint, Registration và native Offset Path guide 2 mm. Chưa chạy thử trực tiếp trong Illustrator/Corel.
- Bleed Web/SVG/PDF là dải hướng dẫn 2 mm mỗi bên đường bao, không phải đường offset độc lập đã xử lý giao nhau. Tắt Bleed khi không muốn xuất dải guide. 3D là mô phỏng hộp đóng xoay góc nhìn; không phải mô phỏng động học gấp/va chạm.
- Không chuyển API riêng của Illustrator như ScriptUI, ghi đè layer tài liệu Illustrator, truy cập font/file OS. Kiểm tra bản vẽ trong Illustrator với script gốc trước khi làm dao.
- Bản hiện tại không đăng ký thêm dịch vụ trả phí; dữ liệu localStorage không chia sẻ giữa máy, có thể mất khi xóa dữ liệu trình duyệt. Xuất JSON để sao lưu. Không lưu mật khẩu thật hay dữ liệu sản xuất mật.

TRIỂN KHAI VÀ BẢO MẬT
1. Ứng dụng chỉ cấp tài khoản cho chủ sở hữu và email được đăng ký. Cấu hình .env trên server, Node.js 24 và SQLite.
2. Phân quyền membership phía server; API quản trị chỉ cấp cho chủ sở hữu đã xác minh. Đổi vai trò hoặc thu hồi online.
3. Dữ liệu trên trình duyệt được phân vùng tên khóa theo tài khoản, không mã hóa; không dùng chung thiết bị với người không tin cậy. Google Drive quản lý quyền riêng của thư mục.
4. Đối chiếu hình học, nhíp, lề, vật liệu, thử in và bế trước sản xuất.

CẬP NHẬT DÀN TRANG & VẬT LIỆU
- Khe ngang, khe dọc, khe trong cặp (hộp cài/đáy chéo) nhận 0 và số âm; nút ± bước 1 mm. Hàng/cột vẫn là số nguyên dương. Khe âm quá mức làm đảo vị trí bị chặn; chưa có kiểm tra giao nhau đường dao tự động. Thành phẩm phẳng giữ khe không âm.
- Tab Xả giấy mẹ & sóng chọn trực tiếp carton sóng, giấy in bồi sóng hoặc giấy đơn. Bồi hiển thị hai sơ đồ và hai danh sách khổ mẹ độc lập. Báo cáo ghi cả khổ đang chọn và đề xuất tối ưu; số liệu dựa trên khổ và lề đã nhập.
- Khung 2D: cuộn con lăn zoom theo vị trí chuột (20–1200%), kéo chuột trái với Bàn tay hoặc kéo chuột giữa, kéo một ngón/chụm hai ngón trên màn cảm ứng. Nhấp đúp, phím Home hoặc Vừa khung để đặt lại. Phím +/- và mũi tên khi khung được focus. Chỉ thay đổi góc nhìn, không thay đổi kích thước file xuất.
- Nhập thông số kỹ thuật tự do: bỏ giới hạn HTML, bỏ các ngưỡng cứng cũ (R, khe, độ dày, bù trừ, kích thước, ốc, mượn nhíp, dự phòng). Mượn nhíp hiệu dụng tối đa bằng nhíp hiện có; góc R1 không dựng được giữ góc gốc, ghi trong báo cáo. Không hiện toast/cảnh báo CAD; khi dữ liệu không thể tính, bản vẽ trống và khóa xuất để tránh dùng kết quả cũ. Vẫn phải là số hữu hạn, kích thước chính dương, số bát/hàng/cột nguyên dương, khe tránh đảo vị trí; giới hạn hiệu năng trình duyệt 1000 bát thủ công / tính đúng số bát, 240 bát tìm tự động thành phẩm phẳng và 1000 khổ mẹ mỗi danh sách. Thông số hình học tùy ý có thể tạo đường dao bất thường; phải kiểm tra trước sản xuất.
- Kho khuôn chuẩn: điền mã và tên sản phẩm trong CAD; tự tạo tên mã – sản phẩm – kích thước thành phẩm (D × R × C hoặc W × H). Lưu mã duy nhất, vị trí, trạng thái, SVG đường dao/cấn, toàn bộ thông số gốc và giá trị tính toán, lớp hiển thị, phương án khổ mẹ từng vật liệu, số bát, định mức và báo cáo. Mở lại hồ sơ để chỉnh sửa và cập nhật chính hồ sơ, hoặc bấm Khuôn mới để tạo mã mới. Kho hỗ trợ xem chi tiết, tìm kiếm và tải hồ sơ JSON riêng hoặc sao lưu toàn kho. Dữ liệu vẫn nằm trên trình duyệt; chưa kết nối backend chia sẻ.

KHO GOOGLE DRIVE (Google Drive for desktop)
- Trên Windows/macOS, cài và đăng nhập Google Drive for desktop. Chọn thư mục đồng bộ riêng trong My Drive.
- Mở website bằng Chrome/Edge ở tab HTTPS riêng. Vào Kho khuôn > Kết nối thư mục Drive. Ứng dụng dùng trực tiếp thư mục anh chọn, không tạo thư mục con.
- Lưu thủ công toàn kho hoặc từng khuôn; tự động ghi 2 PDF khi xác nhận lưu/cập nhật nếu đã bật. Ví dụ HC008_130x130x245mm.pdf và HC008_130x130x245mm_THONG-SO-KY-THUAT_A4.pdf. Mã đầy đủ trùng nhau thì ghi đè cả hai tệp; kích thước khác là mã khác. Không tạo folder, ZIP hay tệp JSON riêng khi lưu. Thư mục cũ không tự xóa. Hồ sơ không có CAD phải mở lại và lưu từ thiết kế để tạo đủ cặp PDF.
- Trên máy khác, đăng nhập cùng tài khoản Drive, chờ đồng bộ, chọn đúng thư mục, bấm Đọc từ Drive. PDF kỹ thuật lưu trữ chứa tệp đính kèm hồ sơ JSON BoxGrid (không tạo thêm tệp trong thư mục); đọc lại cặp PDF hoặc hồ sơ thư mục cũ. Hồ sơ nhập trùng ID chỉ cập nhật khi chọn và xác nhận; trùng mã khác ID cần xử lý trong kho. Phiếu kỹ thuật xuất riêng từ nút A4 không chứa hồ sơ đính kèm, phù hợp gửi sản xuất.
- Google Drive for desktop thực hiện truyền dữ liệu lên đám mây. Ứng dụng không kiểm tra trực tiếp trạng thái cloud, không có Google API/OAuth, không có đồng bộ thời gian thực hoặc khóa sửa đồng thời. Việc lưu trữ cục bộ vẫn hoạt động khi Drive không khả dụng.

THƯ VIỆN GIẤY VÀ ĐỊNH LƯỢNG
- Thiết kế khuôn > Dàn trang > Vật liệu & khổ giấy mẹ: chọn nhóm giấy và mức GSM tham khảo hoặc nhập thực tế (0 = chưa xác định).
- Carton sóng trực tiếp hoặc bồi sóng: chọn loại sóng và nhập GSM toàn tấm carton mua. Không dùng GSM riêng của lõi sóng làm GSM toàn tấm.
- Tính giấy & bình khuôn cũng hỗ trợ chọn vật liệu, định lượng và kg giấy.
- Khối lượng mua (kg) = ngang mm × dọc mm × GSM × số tờ mẹ / 1.000.000.000; chưa bao gồm mực, keo bồi hoặc lớp phủ phát sinh.
- ISO 536:2019 là phương pháp xác định định lượng. Mức GSM trong thư viện là các giá trị thương mại tham khảo, không phải danh mục bắt buộc quốc tế. Thông số mua giấy và độ dày phải xác nhận với nhà cung cấp.
- Danh mục chạy offline; link nguồn tham khảo chỉ mở khi có Internet. Không tự thay đổi độ dày cấn, kích thước khuôn hay công thức tối ưu xả theo GSM.

ĐỘ DÀY VÀ BÙ TRỪ
- Dàn trang > Vật liệu & khổ giấy mẹ / Carton sóng: danh sách chọn GSM và loại sóng hiện kèm độ dày mm. Ivory, Duplex lưng xám, carton lạnh và sóng ưu tiên mức cao nhất của khoảng trong Do_Day_Giay_Bao_Bi_Tieu_Chuan.docx do người dùng cung cấp. GSM nằm giữa các mốc trong bảng được nội suy; ngoài bảng và vật liệu khác giữ nguồn mẫu công bố/ước tính trước đây. Đây là số tham khảo, không phải thông số chuẩn chung cho mọi hãng.
- Nhập số đo giấy, carton và tấm hoàn chỉnh sau bồi. 0 = chưa đo. Khi bồi, nếu thiếu số đo tấm hoàn chỉnh thì tổng độ dày các lớp chỉ là dự kiến; keo và nén có thể làm thay đổi thực tế.
- Hộp cài hai đầu: khi đổi loại giấy/GSM hoặc độ dày nguồn hợp lệ (đến 2 mm, không áp tự động cho bìa lạnh/decal), Bù trừ mép ghép (glueTrim) tự nhận độ dày. Vẫn sửa tay được; giữ nguyên khi tính lại, mở hồ sơ hoặc tải lại. Nút "Áp dụng bù 1× độ dày" cập nhật cả t và glueTrim với hộp cài hai đầu, hoặc C với hộp đáy chéo khi bấm. Không đổi mã khuôn hay kích thước thành phẩm nhập.
- Không áp dụng nhanh với tấm dày >2 mm, carton lạnh, decal hoặc thành phẩm phẳng; các cấu trúc này cần hiệu chỉnh riêng. Kiểm tra gấp thử và thông số rãnh cấn trước khi làm dao thực tế.
- ISO 534:2011 (giấy/bìa), ISO 3034:2011 (carton sóng) quy định cách đo, không quy định mức bù khuôn.

KÍCH THƯỚC ỐC BẾ TRÊN DÀN TRANG
- Nét kỹ thuật & ốc > Kích thước giữa các ốc bế (mặc định bật); cỡ chữ kỹ thuật chung mặc định 17 pt (khoảng 6 mm), sửa trực tiếp được. Tự đo tâm của các dấu ốc trên cạnh trên và cạnh trái, gồm từng khoảng liên tiếp và tổng hai ốc ngoài cùng. Nhãn ngắn được bố trí nhiều hàng để không chồng chữ. Khi bật kích thước ốc, thay thế chuỗi kích thước cũ trên cùng vị trí để không trùng; khi tắt, chuỗi kích thước cũ vẫn hiện.
- Áp dụng hộp cài hai đầu và hộp đáy chéo. Bỏ lựa chọn Thành phẩm phẳng khỏi thanh chọn mẫu mới, giữ khả năng mở lại hồ sơ phẳng đã lưu. Chú thích thuộc lớp DIM độc lập với nét CUT/CREASE/MARK, không thay đổi khổ dàn hoặc phép tính giấy. Bật Ghi kích thước, Ốc Registration và lớp DIM khi cần xuất.
- SVG/PDF gồm vùng chú thích ngoài tờ; PDF TrimBox vẫn đúng khổ giấy in. DXF và Illustrator JSX chứa chữ vector/chỉnh sửa được; JSX giữ artboard khổ giấy in, chú thích có thể nằm bên ngoài artboard. Báo cáo có chuỗi khoảng cách ốc theo ngang/dọc.

- Bleed +2 mm mặc định tắt khi khởi động, tạo khuôn mới hoặc khôi phục mặc định. Bấm nút Bleed +2 trên thanh bản vẽ hoặc bật Guide bleed +2 mm trong Nét kỹ thuật & ốc để sử dụng; hai điều khiển đồng bộ khi thao tác. Hồ sơ khuôn đã lưu vẫn mở theo thiết lập đã lưu.

GOOGLE DRIVE TRÊN IPHONE/IPAD
Trong Kho khuôn, mục Google Drive trên iPhone/iPad lưu đường dẫn thư mục riêng
trên thiết bị. Chọn khuôn, Chuẩn bị 2 PDF > Chia sẻ 2 PDF, rồi chọn
Google Drive hoặc Tệp và cùng thư mục. Nếu không hỗ trợ chia sẻ nhiều file,
dùng hai nút tải riêng. Chọn Thay thế nếu trùng và ứng dụng đích hỗ trợ;
Safari không tự ghi đè. Nhập PDF kỹ thuật lưu trữ / JSON từ Drive/Tệp để đọc lại.
Đường dẫn chỉ là lối tắt, không xác thực API
Google, không tự đồng bộ, không thay đổi quyền truy cập của thư mục.

PHIẾU THÔNG SỐ KỸ THUẬT A4
Sau khi xác nhận Lưu khuôn, BoxGrid ghi ảnh chụp thông số kỹ thuật vào
hồ sơ và tự thêm lịch sử kích thước. Khi tự động lưu Drive đã bật, ghi 2 PDF thẳng vào thư mục. Nếu chưa liên kết,
có thể yêu cầu tải PDF khuôn và PDF A4 đứng (210 × 297 mm); bỏ tích nếu không cần. Mở Kho khuôn > Xem >
Phiếu kỹ thuật A4 (PDF) để xuất lại. PDF sử dụng bản dàn vector thu nhỏ,
bảng vật liệu, định lượng, kích thước, số bát, sản lượng, khổ xả/khổ mẹ,
tiêu hao và ô ký xác nhận. Phiếu A4 không thay thế CAD tỷ lệ 1:1.
Mỗi cặp PDF Drive có phiếu A4; nếu người dùng chưa liên kết
Drive, dữ liệu vẫn lưu trên thiết bị. Hồ sơ cũ chưa có bản chụp sẽ dùng các
thông số đã lưu; không giả lập bản CAD nếu dựng lại không khớp.

Phiếu A4 gồm cao tai cài, rộng tai dán, cao tai gẩy, mấu E và cao đáy D/G/R (hộp đáy chéo), khe ngang/dọc/trong cặp, nhíp in, mượn nhíp và độ lấn thực tế. Các khe ghi theo thông số dàn, không phải khoảng hở dao tối thiểu. Mức mượn nhíp lấy từ kết quả tính đã giới hạn. Dữ liệu hồ sơ cũ chỉ được bổ sung nếu có thông số CAD đã lưu phù hợp.

TỰ ĐIỀN QUY CÁCH QT-TK-BB-01 Rev.01 (17/12/2026): Bảng IV tai dán theo b/c/vật liệu; mấu E của hộp đáy chéo = d_cc, tổng chiều cao đáy vẫn do công thức CAD D=b/2+E. Bảng V tai cài theo a. Biên nửa mở (x < số đo ≤ y). Giấy không bồi <300 GSM chọn cận dưới; 300–350 chọn giữa (có thể lẻ 0,5 mm); >350 chọn cận trên. Bồi F chọn giữa; E/B chọn trên. Không suy diễn ô KAD, ngoài phạm vi hoặc sóng chưa có quy tắc. Chưa GSM tạm chọn giữa và gắn TĐKT; chưa loại sóng chỉ tự điền giá trị cố định. Carton sóng trực tiếp tạm đối chiếu cột bồi và yêu cầu TĐKT. Ô sửa tay giữ nguyên đến khi bấm Tự động lại / Áp dụng lại bảng. Hồ sơ cũ bảo toàn kích thước; khuôn mới bật tự điền, không đổi công thức CAD hoặc bù dày.
