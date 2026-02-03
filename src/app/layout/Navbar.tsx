import { NavLink } from "react-router-dom";

export function Navbar() {
    return (
        <header style={{ borderBottom: "1px solid #e5e5e5" }}>
            <div
            style={{ 
                width: "min(1100px, 92%)",
                margin: "0 auto",
                padding: "14px 0",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
            }}
            >
                <NavLink
                to="/"
                className={({ isActive }) => 
                `navlink brand ${isActive ? "active" : ""}`
            }
            >
                Movie Tracker
            </NavLink>

            <nav style={{ display: "flex", gap: 14 }}>
                <NavLink
                to="/library"
                className={({ isActive }) =>
                `navlink ${isActive ? "active" : ""}`
            }
            >
                My Library
            </NavLink>
            </nav>
            </div>
        </header>
    );
}