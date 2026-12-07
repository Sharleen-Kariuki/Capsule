export default function PageStub({ title, description }: { title: string, description: string }) { 
    return (
        <main className="page-shell">
            <div className="container">
                <div className="card">
                    <h1>{title}</h1>
                    <p style={{ marginTop: "0.75rem", color: "var(--color-text-muted)" }}>
                        {description}
                    </p>
                </div>
            </div>
        </main>
    )
}