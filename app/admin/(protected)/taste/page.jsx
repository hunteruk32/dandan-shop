import Link from "next/link";
import { getTasteStats } from "@/lib/tasteDb";

export const dynamic = "force-dynamic";

export default async function AdminTastePage() {
  const stats = await getTasteStats().catch(() => null);
  return (
    <div className="wrap" style={{ maxWidth: 800 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <h1 className="serif" style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>취향 게임 결과</h1>
        <Link href="/admin" style={{ fontSize: 13, fontWeight: 700, color: "var(--ink)" }}>← 대시보드</Link>
      </div>
      {!stats ? (
        <p style={{ color: "var(--muted)" }}>결과를 불러오지 못했어요.</p>
      ) : (
        <>
          <p style={{ color: "var(--muted)", fontSize: 14, marginTop: 0 }}>
            참여 {stats.total}명{stats.total < 30 ? " · 아직 표본이 적어서 참고용으로만 봐 주세요." : ""}
          </p>
          {stats.questions.map((q) => (
            <section key={q.id} className="card" style={{ flexDirection: "column", alignItems: "stretch", gap: 10, marginBottom: 14 }}>
              <div style={{ fontWeight: 800, fontSize: 15 }}>{q.title}</div>
              {q.options.map((o) => {
                const pct = stats.total ? Math.round((o.count / stats.total) * 100) : 0;
                return (
                  <div key={o.value} style={{ fontSize: 13 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span>{o.emoji} {o.label}</span>
                      <b>{o.count}명 · {pct}%</b>
                    </div>
                    <div style={{ height: 8, borderRadius: 99, background: "var(--line)", overflow: "hidden" }}>
                      <div style={{ width: `${pct}%`, height: "100%", background: "var(--ink)" }} />
                    </div>
                  </div>
                );
              })}
            </section>
          ))}
        </>
      )}
    </div>
  );
}
