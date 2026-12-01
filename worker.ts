import storefront from 'vinext/server/app-router-entry';

export default {
  fetch: storefront.fetch,
  async scheduled(_event: unknown, env: { ADMIN_TOKEN: string } & NonNullable<Parameters<typeof storefront.fetch>[1]>, ctx: NonNullable<Parameters<typeof storefront.fetch>[2]>) {
    const request = new Request('https://bottomslineclothing.com/api/admin/birthday-send', {
      method: 'POST', headers: { Authorization: 'Bearer ' + env.ADMIN_TOKEN },
    });
    const now = Date.now();
    if (now >= Date.parse('2026-12-02T16:00:00Z') && now < Date.parse('2026-12-03T00:00:00Z')) {
      const launch = await storefront.fetch(new Request('https://bottomslineclothing.com/api/admin/hats-launch', {
        method: 'POST', headers: request.headers,
      }), env, ctx);
      if (!launch.ok) throw new Error('Hat launch delivery failed: ' + launch.status);
    }
    const response = await storefront.fetch(request, env, ctx);
    if (!response.ok) throw new Error('Birthday delivery job failed with status ' + response.status);
  },
};
