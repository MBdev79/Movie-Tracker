import { Outlet } from "react-router-dom";
import { Navbar } from "./Navbar";

export function AppShell(){
    return (
        <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
            <Navbar />
            <main style={{ width: "min(1100px, 92%)", margin: "24px auto", flex: 1 }}>
                <Outlet />
            </main>
        </div>
    );
}