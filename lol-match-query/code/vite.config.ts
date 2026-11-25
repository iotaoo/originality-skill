import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Riot API 不允许浏览器跨域，dev/preview 均经本地代理转发，
 * 密钥从 .env 的 VITE_RIOT_API_KEY 读取并注入请求头（不进前端 bundle）。
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const key = env.VITE_RIOT_API_KEY;

  const routes: Record<string, string> = {
    '/riot/kr': 'https://kr.api.riotgames.com',
    '/riot/jp1': 'https://jp1.api.riotgames.com',
    '/riot/na1': 'https://na1.api.riotgames.com',
    '/riot/euw1': 'https://euw1.api.riotgames.com',
    '/riot/asia': 'https://asia.api.riotgames.com',
    '/riot/americas': 'https://americas.api.riotgames.com',
    '/riot/europe': 'https://europe.api.riotgames.com',
  };

  const buildProxy = () =>
    Object.fromEntries(
      Object.entries(routes).map(([prefix, target]) => [
        prefix,
        {
          target,
          changeOrigin: true,
          rewrite: (p: string) => p.slice(prefix.length) || '/',
          ...(key ? { headers: { 'X-Riot-Token': key } } : {}),
        },
      ]),
    );

  return {
    plugins: [react()],
    server: { proxy: buildProxy() },
    preview: { proxy: buildProxy() },
  };
});
