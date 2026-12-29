/** How the gallery is laid out as a photo book: double pages of at most 8 pictures, 4 per page. The pictures are
 * spread evenly, so there is never a nearly empty double page at the end: 9 become 5 + 4, not 8 + 1. */
export function photoBook<T>(items: T[]): T[][][] {
    const spreads = Math.ceil(items.length / 8), book: T[][][] = [];
    for (let i = 0, start = 0; i < spreads; i++) {
        const count = Math.ceil((items.length - start) / (spreads - i)), left = Math.ceil(count / 2);
        book.push([items.slice(start, start + left), items.slice(start + left, start + count)]);
        start += count;
    }
    return book;
}
