import storefront from 'vinext/server/app-router-entry';

export default {
  fetch: storefront.fetch,
  async scheduled(_event: unknown, env: { ADMIN_TOKEN: string } & NonNullable<Parameters<typeof storefront.fetch>[1]>, ctx: NonNullable<Parameters<typeof storefront.fetch>[2]>) {
    const request = new Request('https://bottomslineclothing.com/api/admin/birthday-send', {
      method: 'POST', headers: { Authorization: 'Bearer ' + env.ADMIN_TOKEN },
    });
    const response = await storefront.fetch(request, env, ctx);
    if (!response.ok) throw new Error('Birthday delivery job failed with status ' + response.status);
  },
};
