// PM2 process for the VPS. Start with: pm2 start deploy/ecosystem.config.cjs && pm2 save
module.exports = {
  apps: [
    {
      name: "aliaziz-design",
      cwd: "/var/www/aliaziz-design/current",
      script: "server.js", // from .next/standalone
      env: { NODE_ENV: "production", PORT: 3010, HOSTNAME: "127.0.0.1" },
      instances: 1, // the chat rate limiter is in-memory; keep a single instance
      max_memory_restart: "400M",
    },
  ],
};
