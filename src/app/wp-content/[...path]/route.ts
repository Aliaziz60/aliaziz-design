// The site used to run on WordPress. Its system files are gone for good: answer 410 so Google drops them.
const gone = () => new Response("Gone", { status: 410, headers: { "X-Robots-Tag": "noindex" } });
export const GET = gone;
export const HEAD = gone;
