import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  ChevronsDownUp,
  ChevronsUpDown,
  Pencil,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import { useDemoStore } from '../state/DemoStoreContext';
import { GroceryItem, PALENGKE_META, PalengkeCategory } from '../types/models';
import {
  addDays,
  formatQuantity,
  formatShortDate,
  mondayOfWeek,
  parseIsoDate,
  toIsoDate
} from '../utils/formatters';

const CATEGORIES = (Object.keys(PALENGKE_META) as PalengkeCategory[]).sort(
  (a, b) => PALENGKE_META[a].sortOrder - PALENGKE_META[b].sortOrder
);

export const PalengkeScreen: React.FC = () => {
  const {
    state,
    rebuildPalengkeList,
    toggleGroceryItem,
    addManualGroceryItem,
    updateGroceryItem,
    deleteGroceryItem,
    clearCheckedGroceryItems,
    applyPalengkeTemplate,
    saveGroceryListAsTemplate,
    deletePalengkeTemplate
  } = useDemoStore();

  const [weekStartIso, setWeekStartIso] = useState(() => toIsoDate(mondayOfWeek()));
  const [collapsedCats, setCollapsedCats] = useState<Set<PalengkeCategory>>(() => new Set());
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<GroceryItem | null>(null);
  const [itemName, setItemName] = useState('');
  const [itemQty, setItemQty] = useState('1');
  const [itemUnit, setItemUnit] = useState('pcs');
  const [itemCat, setItemCat] = useState<PalengkeCategory>('GULAY');
  const [showTemplates, setShowTemplates] = useState(false);
  const [showSaveTpl, setShowSaveTpl] = useState(false);
  const [tplName, setTplName] = useState('');
  const [tplDesc, setTplDesc] = useState('');

  const weekItems = useMemo(
    () => state.groceryItems.filter((g) => g.weekStartIso === weekStartIso),
    [state.groceryItems, weekStartIso]
  );

  const grouped = useMemo(() => {
    const map = new Map<PalengkeCategory, GroceryItem[]>();
    for (const item of weekItems) {
      const list = map.get(item.palengkeCategory) ?? [];
      list.push(item);
      map.set(item.palengkeCategory, list);
    }
    return CATEGORIES.filter((cat) => (map.get(cat)?.length ?? 0) > 0).map((cat) => ({
      category: cat,
      items: (map.get(cat) ?? []).sort((a, b) => a.name.localeCompare(b.name))
    }));
  }, [weekItems]);

  const checkedCount = useMemo(() => weekItems.filter((i) => i.isChecked).length, [weekItems]);
  const allCollapsed = grouped.length > 0 && grouped.every((g) => collapsedCats.has(g.category));

  const shiftWeek = (deltaWeeks: number) => {
    const next = addDays(parseIsoDate(weekStartIso), deltaWeeks * 7);
    setWeekStartIso(toIsoDate(next));
  };

  const toggleAllCollapse = () => {
    if (allCollapsed) {
      setCollapsedCats(new Set());
    } else {
      setCollapsedCats(new Set(grouped.map((g) => g.category)));
    }
  };

  const toggleCategory = (cat: PalengkeCategory) => {
    setCollapsedCats((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  };

  const openCreateModal = () => {
    setEditingItem(null);
    setItemName('');
    setItemQty('1');
    setItemUnit('pcs');
    setItemCat('GULAY');
    setShowItemModal(true);
  };

  const openEditModal = (item: GroceryItem) => {
    setEditingItem(item);
    setItemName(item.name);
    setItemQty(String(item.totalQuantity));
    setItemUnit(item.unit);
    setItemCat(item.palengkeCategory);
    setShowItemModal(true);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    const qty = Number.parseFloat(itemQty) || 1;
    if (editingItem) {
      updateGroceryItem(editingItem.id, itemName, qty, itemUnit, itemCat);
    } else {
      addManualGroceryItem(weekStartIso, itemName, qty, itemUnit, itemCat);
    }
    setShowItemModal(false);
  };

  return (
    <div style={{ position: 'relative', flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <div className="screen-scroll">
        <div className="screen-inner" style={{ paddingBottom: 88 }}>
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 8,
              marginBottom: 8
            }}
          >
            <div>
              <h1 className="serif-title">Palengke &amp; Grocery List</h1>
              <p className="muted-text">
                {checkedCount} of {weekItems.length} items in basket
              </p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <button
                type="button"
                className="icon-btn"
                title="Sync from Meal Plan"
                aria-label="Sync from Meal Plan"
                onClick={() => rebuildPalengkeList(weekStartIso)}
              >
                <RefreshCw size={19} />
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                disabled={checkedCount === 0}
                onClick={() => clearCheckedGroceryItems(weekStartIso)}
              >
                Clear
              </button>
            </div>
          </div>

          {/* Week Switcher */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
            <span style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--lp-primary)' }}>
              Week of {formatShortDate(weekStartIso)}
            </span>
            <button type="button" className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => shiftWeek(-1)}>
              <ChevronLeft size={17} />
            </button>
            <button type="button" className="icon-btn" style={{ width: 32, height: 32 }} onClick={() => shiftWeek(1)}>
              <ChevronRight size={17} />
            </button>
          </div>

          {/* Toolbar */}
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 14 }}>
            <button type="button" className="btn btn--outlined btn--sm" onClick={() => setShowTemplates(true)}>
              <Sparkles size={14} /> Templates ({state.palengkeTemplates.length})
            </button>
            {grouped.length > 0 && (
              <button type="button" className="btn btn--ghost btn--sm" onClick={toggleAllCollapse}>
                {allCollapsed ? <ChevronsUpDown size={15} /> : <ChevronsDownUp size={15} />}
                {allCollapsed ? 'Expand' : 'Collapse'}
              </button>
            )}
          </div>

          {/* Category Cards (2-col on tablet/unfolded foldable) */}
          {grouped.length === 0 ? (
            <div className="lp-card" style={{ textAlign: 'center', padding: 26 }}>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>Your Palengke basket is empty</div>
              <p className="muted-text" style={{ marginBottom: 14 }}>
                Sync ingredients automatically from your weekly Meal Plan, apply a staple template,
                or add manual items with the + button.
              </p>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn--tonal btn--sm"
                  onClick={() => rebuildPalengkeList(weekStartIso)}
                >
                  <RefreshCw size={14} /> Sync from Meal Plan
                </button>
                <button
                  type="button"
                  className="btn btn--outlined btn--sm"
                  onClick={() => setShowTemplates(true)}
                >
                  <Sparkles size={14} /> Browse Templates
                </button>
              </div>
            </div>
          ) : (
            <div className="stagger-grid">
              {grouped.map(({ category, items }) => {
                const isCollapsed = collapsedCats.has(category);
                const catChecked = items.filter((i) => i.isChecked).length;
                return (
                  <section key={category} className="lp-card">
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        cursor: 'pointer'
                      }}
                      onClick={() => toggleCategory(category)}
                    >
                      <div>
                        <h2 style={{ margin: 0, fontSize: 15.5, fontWeight: 700, color: 'var(--lp-primary)' }}>
                          {PALENGKE_META[category].label}
                        </h2>
                        <span
                          style={{
                            display: 'inline-block',
                            marginTop: 4,
                            fontSize: 11.5,
                            fontWeight: 600,
                            padding: '2px 8px',
                            borderRadius: 999,
                            background: 'var(--lp-surface-high)',
                            color: 'var(--lp-on-surface-variant)'
                          }}
                        >
                          {catChecked} / {items.length} checked
                        </span>
                      </div>
                      {isCollapsed ? <ChevronDown size={19} /> : <ChevronUp size={19} />}
                    </div>

                    {!isCollapsed && (
                      <div style={{ marginTop: 10, borderTop: '1px solid var(--lp-outline-variant)' }}>
                        {items.map((item) => {
                          const qtyStr = [formatQuantity(item.totalQuantity), item.unit]
                            .filter(Boolean)
                            .join(' ');
                          return (
                            <div
                              key={item.id}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 8,
                                padding: '9px 0',
                                borderBottom: '1px solid rgba(223,207,196,0.45)'
                              }}
                            >
                              <button
                                type="button"
                                style={{
                                  flex: 1,
                                  display: 'flex',
                                  alignItems: 'flex-start',
                                  gap: 10,
                                  background: 'transparent',
                                  border: 'none',
                                  padding: 0,
                                  textAlign: 'left',
                                  opacity: item.isChecked ? 0.55 : 1,
                                  textDecoration: item.isChecked ? 'line-through' : 'none'
                                }}
                                onClick={() => toggleGroceryItem(item.id)}
                              >
                                {item.isChecked ? (
                                  <CheckCircle2
                                    size={19}
                                    color="var(--lp-secondary)"
                                    style={{ flexShrink: 0, marginTop: 1 }}
                                  />
                                ) : (
                                  <Circle
                                    size={19}
                                    color="var(--lp-outline)"
                                    style={{ flexShrink: 0, marginTop: 1 }}
                                  />
                                )}
                                <div>
                                  <div style={{ fontSize: 14.5 }}>
                                    {item.name}
                                    {qtyStr ? ` (${qtyStr})` : ''}
                                  </div>
                                  {item.sourceRecipeIds.length > 1 && (
                                    <div className="muted-text" style={{ fontSize: 11.5 }}>
                                      Combined from {item.sourceRecipeIds.length} planned dishes
                                    </div>
                                  )}
                                </div>
                              </button>
                              <button
                                type="button"
                                className="icon-btn"
                                style={{ width: 32, height: 32 }}
                                aria-label="Edit item"
                                onClick={() => openEditModal(item)}
                              >
                                <Pencil size={15} />
                              </button>
                              <button
                                type="button"
                                className="icon-btn"
                                style={{ width: 32, height: 32 }}
                                aria-label="Delete item"
                                onClick={() => deleteGroceryItem(item.id)}
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* FAB: Add Manual Palengke Item */}
      <button
        type="button"
        className="fab"
        aria-label="Add Palengke Item"
        onClick={openCreateModal}
      >
        <Plus size={24} />
      </button>

      {/* Add / Edit Grocery Item Modal */}
      {showItemModal && (
        <div className="modal-backdrop" onClick={() => setShowItemModal(false)}>
          <form className="modal-sheet" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveItem}>
            <h3 className="serif-title" style={{ fontSize: 20, marginBottom: 12 }}>
              {editingItem ? 'Edit Palengke Item' : 'Add Palengke Item'}
            </h3>
            <div className="form-field">
              <label htmlFor="groc-name">Item Name</label>
              <input
                id="groc-name"
                className="form-input"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="e.g., Calamansi, Pork belly"
                required
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div className="form-field">
                <label htmlFor="groc-qty">Quantity</label>
                <input
                  id="groc-qty"
                  type="number"
                  step="0.25"
                  min="0.1"
                  className="form-input"
                  value={itemQty}
                  onChange={(e) => setItemQty(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="groc-unit">Unit</label>
                <input
                  id="groc-unit"
                  className="form-input"
                  value={itemUnit}
                  onChange={(e) => setItemUnit(e.target.value)}
                  placeholder="kg, g, pcs, pack"
                />
              </div>
            </div>
            <div className="form-field">
              <label htmlFor="groc-cat">Palengke Section</label>
              <select
                id="groc-cat"
                className="form-input"
                value={itemCat}
                onChange={(e) => setItemCat(e.target.value as PalengkeCategory)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {PALENGKE_META[c].label}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn btn--ghost" onClick={() => setShowItemModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn--primary">
                {editingItem ? 'Save Changes' : 'Add Item'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Palengke Templates Sheet */}
      {showTemplates && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Palengke Templates" onClick={() => setShowTemplates(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 className="serif-title" style={{ fontSize: 20 }}>
                Palengke Templates
              </h3>
              <button type="button" className="icon-btn" aria-label="Close templates" onClick={() => setShowTemplates(false)}>
                <X size={18} />
              </button>
            </div>
            {weekItems.length > 0 && (
              <button
                type="button"
                className="btn btn--outlined btn--sm"
                style={{ marginBottom: 12, width: '100%' }}
                onClick={() => {
                  setShowTemplates(false);
                  setShowSaveTpl(true);
                }}
              >
                Save Current Basket as Template
              </button>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {state.palengkeTemplates.map((tpl) => (
                <div key={tpl.id} className="lp-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{tpl.name}</div>
                      <p className="muted-text" style={{ fontSize: 12.5, marginTop: 2 }}>
                        {tpl.description}
                      </p>
                      <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--lp-primary)', marginTop: 4 }}>
                        {tpl.items.length} staples
                      </div>
                    </div>
                    {!tpl.id.startsWith('ptpl_') && (
                      <button
                        type="button"
                        className="icon-btn"
                        aria-label="Delete template"
                        onClick={() => deletePalengkeTemplate(tpl.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </div>
                  <div style={{ marginTop: 10 }}>
                    <button
                      type="button"
                      className="btn btn--tonal btn--sm"
                      onClick={() => {
                        applyPalengkeTemplate(tpl.id, weekStartIso);
                        setShowTemplates(false);
                      }}
                    >
                      Add Items to Basket
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Save Current Basket as Template */}
      {showSaveTpl && (
        <div className="modal-backdrop" onClick={() => setShowSaveTpl(false)}>
          <form
            className="modal-sheet"
            onClick={(e) => e.stopPropagation()}
            onSubmit={(e) => {
              e.preventDefault();
              if (!tplName.trim()) return;
              saveGroceryListAsTemplate(weekStartIso, tplName, tplDesc);
              setTplName('');
              setTplDesc('');
              setShowSaveTpl(false);
            }}
          >
            <h3 className="serif-title" style={{ fontSize: 20, marginBottom: 12 }}>
              Save Basket as Template
            </h3>
            <div className="form-field">
              <label htmlFor="ptpl-name">Template Name</label>
              <input
                id="ptpl-name"
                className="form-input"
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="e.g., Monthly Supermarket Run"
                required
              />
            </div>
            <div className="form-field">
              <label htmlFor="ptpl-desc">Description</label>
              <input
                id="ptpl-desc"
                className="form-input"
                value={tplDesc}
                onChange={(e) => setTplDesc(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button type="button" className="btn btn--ghost" onClick={() => setShowSaveTpl(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn--primary">
                Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
