"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormError } from "@/components/common/FormError";
import Link from "next/link";
import { useTranslations } from "@/lib/i18n/use-translations";
import { registerSchema, type RegisterFormInput } from "@/features/auth/schema";

export function RegisterForm() {
  const t = useTranslations();
  const router = useRouter();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormInput) => {
    setServerError("");
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        router.push("/login");
      } else {
        setServerError(result.error || "登録に失敗しました");
      }
    } catch {
      setServerError("エラーが発生しました");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t.auth.registerTitle}</CardTitle>
        <CardDescription>{t.common.appName}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {serverError && <FormError message={serverError} />}
          <div className="space-y-2">
            <Label htmlFor="name">ユーザー名</Label>
            <Input
              id="name"
              type="text"
              {...register("name")}
              disabled={isSubmitting}
              placeholder="表示名を入力してください"
            />
            {errors.name && <FormError message={errors.name.message} />}
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">{t.common.email}</Label>
            <Input
              id="email"
              type="email"
              {...register("email")}
              disabled={isSubmitting}
            />
            {errors.email && <FormError message={errors.email.message} />}
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">パスワード</Label>
            <Input
              id="password"
              type="password"
              {...register("password")}
              disabled={isSubmitting}
              placeholder="8文字以上、英字と数字を含む"
            />
            {errors.password && <FormError message={errors.password.message} />}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">パスワード（確認）</Label>
            <Input
              id="confirmPassword"
              type="password"
              {...register("confirmPassword")}
              disabled={isSubmitting}
              placeholder="パスワードを再入力"
            />
            {errors.confirmPassword && (
              <FormError message={errors.confirmPassword.message} />
            )}
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "登録中..." : "登録"}
          </Button>
        </form>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          {t.auth.hasAccount}{" "}
          <Link href="/login" className="text-primary hover:underline">
            {t.common.login}
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
