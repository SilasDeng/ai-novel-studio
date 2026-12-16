import { Plus, X } from 'lucide-react';
import AutoTextarea from './AutoTextarea';
import { uid } from '../lib/project';

export function TextField({
  label,
  hint,
  value,
  onChange,
  placeholder,
  multiline = false,
  maxLength,
  rows = 3,
  className = '',
  required = false,
}) {
  return (
    <label className={`field ${className}`}>
      <span className="field-label">
        {label}
        {required && (
          <em className="required-mark" aria-label="必填">
            *
          </em>
        )}
        {hint && <small>{hint}</small>}
      </span>
      {multiline ? (
        <AutoTextarea
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
          minHeight={72}
          maxHeight={260}
        />
      ) : (
        <input
          className="field-input"
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          maxLength={maxLength}
        />
      )}
    </label>
  );
}

export function StringListEditor({
  label,
  hint,
  items = [],
  onChange,
  addLabel = '添加一条',
  placeholder = '',
  itemLabel = '条目',
}) {
  const updateItem = (index, nextValue) => {
    onChange(items.map((item, current) => (current === index ? nextValue : item)));
  };
  const removeItem = (index) => {
    onChange(items.filter((_, current) => current !== index));
  };
  return (
    <div className="list-editor">
      <div className="field-label">
        {label}
        {hint && <small>{hint}</small>}
      </div>
      {items.length ? (
        <div className="list-editor-rows">
          {items.map((item, index) => (
            <div className="list-editor-row" key={`${itemLabel}-${index}`}>
              <span className="list-editor-index" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <AutoTextarea
                aria-label={`${itemLabel} ${index + 1}`}
                value={item}
                onChange={(event) => updateItem(index, event.target.value)}
                placeholder={placeholder}
                minHeight={46}
                maxHeight={180}
              />
              <button
                type="button"
                className="icon-button subtle list-remove"
                aria-label={`删除${itemLabel} ${index + 1}`}
                onClick={() => removeItem(index)}
              >
                <X size={15} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="list-editor-empty">还没有内容。想到一条，就把它放进来。</p>
      )}
      <button type="button" className="add-row-button" onClick={() => onChange([...items, ''])}>
        <Plus size={15} aria-hidden="true" />
        {addLabel}
      </button>
    </div>
  );
}

export function CharacterFields({ value, onChange }) {
  const characters = value.characters || [];

  const updateCharacter = (index, patch) => {
    onChange({
      characters: characters.map((character, current) =>
        current === index ? { ...character, ...patch } : character,
      ),
    });
  };

  const removeCharacter = (index) => {
    onChange({ characters: characters.filter((_, current) => current !== index) });
  };

  const addCharacter = () => {
    onChange({
      characters: [
        ...characters,
        {
          id: uid('chr'),
          name: '',
          role: '',
          identity: '',
          personality: '',
          desire: '',
          need: '',
          wound: '',
          flaw: '',
          bottomLine: '',
          secret: '',
          arc: '',
          voice: '',
        },
      ],
    });
  };

  return (
    <div className="field-stack">
      {characters.length ? (
        <div className="character-edit-list">
          {characters.map((character, index) => (
            <article className="character-edit-card" key={character.id}>
              <header className="character-edit-head">
                <span className="mini-avatar large" aria-hidden="true">
                  {character.name?.trim().slice(0, 1) || '？'}
                </span>
                <div className="field-grid two character-name-fields">
                  <TextField
                    label="姓名"
                    value={character.name}
                    onChange={(next) => updateCharacter(index, { name: next })}
                    placeholder="人物姓名"
                    maxLength={30}
                    required
                  />
                  <TextField
                    label="角色定位"
                    value={character.role}
                    onChange={(next) => updateCharacter(index, { role: next })}
                    placeholder="主角 / 同伴 / 对立者"
                    maxLength={30}
                  />
                </div>
                <button
                  type="button"
                  className="icon-button subtle"
                  aria-label={`删除人物 ${character.name || index + 1}`}
                  onClick={() => removeCharacter(index)}
                >
                  <X size={16} />
                </button>
              </header>
              <div className="field-grid two">
                <TextField
                  label="身份 / 处境"
                  value={character.identity}
                  onChange={(next) => updateCharacter(index, { identity: next })}
                  placeholder="人物现在是谁、过着怎样的生活"
                  maxLength={200}
                />
                <TextField
                  label="性格"
                  value={character.personality}
                  onChange={(next) => updateCharacter(index, { personality: next })}
                  placeholder="他/她处事时最明显的特点"
                  maxLength={200}
                />
                <TextField
                  label="想要什么"
                  hint="他/她以为自己想要的"
                  value={character.desire}
                  onChange={(next) => updateCharacter(index, { desire: next })}
                  placeholder="推动人物行动的目标"
                  maxLength={200}
                  required
                />
                <TextField
                  label="真正需要什么"
                  hint="他/她其实缺失的"
                  value={character.need}
                  onChange={(next) => updateCharacter(index, { need: next })}
                  placeholder="比表面欲望更深一层的东西"
                  maxLength={200}
                  required
                />
                <TextField
                  label="创伤 / 过去"
                  value={character.wound}
                  onChange={(next) => updateCharacter(index, { wound: next })}
                  placeholder="过去发生过什么，让他/她变成了现在这样"
                  maxLength={200}
                />
                <TextField
                  label="缺陷"
                  value={character.flaw}
                  onChange={(next) => updateCharacter(index, { flaw: next })}
                  placeholder="最容易让他/她做错选择的弱点"
                  maxLength={200}
                />
                <TextField
                  label="底线"
                  hint="什么情况下会背叛自己的原则？"
                  value={character.bottomLine}
                  onChange={(next) => updateCharacter(index, { bottomLine: next })}
                  placeholder="他/她绝对不会跨越的那条线"
                  maxLength={200}
                  required
                />
                <TextField
                  label="隐瞒什么"
                  value={character.secret}
                  onChange={(next) => updateCharacter(index, { secret: next })}
                  placeholder="暂时不能让别人知道的秘密"
                  maxLength={200}
                />
                <TextField
                  label="说话方式"
                  value={character.voice}
                  onChange={(next) => updateCharacter(index, { voice: next })}
                  placeholder="口头禅、语速、用词习惯或沉默的方式"
                  maxLength={200}
                />
                <TextField
                  label="人物弧线"
                  value={character.arc}
                  onChange={(next) => updateCharacter(index, { arc: next })}
                  placeholder="从故事开始到结束，他/她会变成什么样"
                  maxLength={300}
                />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="list-editor-empty">还没有人物。一个故事至少需要一个愿意做选择的人。</p>
      )}
      <button type="button" className="add-row-button" onClick={addCharacter}>
        <Plus size={15} aria-hidden="true" />
        添加人物
      </button>
    </div>
  );
}

export function RelationshipFields({ value, onChange }) {
  const relationships = value.relationships || [];
  const nameOptions = Array.from(
    new Set([
      ...(value.characters || []).map((character) => character.name).filter(Boolean),
      ...relationships.flatMap((relation) => [relation.from, relation.to]).filter(Boolean),
    ]),
  );

  const updateRelationship = (index, patch) => {
    onChange({
      relationships: relationships.map((relation, current) =>
        current === index ? { ...relation, ...patch } : relation,
      ),
    });
  };

  const removeRelationship = (index) => {
    onChange({
      relationships: relationships.filter((_, current) => current !== index),
    });
  };

  const addRelationship = () => {
    onChange({
      relationships: [
        ...relationships,
        { id: uid('rel'), from: nameOptions[0] || '', to: nameOptions[1] || '', relation: '', note: '' },
      ],
    });
  };

  return (
    <div className="field-stack">
      {relationships.length ? (
        <div className="relationship-edit-list">
          {relationships.map((relation, index) => (
            <article className="relationship-edit-card" key={relation.id}>
              <div className="relationship-people">
                <label className="field">
                  <span className="field-label">从谁出发</span>
                  <select
                    className="field-input"
                    value={relation.from}
                    onChange={(event) =>
                      updateRelationship(index, { from: event.target.value })
                    }
                  >
                    <option value="">选择人物</option>
                    {nameOptions.map((name) => (
                      <option value={name} key={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <span className="relationship-arrow" aria-hidden="true">
                  →
                </span>
                <label className="field">
                  <span className="field-label">指向谁</span>
                  <select
                    className="field-input"
                    value={relation.to}
                    onChange={(event) => updateRelationship(index, { to: event.target.value })}
                  >
                    <option value="">选择人物</option>
                    {nameOptions.map((name) => (
                      <option value={name} key={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  className="icon-button subtle relationship-remove"
                  aria-label="删除这条人物关系"
                  onClick={() => removeRelationship(index)}
                >
                  <X size={15} />
                </button>
              </div>
              <div className="field-grid two">
                <TextField
                  label="关系"
                  value={relation.relation}
                  onChange={(next) => updateRelationship(index, { relation: next })}
                  placeholder="母女 / 旧识 / 对手"
                  maxLength={40}
                />
                <TextField
                  label="关系里的张力"
                  value={relation.note}
                  onChange={(next) => updateRelationship(index, { note: next })}
                  placeholder="这份关系现在最微妙的地方是什么？"
                  maxLength={300}
                />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="list-editor-empty">还没有人物关系。关系往往比人物本身更能推动故事。</p>
      )}
      <button type="button" className="add-row-button" onClick={addRelationship}>
        <Plus size={15} aria-hidden="true" />
        添加人物关系
      </button>
    </div>
  );
}
