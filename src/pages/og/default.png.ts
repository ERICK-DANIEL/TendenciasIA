import type { APIRoute } from 'astro';
import { renderDefaultOgPng } from '@lib/og';

export const GET: APIRoute = async () => {
  const pngBuffer = await renderDefaultOgPng();

  return new Response(new Uint8Array(pngBuffer), {
    headers: {
      'Content-Type': 'image/png',
    },
  });
};
