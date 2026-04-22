import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/client.js';
import GigCard from '../components/GigCard.jsx';
import { GigCardSkeleton } from '../components/Skeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';
import Icon from '../components/Icon.jsx';

const SKILLS_SUGGEST = ['React', 'Node.js', 'Python', 'Figma', 'Flutter', 'Writing', 'SEO', 'Excel'];

export default function Gigs() {
  const [params, setParams] = useSearchParams();
  const [filters, setFilters] = useState({
    q: params.get('q') || '',
    skill: params.get('skill') || '',
    category: params.get('category') || '',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || '',
    minRating: params.get('minRating') || '',
    sort: params.get('sort') || 'recent',
  });
  const [items, setItems] = useState(null);
  const [total, setTotal] = useState(0);

  const load = async (f = filters) => {
    setItems(null);
    const q = Object.fromEntries(Object.entries(f).filter(([, v]) => v !== '' && v !== 0));
    const { data } = await api.get('/gigs', { params: q });
    setItems(data.items);
    setTotal(data.total);
  };

  useEffect(() => {
    load(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const update = (patch) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    const clean = Object.fromEntries(Object.entries(next).filter(([, v]) => v !== '' && v !== 0));
    setParams(clean);
    load(next);
  };

  const clear = () => {
    const next = {
      q: '',
      skill: '',
      category: '',
      minPrice: '',
      maxPrice: '',
      minRating: '',
      sort: 'recent',
    };
    setFilters(next);
    setParams({});
    load(next);
  };

  return (
    <div className="container-app py-8 grid lg:grid-cols-[280px_1fr] gap-6">
      <aside className="space-y-4 lg:sticky lg:top-20 self-start">
        <div className="card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold flex items-center gap-2">
              <Icon name="filter" size={16} stroke /> Filters
            </h3>
            <button onClick={clear} className="text-xs text-brand-600 hover:underline">
              Reset all
            </button>
          </div>

          <div>
            <label className="label">Keyword</label>
            <div className="relative">
              <Icon name="search" size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                className="input pl-8"
                value={filters.q}
                onChange={(e) => setFilters({ ...filters, q: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && update({ q: filters.q })}
                placeholder="React, logo, writing…"
              />
            </div>
          </div>

          <div>
            <label className="label">Price range</label>
            <div className="flex gap-2">
              <input
                className="input"
                type="number"
                min="0"
                placeholder="Min $"
                value={filters.minPrice}
                onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                onBlur={() => update({ minPrice: filters.minPrice })}
              />
              <input
                className="input"
                type="number"
                min="0"
                placeholder="Max $"
                value={filters.maxPrice}
                onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                onBlur={() => update({ maxPrice: filters.maxPrice })}
              />
            </div>
          </div>

          <div>
            <label className="label">Minimum rating</label>
            <div className="grid grid-cols-5 gap-1">
              {[0, 2, 3, 4, 4.5].map((r) => (
                <button
                  key={r}
                  onClick={() => update({ minRating: String(r) })}
                  className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    String(filters.minRating || 0) === String(r)
                      ? 'bg-brand-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {r === 0 ? 'Any' : `${r}+`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="label">Popular skills</label>
            <div className="flex flex-wrap gap-1.5">
              {SKILLS_SUGGEST.map((s) => {
                const active = filters.skill === s;
                return (
                  <button
                    key={s}
                    onClick={() => update({ skill: active ? '' : s })}
                    className={`chip ${active ? 'bg-brand-600 !text-white' : ''}`}
                  >
                    {s}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </aside>

      <section>
        <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold">
              {filters.q ? `Results for "${filters.q}"` : 'Browse all gigs'}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {items === null ? 'Loading…' : `${total} gigs found`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-sm text-slate-500">Sort</label>
            <select
              className="input max-w-[180px]"
              value={filters.sort}
              onChange={(e) => update({ sort: e.target.value })}
            >
              <option value="recent">Newest</option>
              <option value="rating">Top rated</option>
              <option value="popular">Most ordered</option>
              <option value="price_asc">Price: low → high</option>
              <option value="price_desc">Price: high → low</option>
            </select>
          </div>
        </div>

        {items === null ? (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <GigCardSkeleton key={i} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon="search"
            title="No gigs match your filters"
            description="Try widening your price range or clearing filters."
            action={
              <button className="btn-outline" onClick={clear}>
                Reset filters
              </button>
            }
          />
        ) : (
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {items.map((g) => (
              <GigCard key={g._id} gig={g} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
