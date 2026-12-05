export default function PostLoading() {
  return (
    <main className="container page article">
      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 12 }}>
        <div className="skel" style={{ width: "38%", height: 12, borderRadius: 6 }} />
        <div className="skel" style={{ width: "100%", height: 42, borderRadius: 10 }} />
        <div className="skel" style={{ width: "68%", height: 42, borderRadius: 10 }} />
        <div className="skel" style={{ width: "100%", aspectRatio: "16/10", borderRadius: 26, marginTop: 10 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 16 }}>
          <div className="skel" style={{ width: "100%", height: 16, borderRadius: 6 }} />
          <div className="skel" style={{ width: "94%", height: 16, borderRadius: 6 }} />
          <div className="skel" style={{ width: "82%", height: 16, borderRadius: 6 }} />
        </div>
      </div>
    </main>
  );
}