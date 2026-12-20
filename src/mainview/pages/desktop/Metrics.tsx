import { useId, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Cpu, HardDrive, Activity } from "lucide-react";
import { Card } from "@/components/ui/card";

function Panel({
  title,
  subtitle,
  icon,
  children,
}: {
  title: string;
  subtitle: string;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card className="metric-panel gap-0 py-0 text-[length:var(--unit)] ring-0">
      <header className="flex items-center gap-2">
        {icon}
        <h2 className="font-bold">{title}</h2>
        <span className="ml-auto font-bold italic tracking-widest">
          {subtitle}
        </span>
      </header>
      <div className="metric-body">{children}</div>
    </Card>
  );
}

function Sparkline({ values }: { values: number[] }) {
  const id = useId();
  const ceiling = Math.max(...values, 1) * 1.12;
  const points = values
    .map((v, i) =>
      [(i * 400) / (values.length - 1), 100 - (v / ceiling) * 100].join(","),
    )
    .join(" ");
  return (
    <svg
      aria-hidden="true"
      className="trend"
      viewBox="0 0 400 100"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity=".25" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".04" />
        </linearGradient>
      </defs>
      <polygon points={`0,100 ${points} 400,100`} fill={`url(#${id})`} />
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function Reading({ value, unit = "%" }: { value: number; unit?: string }) {
  return (
    <strong className="reading">
      {value}
      <small>{unit}</small>
    </strong>
  );
}

function Usage({
  name,
  label,
  values,
}: {
  name: string;
  label: string;
  values: number[];
}) {
  return (
    <section className="usage">
      <div className="flex items-center justify-between">
        <h3>
          {name}
          <span className="ml-3">{label}</span>
        </h3>
        <Reading value={values.at(-1)!} />
      </div>
      <Sparkline values={values} />
    </section>
  );
}

type Capacity = { used: number; total: number };
function CapacityBar({
  title,
  used,
  total,
  remaining = false,
}: Capacity & { title: string; remaining?: boolean }) {
  const percent = Math.round((used / total) * 100);
  return (
    <section className="capacity">
      <div className="flex items-center justify-between">
        <h3>{title}</h3>
        <Reading value={percent} />
      </div>
      <div className="meter">
        <div style={{ width: percent + "%" }} />
      </div>
      <div className="flex justify-between text-muted-foreground">
        <span>
          {used} / {total.toLocaleString("en-US")} GB
        </span>
        {remaining && <span>可用 {(total - used).toFixed(1)} GB</span>}
      </div>
    </section>
  );
}

export function SystemOverview({
  cpu,
  gpu,
  memory,
}: {
  cpu: number[];
  gpu: number[];
  memory: Capacity;
}) {
  return (
    <Panel title="系统概览" subtitle="SYSTEM" icon={<Cpu />}>
      <Usage name="CPU" label="处理器" values={cpu} />
      <Usage name="GPU" label="显卡" values={gpu} />
      <CapacityBar title="RAM　内存" {...memory} remaining />
    </Panel>
  );
}

export function NetworkSpeed({
  download,
  upload,
}: {
  download: number[];
  upload: number;
}) {
  return (
    <Panel title="网络速率" subtitle="NETWORK" icon={<Activity />}>
      <section className="network">
        <div className="flex justify-between">
          <div>
            <h3>
              <ArrowDown />
              下载
            </h3>
            <Reading value={download.at(-1)!} unit="MB/s" />
          </div>
          <div>
            <h3>
              <ArrowUp />
              上传
            </h3>
            <Reading value={upload} unit="MB/s" />
          </div>
        </div>
        <Sparkline values={download} />
      </section>
    </Panel>
  );
}

export function DiskUsage({
  drives,
}: {
  drives: (Capacity & { name: string; label: string })[];
}) {
  return (
    <Panel title="磁盘空间" subtitle="STORAGE" icon={<HardDrive />}>
      {drives.map(({ name, label, ...space }) => (
        <CapacityBar key={name} title={name + "　" + label} {...space} />
      ))}
    </Panel>
  );
}
