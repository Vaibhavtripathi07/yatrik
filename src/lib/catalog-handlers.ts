import { NextResponse } from 'next/server';
import { getSessionFromCookies } from './auth';
import { mutateDb, readDb, syncCollectionToMongo } from './store';
import { safeId, slugify } from './utils';

type CatalogKey = 'destinations' | 'adventures' | 'packages' | 'accommodations' | 'vehicles';

export function createCollectionHandlers(key: CatalogKey, singular: string) {
  return {
    async GET(req: Request) {
      const { searchParams } = new URL(req.url);
      const q = (searchParams.get('q') || '').trim().toLowerCase();
      const db = await readDb();
      let items = [...db[key]] as unknown as Record<string, unknown>[];
      if (q) {
        items = items.filter((item) => JSON.stringify(item).toLowerCase().includes(q));
      }
      return NextResponse.json({ items, total: items.length });
    },

    async POST(req: Request) {
      const session = await getSessionFromCookies();
      if (!session || session.role !== 'admin') {
        return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
      }
      try {
        const body = (await req.json()) as Record<string, unknown>;
        const label = String(body.name || body.title || '').trim();
        if (!label) {
          return NextResponse.json(
            { error: `A name/title is required to create a ${singular}.` },
            { status: 400 }
          );
        }

        const id = safeId(key.slice(0, 4));
        const slug = String(body.slug || slugify(label));
        const record = {
          ...body,
          id,
          slug,
          rating: typeof body.rating === 'number' ? body.rating : 4.7,
          reviewCount: typeof body.reviewCount === 'number' ? body.reviewCount : 0,
        };

        await mutateDb((db) => {
          (db[key] as unknown as Record<string, unknown>[]).unshift(record);
        });
        await syncCollectionToMongo(key, 'upsert', record as { id: string } & Record<string, unknown>);
        return NextResponse.json({ item: record }, { status: 201 });
      } catch (err) {
        console.error(`[CATALOG CREATE ${key}]`, err);
        return NextResponse.json({ error: `Could not create ${singular}.` }, { status: 500 });
      }
    },
  };
}

export function createItemHandlers(key: CatalogKey, singular: string) {
  return {
    async GET(_req: Request, context: { params: { id: string } }) {
      const db = await readDb();
      const target = (db[key] as unknown as Record<string, unknown>[]).find(
        (item) => item.id === context.params.id || item.slug === context.params.id
      );
      if (!target) {
        return NextResponse.json({ error: `${singular} not found.` }, { status: 404 });
      }
      return NextResponse.json({ item: target });
    },

    async PATCH(req: Request, context: { params: { id: string } }) {
      const session = await getSessionFromCookies();
      if (!session || session.role !== 'admin') {
        return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
      }
      const updates = (await req.json()) as Record<string, unknown>;
      const updated = await mutateDb((db) => {
        const list = db[key] as unknown as Record<string, unknown>[];
        const idx = list.findIndex(
          (item) => item.id === context.params.id || item.slug === context.params.id
        );
        if (idx === -1) return null;
        list[idx] = { ...list[idx], ...updates, id: list[idx].id };
        return list[idx];
      });
      if (!updated) {
        return NextResponse.json({ error: `${singular} not found.` }, { status: 404 });
      }
      await syncCollectionToMongo(key, 'upsert', updated as { id: string } & Record<string, unknown>);
      return NextResponse.json({ item: updated });
    },

    async DELETE(_req: Request, context: { params: { id: string } }) {
      const session = await getSessionFromCookies();
      if (!session || session.role !== 'admin') {
        return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
      }
      const removed = await mutateDb((db) => {
        const list = db[key] as unknown as Record<string, unknown>[];
        const idx = list.findIndex(
          (item) => item.id === context.params.id || item.slug === context.params.id
        );
        if (idx === -1) return null;
        const [item] = list.splice(idx, 1);
        return item;
      });
      if (!removed) {
        return NextResponse.json({ error: `${singular} not found.` }, { status: 404 });
      }
      await syncCollectionToMongo(key, 'delete', removed as { id: string } & Record<string, unknown>);
      return NextResponse.json({ success: true, id: removed.id });
    },
  };
}
