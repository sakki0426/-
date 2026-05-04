# 旅行アプリ (Travel App)

目的地・日程を入力するだけで、マップ表示・最適ルート・グルメ/観光/お土産のレコメンド・旅程の自動生成を一括提供する旅行アプリ。

## アーキテクチャ

```
travel-app/
├── backend/        # FastAPI (Python)
├── frontend/       # React Native
├── docker-compose.yml
└── .env.example
```

## 技術スタック

| レイヤー | 技術 |
|---|---|
| フロントエンド | React Native |
| バックエンド | Python / FastAPI |
| 地図 | Google Maps API / Mapbox GL |
| AI | Claude API |
| DB | PostgreSQL + Redis |
| インフラ | Docker / AWS |

## 開発環境の起動

```bash
# 環境変数の設定
cp .env.example .env
# 各APIキーを .env に設定する

# Docker で全サービス起動
docker-compose up -d

# バックエンドのみ起動（開発時）
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload

# フロントエンドのみ起動（開発時）
cd frontend
npm install
npx expo start
```

## 開発フェーズ

| フェーズ | 期間 | 内容 |
|---|---|---|
| Phase 1 | 〜2ヶ月 | マップ表示・基本ルート作成・ユーザー認証 |
| Phase 2 | 〜3ヶ月 | AIレコメンド（グルメ・観光・土産） |
| Phase 3 | 〜2ヶ月 | AI旅程自動生成・共有・エクスポート機能 |

## API ドキュメント

バックエンド起動後: http://localhost:8000/docs
