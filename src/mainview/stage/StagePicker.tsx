import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { characters } from "./characters";
import { scenes } from "./scenes";
import { useStage } from "./StageProvider";

/** 用单选按钮展示一组选项，选中后回传对应的 ID。 */
function Choices({
  label,
  choices,
  value,
  onChange,
}: {
  label: string;
  choices: { id: string; name: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="grid gap-2">
      <h3 className="text-sm font-medium">{label}</h3>
      <RadioGroup
        aria-label={label}
        className="grid-flow-col auto-cols-fr gap-3"
        value={value}
        onValueChange={onChange}
      >
        {choices.map(({ id, name }) => (
          <Label
            key={id}
            className="min-h-11 cursor-pointer justify-center gap-2 rounded-xl border px-2 hover:bg-muted has-[[aria-checked=true]]:border-primary has-[[aria-checked=true]]:bg-accent"
          >
            <RadioGroupItem value={id} />
            {name}
          </Label>
        ))}
      </RadioGroup>
    </div>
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
    return [{ id: s.id, name, characterId: actor.id }];
  });

  return (
    <div className="grid gap-4 border-t pt-4">
      <Choices
        label="角色"
        choices={characters.filter((c) => scene.supportsCharacter(c))}
        value={character.id}
        onChange={(characterId) => select({ sceneId: scene.id, characterId })}
      />
      <Choices
        label="场景"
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
