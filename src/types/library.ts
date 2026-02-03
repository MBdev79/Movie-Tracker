export type LibraryStatus = "watchlist" | "watched";

export type LibraryItem = {
    movieId: number;
    status: LibraryStatus;
    addedAt: string; //ISO date
    watchedAt?: string; //ISO date(solo se watched)
    rating?: number; //1..10 (solo se watched)
};