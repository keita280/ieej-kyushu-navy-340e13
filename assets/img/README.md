# 写真素材の台帳（すべて仮写真）

| ファイル | 用途 | 種別 | 出典 | 元寸法 → 書き出し | 差し替え条件 |
|---|---|---|---|---|---|
| hero-v3a.jpg | TOPヒーロー背景（v3・2026-11-27採用：湾岸都市の夕景と光の帯。本人「電線がダサい」で鉄塔をやめた） | 生成 | ChatGPT Images（Codex CLI image_gen、モデルID非公開）／mocks/prompts/assets.md「hero v3」 | 1536×1024 → JPEG q86 | 支部が使える九州の夕景・都市の実写真へ |
| hero-v3b.jpg | ヒーロー予備案（洋上風車と研究施設。未使用） | 生成 | 同上 | 1536×1024 → JPEG q86 | — |
| hero-towers.jpg | 旧ヒーロー（v2：送電鉄塔。不採用・未使用） | 生成 | ChatGPT Images（Codex CLI image_gen、モデルID非公開）／mocks/prompts/assets.md 追記 | 1536×1024 → JPEG q82 | 支部が使える九州の送電線・夕景の実写真へ |
| event-hall.jpg | 注目行事・支部大会／連合大会の代表写真 | 生成 | 同上 | 1536×1024 → 1200幅 JPEG q80 | 過去の支部大会・講演会の実写真へ。生成の聴講者は実在の参加者ではない |
| event-wafer.jpg | 半導体製造プロセス体験実習 | 生成 | 同上 | 1536×1024 → 1200幅 | 実習会場・装置の実写真へ（許諾確認） |
| event-campus.jpg | 沖縄支所講演会 | 生成 | 同上 | 1536×1024 → 1200幅 | 琉球大学の実写真へ。生成の校舎を琉球大学の実景として使わない |

元のPNGは mocks/assets-src/ に保管。公開前にすべて実写真へ差し替える。

## 公式素材（電気学会の公式サイトから取得・2026-11-27）
| ファイル | 用途 | 出典 | 寸法 | 注意 |
|---|---|---|---|---|
| official/emblem.png | ヘッダー・フッターのエンブレム | https://www.iee.jp/assets/kansai/images/common/logo.png の左側を切り出し | 85×83 | 低解像度。SVG原本・使用許諾は支部・本部に要確認 |
| official/logo-ieej.png | 元のロゴ（エンブレム＋一般社団法人 電気学会）保管用 | 同上 | 268×83 | 同上 |
| official/apple-touch-icon.png | ホーム画面アイコン | https://www.iee.jp/apple-touch-icon.png | 144×144 | — |
| ../../favicon.ico | ファビコン | https://www.iee.jp/favicon.ico | 16×16 | — |
