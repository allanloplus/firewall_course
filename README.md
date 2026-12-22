# 防火牆實戰互動課

Allan 講師與阿拉蕾助教帶路的防火牆互動教學網頁，涵蓋觀念、實體設備、網路架構、政策管理、日常維運與 ISO/IEC 27001:2022 稽核。

## 怎麼開啟

- 直接用瀏覽器開啟 `index.html`，不需要安裝或編譯。
- 放上 GitHub Pages：Settings → Pages → Branch 選擇本分支與 `/ (root)`。
- 學習進度存在瀏覽器的 localStorage，不會上傳。講師授課時，可在首頁勾選「自由選章」解鎖全部內容。

## 課程內容

| 關 | 主題 | 闖關遊戲 |
|---|---|---|
| 1 | 認識防火牆 | 封包守門員 |
| 2 | 走進機房（3D） | 接線任務 |
| 3 | 網路架構與分區（3D） | 分區佈署 |
| 4 | 規則與防護功能 | 規則急診室 |
| 5 | 防火牆政策管理 | 政策總管 |
| 6 | IT 日常維運 | 值班 24 小時 |
| 7 | ISO 27001 控制項 | 證據配對 |
| 8 | 稽核現場 | 大魔王稽核戰 |

另有三個參考頁：

- **政策與規則**：十類問題規則（沒有流量、任何對任何、過期、被遮蔽等）的找法、判斷與安全處理步驟；可複製的 14 節政策範本；稽核問答表。
- **控制項百科**：35 組相關要求與證據勾選清單。
- **課後測驗**：28 題抽 10 題，80 分通過，產生通過證明書。

## 修改內容

| 要改什麼 | 檔案 |
|---|---|
| 課程台詞與板書 | `js/data-lessons.js` |
| 遊戲題目 | `js/data-games.js` |
| 政策範本、問題規則、稽核問答 | `js/data-policy.js` |
| 控制項 | `js/data-controls.js` |
| 測驗題庫 | `js/data-quiz.js` |
| 3D 標籤說明 | `js/data-spots.js` |
| 真實設備照片 | `js/data-photos.js`、`assets/photos/` |

改過台詞後要重新合成語音（只會處理有變動的句子）：

```bash
pip install edge-tts && python3 tools/gen_voice.py
```

還沒有語音檔的句子，會改用瀏覽器內建語音。

## 語音

| 角色 | 語音 |
|---|---|
| Allan 講師 | 雲哲 `zh-TW-YunJheNeural`（與 ISO 27001 三小時課相同） |
| 阿拉蕾助教 | 曉雨 `zh-TW-HsiaoYuNeural`，調高音調（與 ISO 27001 三小時課相同） |
| 大魔王稽核員 | 雲哲，低沉放慢 |
| 阿花 | 曉臻 `zh-TW-HsiaoChenNeural` |
| 阿發 | 雲哲，調高加快 |

**日後換成 Allan 真人聲音**：`audio/lines.json` 是檔名與台詞的對照表。把錄音存成同檔名的 mp3，覆蓋 `audio/a-*.mp3` 即可，程式不用改。

目前的語音以 edge-tts 合成。若課程要商業販售，請先確認微軟授權，或改用 Azure Speech 正式服務重新合成同名語音。

## 證明書簽名

預設以文字排出講師姓名。要用簽名圖檔，在 `index.html` 載入 `js/cert.js` 之前加入：

```html
<script>window.FW_SIGNATURE = "assets/signature.png";</script>
```

`FW_SIGNATURE` 若使用檔案路徑，請以網站方式開啟；要支援直接開啟檔案，請改填 `data:image/png;base64,...`。

## 素材授權

- 角色圖：Allan Lo 提供。
- 設備照片：Wikimedia Commons，作者與授權標示於首頁照片下方（CC BY-SA）。
- three.js：MIT License。

標準內容以精要改寫呈現，實際要求以 ISO/IEC 27001:2022 原文為準。課程中的公司、人員、位址與數據皆為虛構。
