import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { Streamdown } from 'streamdown';

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!prompt.trim()) {
      setError("الرجاء إدخال سؤال");
      return;
    }

    setLoading(true);
    setError("");
    setResponse("");

    try {
      const res = await fetch("/api/manus", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || `خطأ: ${res.status}`);
      }

      const data = await res.json();
      const message = data.choices?.[0]?.message?.content || "لم يتم استلام رد صالح.";
      setResponse(message);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "حدث خطأ غير متوقع";
      setError(errorMessage);
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && e.ctrlKey) {
      handleSubmit();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">اختبار Manus AI</h1>
          <p className="text-gray-600">اختبر واجهة برمجة تطبيقات Manus AI بسهولة</p>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle>أرسل سؤالك</CardTitle>
            <CardDescription className="text-blue-100">
              اكتب سؤالك في المربع أدناه واضغط على "إرسال" أو Ctrl+Enter
            </CardDescription>
          </CardHeader>

          <CardContent className="pt-6">
            <div className="space-y-4">
              {/* Input Area */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  السؤال:
                </label>
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="مثال: اشرح لي مفهوم الذكاء الاصطناعي بطريقة بسيطة"
                  className="min-h-32 resize-none"
                  disabled={loading}
                />
              </div>

              {/* Submit Button */}
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    جاري المعالجة...
                  </>
                ) : (
                  "إرسال"
                )}
              </Button>

              {/* Error Message */}
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-800 text-sm">
                    <span className="font-semibold">خطأ:</span> {error}
                  </p>
                </div>
              )}

              {/* Response Area */}
              {response && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    الرد:
                  </label>
                  <Card className="bg-gray-50 border-gray-200">
                    <CardContent className="pt-6">
                      <div className="prose prose-sm max-w-none">
                        <Streamdown>{response}</Streamdown>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Empty State */}
              {!response && !error && !loading && (
                <div className="p-8 text-center bg-gray-50 rounded-lg border border-dashed border-gray-300">
                  <p className="text-gray-500">سيظهر الرد هنا بعد إرسال سؤالك</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Info Box */}
        <Card className="mt-6 bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <p className="text-sm text-blue-900">
              <span className="font-semibold">ملاحظة أمنية:</span> مفتاح API الخاص بك محفوظ بأمان على الخادم ولا يتم إرساله أبداً من المتصفح.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
