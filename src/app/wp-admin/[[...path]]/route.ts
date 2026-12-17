// The site used to run on WordPress. Its admin and login are gone for good: answer 410 so bots and Google drop them.
const gone = () => new Response("Gone", { status: 410, headers: { "X-Robots-Tag": "noindex" } });
export const GET = gone;
export const HEAD = gone;
export const POST = gone;
