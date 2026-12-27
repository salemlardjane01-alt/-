const BAR_CONFIG = [
  {height: 14, delay: '0ms', duration: '1.05s'},
  {height: 22, delay: '140ms', duration: '1.2s'},
  {height: 30, delay: '280ms', duration: '0.95s'},
  {height: 20, delay: '90ms', duration: '1.18s'},
  {height: 34, delay: '220ms', duration: '1.02s'},
  {height: 26, delay: '360ms', duration: '1.15s'},
  {height: 18, delay: '160ms', duration: '0.98s'},
  {height: 28, delay: '300ms', duration: '1.22s'},
  {height: 16, delay: '60ms', duration: '1.08s'},
];

export function SoundWave() {
  return (
    <div
      role="presentation"
      aria-hidden="true"
      className="flex h-10 items-center justify-center gap-[5px]"
    >
      {BAR_CONFIG.map((bar, index) => (
        <span
          key={index}
          className="wave-bar"
          style={{
            height: `${bar.height}px`,
            animationDelay: bar.delay,
            animationDuration: bar.duration,
          }}
        />
      ))}
    </div>
  );
}
