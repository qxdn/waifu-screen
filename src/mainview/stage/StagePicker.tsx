import { Check, Image, UserRound, type LucideIcon } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { characters } from "./characters";
import { scenes } from "./scenes";
import { useStage } from "./StageProvider";

/** 用单选按钮展示一组选项，选中后回传对应的 ID。 */
function Choices({
  label,
  icon: Icon,
  choices,
  value,
  onChange,
}: {
  label: string;
  icon: LucideIcon;
  choices: { id: string; name: string; cover?: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <section className="grid min-w-0 gap-2">
      <h3 className="settings-heading">
        <Icon className="size-5 text-primary" aria-hidden />
        {label}
      </h3>
      <RadioGroup
        aria-label={label}
        className="grid-cols-2 gap-3"
        value={value}
        onValueChange={onChange}
      >
        {choices.map(({ id, name, cover }) => (
          <Label key={id} className="settings-choice stage-choice">
            <RadioGroupItem value={id} className="sr-only absolute" />
            {cover && (
              <img
                src={cover}
                alt=""
                draggable={false}
                className="absolute inset-0 size-full object-cover object-[center_40%]"
              />
            )}
            <span className="stage-choice-name">{name}</span>
            {id === value && (
              <Check aria-hidden className="choice-check" strokeWidth={3} />
            )}
          </Label>
        ))}
      </RadioGroup>
    </section>
  );
}

/** 角色按当前场景筛选。切换到专属场景时，同时展示并选择兼容角色。 */
export function StagePicker() {
  const { current, select } = useStage();
  const { character, scene } = current;
  const sceneChoices = scenes.flatMap((s) => {
    const actor = s.supportsCharacter(character)
      ? character
      : characters.find((c) => s.supportsCharacter(c));
    if (!actor) return [];
    const name = actor === character ? s.name : `${s.name} · ${actor.name}`;
    return [{ id: s.id, name, cover: s.cover, characterId: actor.id }];
  });

  return (
    <div className="settings-column">
      <Choices
        label="角色"
        icon={UserRound}
        choices={characters.filter((c) => scene.supportsCharacter(c))}
        value={character.id}
        onChange={(characterId) => select({ sceneId: scene.id, characterId })}
      />
      <Choices
        label="场景"
        icon={Image}
        choices={sceneChoices}
        value={scene.id}
        onChange={(sceneId) => {
          const choice = sceneChoices.find((s) => s.id === sceneId);
          if (choice) select({ sceneId, characterId: choice.characterId });
        }}
      />
    </div>
  );
}
