import { BetaAnalyticsDataClient } from "@google-analytics/data";
import { AnalyticsAdminServiceClient } from "@google-analytics/admin";

// GA4 Data API クライアント（シングルトン）
let dataClient: BetaAnalyticsDataClient | null = null;

// GA4 Admin API クライアント（シングルトン）
let adminClient: AnalyticsAdminServiceClient | null = null;

/**
 * GA4 Data API クライアントを取得
 */
export function getDataClient(): BetaAnalyticsDataClient {
  if (!dataClient) {
    dataClient = new BetaAnalyticsDataClient();
  }
  return dataClient;
}

/**
 * GA4 Admin API クライアントを取得
 */
export function getAdminClient(): AnalyticsAdminServiceClient {
  if (!adminClient) {
    adminClient = new AnalyticsAdminServiceClient();
  }
  return adminClient;
}

/**
 * 環境変数またはパラメータからプロパティIDを取得
 */
export function getPropertyId(inputPropertyId?: string): string {
  const propertyId = inputPropertyId || process.env.GA4_PROPERTY_ID;
  
  if (!propertyId) {
    throw new Error(
      "プロパティIDが指定されていません。" +
      "環境変数 GA4_PROPERTY_ID を設定するか、パラメータで指定してください。"
    );
  }

  return propertyId;
}

/**
 * プロパティIDを API 用のフォーマット（properties/XXXXX）に変換
 */
export function formatPropertyPath(propertyId: string): string {
  // 既に "properties/" 形式ならそのまま
  if (propertyId.startsWith("properties/")) {
    return propertyId;
  }
  return `properties/${propertyId}`;
}

/**
 * API レスポンスからプロパティIDを抽出
 */
export function extractPropertyId(propertyPath: string): string {
  return propertyPath.replace("properties/", "");
}

/**
 * 認証情報の確認
 * 
 * Google Cloud ライブラリは以下の順序で認証情報を自動検索:
 * 1. GOOGLE_APPLICATION_CREDENTIALS 環境変数
 * 2. gcloud auth application-default login の認証情報
 * 3. GCE/Cloud Run などの環境のメタデータサーバー
 */
export function validateCredentials(): void {
  // 認証情報の存在確認は行わない（ライブラリが自動で探す）
  // 実際の認証エラーはAPI呼び出し時に発生する
  console.error("認証情報を確認中...");
  console.error("- GOOGLE_APPLICATION_CREDENTIALS:", process.env.GOOGLE_APPLICATION_CREDENTIALS ? "設定済み" : "未設定（gcloud ADCを使用）");
}

/**
 * GA4 レポートの共通オプション型
 */
export interface RunReportOptions {
  property: string;
  dateRanges: Array<{
    startDate: string;
    endDate: string;
  }>;
  dimensions?: Array<{ name: string }>;
  metrics?: Array<{ name: string }>;
  dimensionFilter?: {
    filter?: {
      fieldName: string;
      stringFilter?: {
        matchType:
          | "EXACT"
          | "BEGINS_WITH"
          | "ENDS_WITH"
          | "CONTAINS"
          | "FULL_REGEXP"
          | "PARTIAL_REGEXP";
        value: string;
        caseSensitive?: boolean;
      };
    };
  };
  orderBys?: Array<{
    metric?: { metricName: string };
    dimension?: { dimensionName: string };
    desc?: boolean;
  }>;
  limit?: number;
  offset?: number;
}

/**
 * レポート実行のヘルパー関数
 */
export async function executeReport(options: RunReportOptions) {
  const client = getDataClient();
  const [response] = await client.runReport(options);
  return response;
}

/**
 * リアルタイムレポート実行のヘルパー関数
 */
export async function executeRealtimeReport(options: {
  property: string;
  dimensions?: Array<{ name: string }>;
  metrics?: Array<{ name: string }>;
}) {
  const client = getDataClient();
  const [response] = await client.runRealtimeReport(options);
  return response;
}

