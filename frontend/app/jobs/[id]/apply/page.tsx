
import { Suspense } from "react";
import ApplyForm from "./ApplyForm";

export default function ApplyPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-50">
          <p className="font-semibold text-blue-600">
            Loading application page...
          </p>
        </main>
      }
    >
      <ApplyForm />
    </Suspense>
  );
}
