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
}) {
  return (
    <label className={`field ${className}`}>
      <span className="field-label">
        {label}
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

export function CoreFields({ value, onChange }) {
  return (
    <div className="field-stack">
      <div className="field-grid two">
        <TextField
          label="作品名称"
          value={value.title}
          onChange={(next) => onChange({ title: next })}
          placeholder="给这个故事起一个名字"
          maxLength={80}
        />
        <TextField
          label="题材 / 类型"
          value={value.genre}
          onChange={(next) => onChange({ genre: next })}
          placeholder="例如：科幻 / 悬疑"
          maxLength={60}
        />
      </div>
      <TextField
        label="文风偏好"
        hint="你希望读起来是什么质感？"
        value={value.style}
        onChange={(next) => onChange({ style: next })}
        placeholder="例如：克制、潮湿、留有回味的文学悬疑"
        maxLength={160}
      />
      <TextField
        label="一句话故事"
        hint="它应该让人想立刻往下读。"
        value={value.logline}
        onChange={(next) => onChange({ logline: next })}
        placeholder="用一句话说清主角、处境和最重要的那个转折"
        multiline
        maxLength={320}
      />
      <TextField
        label="故事简介"
        value={value.synopsis}
        onChange={(next) => onChange({ synopsis: next })}
        placeholder="故事从哪里开始，主角会遇到什么，最后要面对什么？"
        multiline
        maxLength={2000}
      />
      <div className="field-grid two">
        <TextField
          label="主题 / 核心命题"
          value={value.theme}
          onChange={(next) => onChange({ theme: next })}
          placeholder="这个故事真正想谈论的是什么？"
          multiline
          maxLength={400}
        />
        <TextField
          label="核心冲突"
          value={value.coreConflict}
          onChange={(next) => onChange({ coreConflict: next })}
          placeholder="主角想要的东西，被什么挡住了？"
          multiline
          maxLength={600}
        />
      </div>
    </div>
  );
}

export function WorldFields({ value, onChange }) {
  return (
    <div className="field-stack">
      <StringListEditor
        label="世界规则"
        hint="只写会真正影响故事的规则，不必事无巨细。"
        items={value.worldRules || []}
        onChange={(next) => onChange({ worldRules: next })}
        addLabel="添加一条世界规则"
        placeholder="这个世界里，有什么规则不能随便打破？"
        itemLabel="世界规则"
      />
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
          secret: '',
          arc: '',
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
                  value={character.desire}
                  onChange={(next) => updateCharacter(index, { desire: next })}
                  placeholder="推动人物行动的目标"
                  maxLength={200}
                />
                <TextField
                  label="隐瞒什么"
                  value={character.secret}
                  onChange={(next) => updateCharacter(index, { secret: next })}
                  placeholder="暂时不能让别人知道的秘密"
                  maxLength={200}
                />
              </div>
              <TextField
                label="人物弧线"
                hint="从这个故事开始到结束，他/她会发生什么变化？"
                value={character.arc}
                onChange={(next) => updateCharacter(index, { arc: next })}
                placeholder="人物会如何改变，或者如何暴露真实的自己"
                multiline
                maxLength={500}
              />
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

export function OutlineFields({ value, onChange }) {
  const outline = value.outline || { main: '', progress: '', chapters: [] };
  const chapters = outline.chapters || [];

  const updateOutline = (patch) => onChange({ outline: { ...outline, ...patch } });

  const updateChapter = (index, patch) => {
    updateOutline({
      chapters: chapters.map((chapter, current) =>
        current === index ? { ...chapter, ...patch } : chapter,
      ),
    });
  };

  return (
    <div className="field-stack">
      <TextField
        label="主线"
        value={outline.main}
        onChange={(next) => updateOutline({ main: next })}
        placeholder="用一段话概括故事的主线走向"
        multiline
        maxLength={1200}
      />
      <TextField
        label="当前进度"
        value={outline.progress}
        onChange={(next) => updateOutline({ progress: next })}
        placeholder="故事目前写到了哪里？"
        multiline
        maxLength={500}
      />
      <div className="list-editor">
        <div className="field-label">
          章节规划
          <small>大纲不是命令，写的时候随时可以改。</small>
        </div>
        {chapters.length ? (
          <div className="outline-edit-list">
            {chapters.map((chapter, index) => (
              <article className="outline-edit-row" key={chapter.id}>
                <div className="outline-edit-head">
                  <span className="outline-chapter-index">第 {index + 1} 章</span>
                  <button
                    type="button"
                    className="icon-button subtle"
                    aria-label={`删除章节规划 ${index + 1}`}
                    onClick={() => updateOutline({ chapters: chapters.filter((_, current) => current !== index) })}
                  >
                    <X size={15} />
                  </button>
                </div>
                <TextField
                  label="章节标题"
                  value={chapter.title}
                  onChange={(next) => updateChapter(index, { title: next })}
                  placeholder="这一章叫什么？"
                  maxLength={80}
                />
                <TextField
                  label="这一章要发生什么"
                  value={chapter.summary}
                  onChange={(next) => updateChapter(index, { summary: next })}
                  placeholder="用一个或两个关键事件概括这一章"
                  multiline
                  maxLength={500}
                />
              </article>
            ))}
          </div>
        ) : (
          <p className="list-editor-empty">还没有章节规划。你可以先写一个模糊的方向，之后再补。</p>
        )}
        <button
          type="button"
          className="add-row-button"
          onClick={() =>
            updateOutline({
              chapters: [
                ...chapters,
                { id: uid('plan'), title: '', summary: '' },
              ],
            })
          }
        >
          <Plus size={15} aria-hidden="true" />
          添加章节规划
        </button>
      </div>
    </div>
  );
}

export function NotesFields({ value, onChange }) {
  return (
    <div className="field-stack">
      <StringListEditor
        label="你的明确要求"
        hint="这些是从对话里留下的，也可能是你刚刚补上的。"
        items={value.requirements || []}
        onChange={(next) => onChange({ requirements: next })}
        addLabel="添加一条要求"
        placeholder="你希望故事始终遵守什么？"
        itemLabel="要求"
      />
      <StringListEditor
        label="待确认问题"
        hint="不需要现在回答，但它们会影响后续章节。"
        items={value.openQuestions || []}
        onChange={(next) => onChange({ openQuestions: next })}
        addLabel="添加一个问题"
        placeholder="还有什么问题还没有答案？"
        itemLabel="开放问题"
      />
    </div>
  );
}
