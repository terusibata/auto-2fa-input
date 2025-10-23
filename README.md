# 2FA Authenticator - Auto Input

Plasmoを使って作成した、2段階認証コードを管理・自動入力するブラウザ拡張機能です。

## 機能

- ✨ 2段階認証コード（TOTP）の生成と表示
- 🔐 複数のアカウントを管理
- 📝 アカウントの登録・編集・削除
- 🎯 ブラウザ上で自動入力
- 📋 ワンクリックでコードをコピー
- ⏱️ リアルタイムでコードの有効期限を表示
- 💅 TailwindCSSによる美しいUI

## 使い方

### インストール

1. リポジトリをクローン
```bash
git clone <repository-url>
cd auto-2fa-input
```

2. 依存関係をインストール
```bash
pnpm install
```

3. ビルド
```bash
pnpm build
```

4. ブラウザに拡張機能を読み込む
   - Chromeの場合: `chrome://extensions/` を開く
   - 「デベロッパーモード」を有効にする
   - 「パッケージ化されていない拡張機能を読み込む」をクリック
   - `build/chrome-mv3-prod` フォルダを選択

### 開発モード

開発中は以下のコマンドでホットリロードが有効になります：

```bash
pnpm dev
```

### アカウントの登録

1. ブラウザのツールバーにある拡張機能のアイコンをクリック
2. 「+ 新しいアカウントを追加」ボタンをクリック
3. アカウント名とシークレットキーを入力
   - アカウント名: 例）Google, GitHub, AWS など
   - シークレットキー: Base32形式のTOTPシークレット（例: JBSWY3DPEHPK3PXP）
4. 「追加」ボタンをクリック

### コードの使用

#### 方法1: ポップアップから手動でコピー

1. 拡張機能のアイコンをクリック
2. 表示されている6桁のコードをクリックしてコピー
3. 2FA入力フィールドに貼り付け

#### 方法2: ページ上で自動入力

1. 2段階認証コードの入力フィールドがあるページを開く
2. 入力フィールドの近くに表示される🔑ボタンをクリック
3. アカウントを選択すると自動的にコードが入力されます

### アカウントの編集・削除

- **編集**: 各アカウントの「編集」ボタンをクリックして、名前やシークレットキーを変更
- **削除**: 「削除」ボタンをクリックして確認後、アカウントを削除

## 技術スタック

- [Plasmo](https://www.plasmo.com/) - ブラウザ拡張機能フレームワーク
- [React](https://react.dev/) - UIライブラリ
- [TypeScript](https://www.typescriptlang.org/) - 型安全性
- [TailwindCSS](https://tailwindcss.com/) - スタイリング
- [otplib](https://github.com/yeojz/otplib) - TOTP実装
- [@plasmohq/storage](https://docs.plasmo.com/framework/storage) - データ永続化

## プロジェクト構成

```
auto-2fa-input/
├── popup.tsx                    # ポップアップのメインUI
├── components/
│   ├── AccountItem.tsx         # アカウント表示コンポーネント
│   └── AccountForm.tsx         # アカウント追加/編集フォーム
├── contents/
│   └── auto-fill.tsx           # コンテンツスクリプト（自動入力）
├── lib/
│   ├── storage.ts              # ストレージ管理
│   └── totp.ts                 # TOTP生成
├── types.ts                    # 型定義
├── style.css                   # グローバルスタイル
├── tailwind.config.js          # TailwindCSS設定
└── postcss.config.js           # PostCSS設定
```

## セキュリティに関する注意

- シークレットキーはブラウザのローカルストレージに保存されます
- データは暗号化されていないため、デバイスへの物理的なアクセスがある場合は注意が必要です
- 重要なアカウントには、より安全な2FAアプリの使用を推奨します

## ライセンス

MIT

## 作者

terusibata
