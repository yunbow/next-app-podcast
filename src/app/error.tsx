"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // エラーをログに記録
    console.error("Application error:", error);
  }, [error]);

  return (
    <html>
      <body>
        <div className="container mx-auto px-4 py-16 flex items-center justify-center min-h-screen">
          <Card className="max-w-md w-full">
            <CardHeader>
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-destructive" />
                <CardTitle>エラーが発生しました</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                申し訳ございません。予期しないエラーが発生しました。
              </p>
              {error.digest && (
                <p className="text-xs text-muted-foreground mt-2">
                  エラーID: {error.digest}
                </p>
              )}
            </CardContent>
            <CardFooter className="flex gap-2">
              <Button onClick={reset}>再試行</Button>
              <Button variant="outline" onClick={() => (window.location.href = "/")}>
                ホームに戻る
              </Button>
            </CardFooter>
          </Card>
        </div>
      </body>
    </html>
  );
}
