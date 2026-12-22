import { useRef, useState } from 'react';
import { audioEngine } from '../../audio/AudioEngine';
import { EQUIP_SLOT_IDS, EQUIP_SLOT_LABELS } from '../../config/constants';
import type { EquipSlot, ItemDef, RunState, SkillId } from '../../kernel/types';
import { useDialogFocusTrap } from '../data/keyboardA11y';
import { resolveAssetUrl, uiContentCatalog } from '../data/uiContentCatalog';

interface InventoryDrawerProps {
  run: RunState;
  onEquipItem: (itemId: string) => boolean;
  onUnequipSlot: (slot: EquipSlot) => boolean;
  onClose: () => void;
}

function formatModifiers(mods: Partial<Record<SkillId, number>>): string[] {
  return Object.entries(mods)
    .filter(([, v]) => typeof v === 'number' && v !== 0)
    .map(([skillId, delta]) => {
      const name = uiContentCatalog.skills[skillId as SkillId]?.name ?? skillId;
      return `${name} ${(delta as number) > 0 ? `+${delta}` : delta}`;
    });
}

function ItemThumb({ item }: { item: ItemDef }) {
  const [failed, setFailed] = useState(false);
  const url = resolveAssetUrl(item.icon);

  return (
    <div className="item-icon-box">
      {!failed && url ? (
        <img
          src={url}
          alt={item.name}
          decoding="async"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: 18,
            color: 'var(--bronze-bright)',
          }}
        >
          {item.name.slice(0, 1)}
        </span>
      )}
    </div>
  );
}

export function InventoryDrawer({
  run,
  onEquipItem,
  onUnequipSlot,
  onClose,
}: InventoryDrawerProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useDialogFocusTrap(panelRef, true);

  const equippedIds = new Set(Object.values(run.equipped).filter(Boolean));
  const ownedItems = run.inventory
    .map((id) => uiContentCatalog.items[id])
    .filter((item): item is ItemDef => Boolean(item));

  return (
    <div
      className="drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="随身器物与装备"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        className="drawer-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="drawer-header">
          <div className="drawer-title-group">
            <h2 className="drawer-title">随身器物与遗物</h2>
            <span className="drawer-subtitle">RELICS &amp; SUPPLIES</span>
          </div>
          <button
            type="button"
            className="drawer-close-btn"
            onClick={onClose}
          >
            关闭 (Esc)
          </button>
        </header>

        <div className="drawer-body">
          <div className="inventory-layout">
            {/* 左侧：4 装备槽位 + 应急补给 */}
            <section className="equip-slot-list">
              <div style={{ fontSize: 12, color: 'var(--bronze-bright)', fontWeight: 600 }}>
                穿戴槽位（4）
              </div>
              {EQUIP_SLOT_IDS.map((slot) => {
                const itemId = run.equipped[slot];
                const item = itemId ? uiContentCatalog.items[itemId] : undefined;
                const mods = item ? formatModifiers(item.skillModifiers) : [];

                return (
                  <div key={slot} className="equip-slot-card">
                    {item ? (
                      <ItemThumb item={item} />
                    ) : (
                      <div
                        className="item-icon-box"
                        style={{ color: 'var(--ink-muted)', fontSize: 11 }}
                      >
                        空槽
                      </div>
                    )}

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 11, color: 'var(--bronze-main)' }}>
                        {EQUIP_SLOT_LABELS[slot]}
                      </div>
                      <div
                        style={{
                          fontFamily: 'var(--font-serif)',
                          fontSize: 14,
                          fontWeight: 700,
                          color: item ? 'var(--ink-bright)' : 'var(--ink-muted)',
                        }}
                      >
                        {item ? item.name : '未装备'}
                      </div>
                      {mods.length > 0 && (
                        <div style={{ fontSize: 11.5, color: 'var(--ink-secondary)' }}>
                          {mods.join(' · ')}
                        </div>
                      )}
                    </div>

                    {item && (
                      <button
                        type="button"
                        className="odyssey-btn odyssey-btn--ghost"
                        style={{ padding: '4px 8px', fontSize: 11.5 }}
                        onClick={() => {
                          audioEngine.playSfx('ui_click', 0.8);
                          onUnequipSlot(slot);
                        }}
                      >
                        卸下
                      </button>
                    )}
                  </div>
                );
              })}

              {/* 应急恢复品余量 */}
              <div
                style={{
                  marginTop: 8,
                  padding: 12,
                  background: 'rgba(12, 13, 16, 0.8)',
                  border: '1px solid var(--border-ink)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ fontSize: 12, color: 'var(--bronze-bright)', fontWeight: 600 }}>
                  濒危应急补给（格槽归零时 3.5 秒窗口可用）
                </div>
                <div className="check-tooltip-row">
                  <span>橄榄油膏 / 麦饼（恢复体格）</span>
                  <strong style={{ color: '#eb8f79' }}>×{run.supplies.health}</strong>
                </div>
                <div className="check-tooltip-row">
                  <span>黑根白花草 / 橄榄叶香（恢复定神）</span>
                  <strong style={{ color: '#9ab7ea' }}>×{run.supplies.morale}</strong>
                </div>
              </div>
            </section>

            {/* 右侧：行囊器物油画网格 */}
            <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ fontSize: 12, color: 'var(--ink-read)', fontWeight: 600 }}>
                行囊收藏（{ownedItems.length} 件）
              </div>

              {ownedItems.length === 0 ? (
                <div className="tape-empty-state" style={{ margin: 0 }}>
                  <h3>行囊空空</h3>
                  <p>
                    在场景油画中按 Tab 扫描并调查器物与战友，搜集带着旧日余温的装备。
                    不同器物会即时改变你的八大技能声部与检定胜率。
                  </p>
                </div>
              ) : (
                <div className="inventory-grid">
                  {ownedItems.map((item) => {
                    const isEquipped = equippedIds.has(item.id);
                    const mods = formatModifiers(item.skillModifiers);

                    return (
                      <article
                        key={item.id}
                        className={`inventory-item-card${
                          isEquipped ? ' inventory-item-card--equipped' : ''
                        }`}
                      >
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                          <ItemThumb item={item} />
                          <div>
                            <div
                              style={{
                                fontSize: 11,
                                color: 'var(--bronze-main)',
                              }}
                            >
                              {EQUIP_SLOT_LABELS[item.slot]}槽
                              {isEquipped ? ' · 已穿戴' : ''}
                            </div>
                            <div
                              style={{
                                fontFamily: 'var(--font-serif)',
                                fontSize: 15,
                                fontWeight: 700,
                                color: 'var(--ink-bright)',
                              }}
                            >
                              {item.name}
                            </div>
                          </div>
                        </div>

                        <p
                          style={{
                            margin: 0,
                            fontFamily: 'var(--font-serif)',
                            fontSize: 12.5,
                            lineHeight: 1.6,
                            color: 'var(--ink-secondary)',
                          }}
                        >
                          {item.description}
                        </p>

                        {item.flavorText && (
                          <div
                            style={{
                              fontFamily: 'var(--font-serif)',
                              fontStyle: 'italic',
                              fontSize: 12,
                              color: 'var(--ink-read)',
                            }}
                          >
                            “{item.flavorText}”
                          </div>
                        )}

                        {mods.length > 0 && (
                          <div
                            style={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: 6,
                              marginTop: 2,
                            }}
                          >
                            {mods.map((m) => (
                              <span
                                key={m}
                                className="skill-passive-badge"
                                style={{
                                  color: m.includes('+') ? '#7bd3aa' : '#eb8a76',
                                }}
                              >
                                {m}
                              </span>
                            ))}
                          </div>
                        )}

                        <div style={{ marginTop: 'auto', paddingTop: 6 }}>
                          {isEquipped ? (
                            <button
                              type="button"
                              className="odyssey-btn odyssey-btn--ghost"
                              style={{ width: '100%' }}
                              onClick={() => {
                                audioEngine.playSfx('ui_click', 0.8);
                                onUnequipSlot(item.slot);
                              }}
                            >
                              卸下此器物
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="odyssey-btn"
                              style={{ width: '100%' }}
                              onClick={() => {
                                audioEngine.playSfx('ui_click', 0.85);
                                onEquipItem(item.id);
                              }}
                            >
                              装备至「{EQUIP_SLOT_LABELS[item.slot]}」
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
