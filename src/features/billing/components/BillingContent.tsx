"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BackLink } from "@/components/common/BackLink";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { Check, X, Minus } from "lucide-react";
import {
  createCheckoutSessionAction,
  createPortalSessionAction,
} from "@/features/billing/server/billing-actions";

type PlanId = "free" | "basic" | "premium";

interface PlanMeta {
  id: PlanId;
  name: string;
  priceJpy: number;
  description: string;
}

const PLAN_META: readonly PlanMeta[] = [
  { id: "free",    name: "Free",    priceJpy: 0,    description: "まずは無料で試す" },
  { id: "basic",   name: "Basic",   priceJpy: 990,  description: "ヘビーリスナー向け" },
  { id: "premium", name: "Premium", priceJpy: 1980, description: "フル機能をすべて" },
] as const;

type FeatureCell = string | true | false | null;
// true = ✓, false = ×, null = —, string = specific value

interface FeatureRow {
  label: string;
  free: FeatureCell;
  basic: FeatureCell;
  premium: FeatureCell;
}

const FEATURES: readonly FeatureRow[] = [
  { label: "ポッドキャスト購読数",    free: "最大5件",   basic: "無制限",    premium: "無制限" },
  { label: "再生履歴",               free: "7日間",     basic: "30日間",    premium: "無制限" },
  { label: "プレイリスト作成",        free: false,       basic: "最大3件",   premium: "無制限" },
  { label: "エピソードメモ",          free: false,       basic: false,       premium: true },
  { label: "ダウンロード",            free: false,       basic: "10件/月",   premium: "無制限" },
  { label: "視聴統計ページ",          free: false,       basic: false,       premium: true },
  { label: "ソーシャル投稿・リアクション", free: "閲覧のみ", basic: "閲覧のみ", premium: true },
] as const;

const PLAN_RANK: Record<PlanId, number> = { free: 0, basic: 1, premium: 2 };

function FeatureValue({ value }: { value: FeatureCell }) {
  if (value === true)  return <Check className="h-4 w-4 text-primary mx-auto" />;
  if (value === false) return <X className="h-4 w-4 text-muted-foreground/50 mx-auto" />;
  if (value === null)  return <Minus className="h-4 w-4 text-muted-foreground/50 mx-auto" />;
  return <span className="text-xs font-medium">{value}</span>;
}

interface BillingContentProps {
  currentPlanId: PlanId;
  hasSubscription: boolean;
  periodEnd?: Date;
  success?: boolean;
}

export function BillingContent({
  currentPlanId,
  hasSubscription,
  periodEnd,
  success,
}: BillingContentProps) {
  const [loading, setLoading] = useState<string | null>(null);

  useEffect(() => {
    if (success) toast.success("プランを更新しました！");
  }, [success]);

  const handleUpgrade = async (planId: "basic" | "premium") => {
    setLoading(planId);
    const result = await createCheckoutSessionAction(planId);
    if (result.success) {
      window.location.assign(result.data.url);
    } else {
      toast.error(result.error);
      setLoading(null);
    }
  };

  const handlePortal = async () => {
    setLoading("portal");
    const result = await createPortalSessionAction();
    if (result.success) {
      window.location.assign(result.data.url);
    } else {
      toast.error(result.error);
      setLoading(null);
    }
  };

  return (
    <div>
      <BackLink href="/settings" label="設定に戻る" />
      <h1 className="text-2xl font-bold mb-2">サブスクリプション</h1>
      <p className="text-sm text-muted-foreground mb-6">
        {periodEnd
          ? `現在の期間終了日: ${new Date(periodEnd).toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric" })}`
          : "プランを選択してください"}
      </p>

      {/* プランカード */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {PLAN_META.map((plan) => {
          const isCurrent = plan.id === currentPlanId;
          const isHigher = PLAN_RANK[plan.id] > PLAN_RANK[currentPlanId];
          const isLower = PLAN_RANK[plan.id] < PLAN_RANK[currentPlanId];

          return (
            <Card
              key={plan.id}
              className={`flex flex-col ${isCurrent ? "border-primary ring-1 ring-primary" : ""}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-1">
                  <div>
                    <CardTitle className="text-base">{plan.name}</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">{plan.description}</p>
                  </div>
                  {isCurrent && (
                    <span className="text-xs font-medium bg-primary text-primary-foreground px-2 py-0.5 rounded-full whitespace-nowrap">
                      現在
                    </span>
                  )}
                </div>
                <p className="text-xl font-bold mt-1">
                  {plan.priceJpy === 0 ? "無料" : `¥${plan.priceJpy.toLocaleString()}`}
                  {plan.priceJpy > 0 && <span className="text-xs font-normal text-muted-foreground">/月</span>}
                </p>
              </CardHeader>
              <CardContent className="mt-auto pt-0">
                {isCurrent && hasSubscription && (
                  <Button variant="outline" size="sm" className="w-full" onClick={handlePortal} disabled={!!loading}>
                    {loading === "portal" ? "読み込み中..." : "プランを管理"}
                  </Button>
                )}
                {!isCurrent && isHigher && plan.id !== "free" && (
                  <Button size="sm" className="w-full" onClick={() => handleUpgrade(plan.id as "basic" | "premium")} disabled={!!loading}>
                    {loading === plan.id ? "読み込み中..." : "アップグレード"}
                  </Button>
                )}
                {!isCurrent && isLower && hasSubscription && (
                  <Button variant="outline" size="sm" className="w-full" onClick={handlePortal} disabled={!!loading}>
                    {loading === "portal" ? "読み込み中..." : "プランを変更"}
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* 機能比較テーブル */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">機能比較</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {/* ヘッダー行 */}
          <div className="grid grid-cols-4 gap-0 px-4 py-2 bg-muted/50 text-xs font-medium text-muted-foreground">
            <span>機能</span>
            {PLAN_META.map((p) => (
              <span key={p.id} className={`text-center ${p.id === currentPlanId ? "text-primary font-semibold" : ""}`}>
                {p.name}
              </span>
            ))}
          </div>
          <Separator />
          {FEATURES.map((row, i) => (
            <div key={row.label}>
              <div className="grid grid-cols-4 gap-0 px-4 py-3 text-sm items-center">
                <span className="text-muted-foreground">{row.label}</span>
                <div className={`text-center ${currentPlanId === "free" ? "font-medium text-foreground" : ""}`}>
                  <FeatureValue value={row.free} />
                </div>
                <div className={`text-center ${currentPlanId === "basic" ? "font-medium text-foreground" : ""}`}>
                  <FeatureValue value={row.basic} />
                </div>
                <div className={`text-center ${currentPlanId === "premium" ? "font-medium text-foreground" : ""}`}>
                  <FeatureValue value={row.premium} />
                </div>
              </div>
              {i < FEATURES.length - 1 && <Separator />}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
