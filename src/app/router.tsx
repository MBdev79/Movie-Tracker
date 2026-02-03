import { createBrowserRouter } from "react-router-dom";
import { AppShell } from "./layout/AppShell";
import { Home } from "../pages/Home";
import { MovieDetails } from "../pages/MovieDetails";
import { Library } from "../pages/Library";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <AppShell />,
        children: [
            { index: true, element: <Home />},
            { path: "movie/:id", element: <MovieDetails /> },
            { path: "library", element: <Library /> },
        ],
    },
]);