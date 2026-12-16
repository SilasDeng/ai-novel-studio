import { Plus, X } from 'lucide-react';
import {
  CharacterFields,
  RelationshipFields,
  StringListEditor,
  TextField,
} from './BibleSections';
import { uid } from '../lib/project';

function CardFields({ value, onChange }) {
  return (
    <div className="field-stack">
      <div className="field-grid two">
        <TextField
          label="作品名称"
          value={value.title}
          onChange={(next) => onChange({ title: next })}
          placeholder="给这个故事起一个暂定名"
          maxLength={80}
          required
        />
        <TextField
          label="题材 / 类型"
          value={value.genre}
          onChange={(next) => onChange({ genre: next })}
          placeholder="例如：悬疑 / 奇幻 / 现实"
          maxLength={60}
          required
        />
      </div>
      <TextField
        label="整体气质 / 文风"
        hint="不是宣传语，是你希望读者读到的质感。"
        value={value.style}
        onChange={(next) => onChange({ style: next })}
        placeholder="例如：克制、潮湿、带着一点旧故事的回声"
        maxLength={160}
        required
      />
      <div className="field-grid two">
        <TextField
          label="预计篇幅"
          value={value.card?.length}
          onChange={(next) => onChange({ card: { ...value.card, length: next } })}
          placeholder="短篇 / 中篇 / 长篇，或具体字数"
          maxLength={80}
        />
        <TextField
          label="目标读者"
          value={value.card?.targetReader}
          onChange={(next) =>
            onChange({ card: { ...value.card, targetReader: next } })
          }
          placeholder="你希望谁读到这个故事"
          maxLength={120}
        />
      </div>
      <TextField
        label="结局倾向"
        hint="让读者合上书时，更多是释然、震动，还是带着一点难过？"
        value={value.card?.endingType}
        onChange={(next) => onChange({ card: { ...value.card, endingType: next } })}
        placeholder="例如：开放但有温度；代价明确、不团圆"
        maxLength={160}
      />
      <div className="field-tip">
        <span>
          提示：不用先写“一句话故事”。等六格填出骨架，系统会按你的原话整理出故事纲要。
        </span>
      </div>
    </div>
  );
}

function TimeFields({ value, onChange }) {
  const time = value.time || {};
  const update = (patch) => onChange({ time: { ...time, ...patch } });
  return (
    <div className="field-stack">
      <div className="field-grid two">
        <TextField
          label="故事发生在什么时间"
          hint="时代、年份或一个具体的时间节点"
          value={time.era}
          onChange={(next) => update({ era: next })}
          placeholder="例如：回潮后的第七天，离下一次满月还有七天"
          maxLength={200}
          required
        />
        <TextField
          label="季节与时段"
          value={time.season}
          onChange={(next) => update({ season: next })}
          placeholder="初秋、梅雨季、凌晨两点……"
          maxLength={120}
        />
        <TextField
          label="故事跨度"
          hint="从第一页到最后一页，要经过多久？"
          value={time.span}
          onChange={(next) => update({ span: next })}
          placeholder="例如：七天；一个学期；三十年"
          maxLength={120}
          required
        />
        <TextField
          label="关键时间节点"
          value={time.keyDates}
          onChange={(next) => update({ keyDates: next })}
          placeholder="会反复影响人物选择的日期、节日或周期"
          maxLength={300}
          multiline
        />
        <TextField
          label="截止时刻与时间压力"
          hint="错过会怎样？"
          value={time.deadline}
          onChange={(next) => update({ deadline: next })}
          placeholder="如果到某个时刻还没做到，就会发生什么"
          maxLength={300}
          multiline
        />
        <TextField
          label="讲述顺序"
          value={time.order}
          onChange={(next) => update({ order: next })}
          placeholder="顺叙、倒叙、双线，或让过去和现在交错出现"
          maxLength={300}
          multiline
        />
      </div>
    </div>
  );
}

function PlaceFields({ value, onChange }) {
  const place = value.place || {};
  const update = (patch) => onChange({ place: { ...place, ...patch } });
  return (
    <div className="field-stack">
      <div className="field-grid two">
        <TextField
          label="世界 / 大环境"
          value={place.world}
          onChange={(next) => update({ world: next })}
          placeholder="例如：一座每逢满月就会失去某些东西的海边小镇"
          maxLength={250}
          required
        />
        <TextField
          label="主要场景"
          hint="哪个地方会反复出现？"
          value={place.mainScenes}
          onChange={(next) => update({ mainScenes: next })}
          placeholder="旧邮局、灯塔、满月时的码头……"
          maxLength={250}
          required
        />
      </div>
      <TextField
        label="边界"
        hint="人物能离开吗？离开意味着什么？"
        value={place.boundaries}
        onChange={(next) => update({ boundaries: next })}
        placeholder="空间、规则或关系上的边界"
        maxLength={300}
        multiline
      />
      <div className="field-grid two">
        <TextField
          label="感官质感"
          hint="光线、声音、气味、温度"
          value={place.sensory}
          onChange={(next) => update({ sensory: next })}
          placeholder="这里最典型的气味、声音和光线是什么"
          maxLength={300}
          multiline
        />
        <TextField
          label="关键物件"
          value={place.objects}
          onChange={(next) => update({ objects: next })}
          placeholder="哪件东西会反复出现，承载记忆或选择"
          maxLength={300}
          multiline
        />
      </div>
      <StringListEditor
        label="这个世界不能轻易打破的规则"
        hint="规则要有代价，也要真的影响人物。"
        items={value.worldRules || []}
        onChange={(next) => onChange({ worldRules: next })}
        addLabel="添加一条世界规则"
        placeholder="谁能做什么？代价是什么？绝对不能做什么？"
        itemLabel="世界规则"
      />
    </div>
  );
}

function CauseFields({ value, onChange }) {
  const cause = value.cause || {};
  const update = (patch) => onChange({ cause: { ...cause, ...patch } });
  return (
    <div className="field-stack">
      <div className="field-grid two">
        <TextField
          label="原有的日常"
          value={cause.normal}
          onChange={(next) => update({ normal: next })}
          placeholder="在故事开始前，他们每天的生活是什么样"
          maxLength={400}
          multiline
        />
        <TextField
          label="远因：更早以前"
          value={cause.farCause}
          onChange={(next) => update({ farCause: next })}
          placeholder="过去发生过什么，让今天这件事变得重要"
          maxLength={400}
          multiline
        />
        <TextField
          label="触发事件"
          hint="就是今天发生了的那件事"
          value={cause.trigger}
          onChange={(next) => update({ trigger: next })}
          placeholder="具体写出：它是怎么发生、被谁看见、打破了什么"
          maxLength={500}
          multiline
          required
        />
        <TextField
          label="他/她为什么不转身离开"
          value={cause.hesitation}
          onChange={(next) => update({ hesitation: next })}
          placeholder="责任、执念、欲望、恐惧，或一个不能说出口的理由"
          maxLength={400}
          multiline
        />
        <TextField
          label="不行动的代价"
          hint="如果主角什么都不做，会失去什么？"
          value={cause.stakes}
          onChange={(next) => update({ stakes: next })}
          placeholder="把代价写得具体：失去谁、失去什么、错过什么"
          maxLength={400}
          multiline
          required
        />
        <TextField
          label="初始目标"
          value={cause.initialGoal}
          onChange={(next) => update({ initialGoal: next })}
          placeholder="因此，主角决定去做什么"
          maxLength={400}
          multiline
        />
      </div>
    </div>
  );
}

function ProcessFields({ value, onChange }) {
  const process = value.process || {};
  const outline = value.outline || { main: '', progress: '', chapters: [] };
  const beats = outline.chapters || [];
  const updateOutline = (patch) => onChange({ outline: { ...outline, ...patch } });
  const updateProcess = (patch) => onChange({ process: { ...process, ...patch } });
  const updateBeat = (index, patch) =>
    updateOutline({
      chapters: beats.map((beat, current) =>
        current === index ? { ...beat, ...patch } : beat,
      ),
    });
  const addBeat = () =>
    updateOutline({
      chapters: [
        ...beats,
        { id: uid('plan'), title: '', summary: '', turn: '', cost: '', hook: '' },
      ],
    });
  const removeBeat = (index) =>
    updateOutline({ chapters: beats.filter((_, current) => current !== index) });

  return (
    <div className="field-stack">
      <TextField
        label="主线"
        value={outline.main}
        onChange={(next) => updateOutline({ main: next })}
        placeholder="用一段话概括故事的主线走向"
        maxLength={1200}
        multiline
      />
      <TextField
        label="主角一直想解决的核心问题"
        value={process.coreQuestion}
        onChange={(next) => updateProcess({ coreQuestion: next })}
        placeholder="整个经过一直在追问、直到最后才得到回答的问题"
        maxLength={300}
      />
      <div className="list-editor beat-editor">
        <div className="field-label">
          推进节拍
          <em className="required-mark" aria-label="必填">
            *
          </em>
          <small>至少两拍。每拍都要写出“发生了什么”，并尽量写清转折和代价。</small>
        </div>
        {beats.length ? (
          <div className="beat-edit-list">
            {beats.map((beat, index) => (
              <article className="beat-edit-card" key={beat.id}>
                <div className="beat-edit-head">
                  <span className="beat-index">第 {index + 1} 拍</span>
                  <button
                    type="button"
                    className="icon-button subtle"
                    aria-label={`删除第 ${index + 1} 拍`}
                    onClick={() => removeBeat(index)}
                  >
                    <X size={15} />
                  </button>
                </div>
                <TextField
                  label="节拍标题"
                  value={beat.title}
                  onChange={(next) => updateBeat(index, { title: next })}
                  placeholder="这一拍叫什么"
                  maxLength={80}
                />
                <TextField
                  label="发生了什么"
                  value={beat.summary}
                  onChange={(next) => updateBeat(index, { summary: next })}
                  placeholder="谁做了什么？遇到了什么阻碍？局面发生了什么变化？"
                  maxLength={600}
                  multiline
                />
                <div className="field-grid three">
                  <TextField
                    label="转折 / 新信息"
                    value={beat.turn}
                    onChange={(next) => updateBeat(index, { turn: next })}
                    placeholder="这一拍最重要的新信息是什么"
                    maxLength={300}
                    multiline
                  />
                  <TextField
                    label="代价 / 后果"
                    value={beat.cost}
                    onChange={(next) => updateBeat(index, { cost: next })}
                    placeholder="人物失去了什么，或被迫付出了什么"
                    maxLength={300}
                    multiline
                  />
                  <TextField
                    label="章末钩子"
                    value={beat.hook}
                    onChange={(next) => updateBeat(index, { hook: next })}
                    placeholder="这一拍结束时，下一拍被什么推动"
                    maxLength={300}
                    multiline
                  />
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="list-editor-empty">
            还没有推进节拍。先写两拍：第一拍让主角开始行动，第二拍让行动受挫并出现新的问题。
          </p>
        )}
        <button type="button" className="add-row-button" onClick={addBeat}>
          <Plus size={15} aria-hidden="true" />
          添加一个推进节拍
        </button>
      </div>
      <div className="field-grid three">
        <TextField
          label="中点转折"
          value={process.midpoint}
          onChange={(next) => updateProcess({ midpoint: next })}
          placeholder="故事中途，什么改变了主角对局面的理解？"
          maxLength={400}
          multiline
        />
        <TextField
          label="最低谷"
          value={process.lowPoint}
          onChange={(next) => updateProcess({ lowPoint: next })}
          placeholder="最低谷时，他/她失去了什么，还剩下什么？"
          maxLength={400}
          multiline
        />
        <TextField
          label="副线"
          value={process.sublines}
          onChange={(next) => updateProcess({ sublines: next })}
          placeholder="有没有一条副线，在主线最紧时提供另一种视角？"
          maxLength={400}
          multiline
        />
      </div>
    </div>
  );
}

function ResultFields({ value, onChange }) {
  const result = value.result || {};
  const update = (patch) => onChange({ result: { ...result, ...patch } });
  return (
    <div className="field-stack">
      <TextField
        label="最终选择"
        hint="最后那个只能由主角做出的选择。"
        value={result.finalChoice}
        onChange={(next) => update({ finalChoice: next })}
        placeholder="主角最终选了哪一边？为此放弃了什么？"
        maxLength={500}
        multiline
        required
      />
      <div className="field-grid two">
        <TextField
          label="直接后果"
          value={result.directEffect}
          onChange={(next) => update({ directEffect: next })}
          placeholder="这个选择立刻带来了什么后果"
          maxLength={400}
          multiline
        />
        <TextField
          label="外部世界的变化"
          value={result.outerChange}
          onChange={(next) => update({ outerChange: next })}
          placeholder="故事结束时，世界和周围的人变成了什么样"
          maxLength={400}
          multiline
        />
        <TextField
          label="人物的变化"
          value={result.innerChange}
          onChange={(next) => update({ innerChange: next })}
          placeholder="主角失去了什么，又得到了什么"
          maxLength={400}
          multiline
        />
        <TextField
          label="关系的变化"
          value={result.relationChange}
          onChange={(next) => update({ relationChange: next })}
          placeholder="哪一段关系的结局最能说明这个故事"
          maxLength={400}
          multiline
        />
        <TextField
          label="主题的回答"
          value={result.themeAnswer}
          onChange={(next) => update({ themeAnswer: next })}
          placeholder="这个结局回答或拒绝了主题里的哪个问题"
          maxLength={400}
          multiline
        />
        <TextField
          label="余味"
          value={result.aftertaste}
          onChange={(next) => update({ aftertaste: next })}
          placeholder="读者合上书时，最后留下的情绪是什么"
          maxLength={300}
          multiline
        />
      </div>
      <TextField
        label="最后一个画面"
        value={result.finalImage}
        onChange={(next) => update({ finalImage: next })}
        placeholder="如果最后停在一个画面上，你会把镜头放在哪里"
        maxLength={400}
        multiline
      />
    </div>
  );
}

function ThemeFields({ value, onChange }) {
  return (
    <div className="field-stack">
      <TextField
        label="核心问题"
        hint="故事一直在追问、又不急着给出答案的东西。"
        value={value.theme}
        onChange={(next) => onChange({ theme: next })}
        placeholder="例如：当所有人都忘记了某个人，谁有资格替他保留名字？"
        maxLength={400}
        multiline
        required
      />
      <TextField
        label="价值冲突"
        value={value.coreConflict}
        onChange={(next) => onChange({ coreConflict: next })}
        placeholder="故事里哪两种价值观在正面冲突？"
        maxLength={400}
        multiline
      />
      <div className="field-tip">
        <span>
          结局如何回答这个主题问题，写在“结果”里的“主题的回答”和“余味”中。
        </span>
      </div>
    </div>
  );
}

function NarrativeFields({ value, onChange }) {
  const narrative = value.narrative || {};
  const update = (patch) => onChange({ narrative: { ...narrative, ...patch } });
  return (
    <div className="field-stack">
      <div className="field-grid two">
        <TextField
          label="叙事视角"
          hint="谁在讲？读者能看到多少？"
          value={narrative.pov}
          onChange={(next) => update({ pov: next })}
          placeholder="例如：第三人称限知，跟随主角；或第一人称叙述"
          maxLength={250}
          required
        />
        <TextField
          label="时态"
          value={narrative.tense}
          onChange={(next) => update({ tense: next })}
          placeholder="过去时 / 现在时 / 混合"
          maxLength={120}
        />
        <TextField
          label="叙述者"
          value={narrative.narrator}
          onChange={(next) => update({ narrator: next })}
          placeholder="叙述者和主角是同一个人，还是站在旁边的人？"
          maxLength={250}
        />
        <TextField
          label="可信度"
          value={narrative.reliability}
          onChange={(next) => update({ reliability: next })}
          placeholder="叙述者可能撒谎、看错或故意隐瞒吗？"
          maxLength={250}
        />
        <TextField
          label="结构"
          value={narrative.structure}
          onChange={(next) => update({ structure: next })}
          placeholder="顺叙、倒叙、双线、书信、单元式……"
          maxLength={300}
          multiline
        />
        <TextField
          label="信息揭示顺序"
          value={narrative.revealOrder}
          onChange={(next) => update({ revealOrder: next })}
          placeholder="最重要的信息在哪一章、由谁告诉读者？"
          maxLength={300}
          multiline
        />
      </div>
      <TextField
        label="节奏"
        value={narrative.pacing}
        onChange={(next) => update({ pacing: next })}
        placeholder="紧促 / 舒缓 / 张弛交替，哪些段落要让读者停下来？"
        maxLength={300}
        multiline
      />
    </div>
  );
}

function LanguageFields({ value, onChange }) {
  const language = value.language || {};
  const update = (patch) => onChange({ language: { ...language, ...patch } });
  return (
    <div className="field-stack">
      <div className="field-grid two">
        <TextField
          label="用词偏好"
          hint="整体气质在“作品名片”中填写。"
          value={language.diction}
          onChange={(next) => update({ diction: next })}
          placeholder="书面、口语、古雅、冷峻、潮湿、克制……"
          maxLength={250}
          required
        />
        <TextField
          label="句子节奏"
          value={language.rhythm}
          onChange={(next) => update({ rhythm: next })}
          placeholder="长句多还是短句多？想让读者在哪里停下来？"
          maxLength={250}
        />
        <TextField
          label="对话比例"
          value={language.dialogue}
          onChange={(next) => update({ dialogue: next })}
          placeholder="对话很多，还是叙述占大头？"
          maxLength={200}
        />
        <TextField
          label="描写方式"
          value={language.description}
          onChange={(next) => update({ description: next })}
          placeholder="更偏环境、动作、物件，还是人物的内心？"
          maxLength={250}
        />
        <TextField
          label="内心戏"
          value={language.interiority}
          onChange={(next) => update({ interiority: next })}
          placeholder="读者能听到人物多少内心声音？"
          maxLength={250}
        />
        <TextField
          label="意象"
          value={language.imagery}
          onChange={(next) => update({ imagery: next })}
          placeholder="有没有一个意象或物件会反复出现？"
          maxLength={250}
        />
      </div>
      <TextField
        label="绝对不出现的表达"
        value={language.forbidden}
        onChange={(next) => update({ forbidden: next })}
        placeholder="哪些桥段、语气或词汇你不想在这个故事里看到？"
        maxLength={400}
        multiline
      />
    </div>
  );
}

export function FrameworkSectionFields({ sectionId, value, onChange }) {
  switch (sectionId) {
    case 'card':
      return <CardFields value={value} onChange={onChange} />;
    case 'time':
      return <TimeFields value={value} onChange={onChange} />;
    case 'place':
      return <PlaceFields value={value} onChange={onChange} />;
    case 'characters':
      return (
        <div className="field-stack">
          <CharacterFields value={value} onChange={onChange} />
          <div className="framework-subsection">
            <h3>人物关系</h3>
            <p>关系不是备注，而是会推动选择的张力。</p>
          </div>
          <RelationshipFields value={value} onChange={onChange} />
        </div>
      );
    case 'cause':
      return <CauseFields value={value} onChange={onChange} />;
    case 'process':
      return <ProcessFields value={value} onChange={onChange} />;
    case 'result':
      return <ResultFields value={value} onChange={onChange} />;
    case 'theme':
      return <ThemeFields value={value} onChange={onChange} />;
    case 'narrative':
      return <NarrativeFields value={value} onChange={onChange} />;
    case 'language':
      return <LanguageFields value={value} onChange={onChange} />;
    default:
      return null;
  }
}

export default FrameworkSectionFields;
